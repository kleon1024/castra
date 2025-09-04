import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { createServiceClient } from '@/lib/supabase/server'

export const runtime = 'nodejs'

type Platform = 'twitter' | 'pinterest' | 'reddit'

interface PlatformConstraints {
  text_max_length: number
  image_max_width: number
  image_max_height: number
  image_formats: string[]
  hashtag_limit?: number
}

const PLATFORM_CONSTRAINTS: Record<Platform, PlatformConstraints> = {
  twitter: {
    text_max_length: 280,
    image_max_width: 1200,
    image_max_height: 675,
    image_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
    hashtag_limit: 2
  },
  pinterest: {
    text_max_length: 500,
    image_max_width: 1000,
    image_max_height: 1500,
    image_formats: ['jpg', 'jpeg', 'png'],
    hashtag_limit: 20
  },
  reddit: {
    text_max_length: 300,
    image_max_width: 1080,
    image_max_height: 1080,
    image_formats: ['jpg', 'jpeg', 'png', 'gif'],
    hashtag_limit: 0
  }
}

export async function POST(request: NextRequest) {
  try {
    // Get user session
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const supabase = createServiceClient()

    // 获取用户的组织ID
    const { data: userOrg, error: orgError } = await supabase
      .from('organizations')
      .select('id')
      .eq('owner_user_id', session.user.id)
      .single()

    if (orgError || !userOrg) {
      return NextResponse.json({ error: 'Organization not found' }, { status: 404 })
    }

    const body = await request.json()
    const { bundle_id, platforms } = body

    // Validate inputs
    if (!bundle_id || !platforms || !Array.isArray(platforms)) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Get bundle with assets
    const { data: bundle, error: bundleError } = await supabase
      .from('bundles')
      .select(`
        id,
        project_id,
        idea_id,
        status,
        created_at,
        assets(
          id,
          bundle_id,
          kind,
          variant_no,
          body,
          file_path,
          meta_json
        ),
        idea:ideas(
          id,
          title,
          source_url,
          meta_json,
          project:projects(
            id,
            name,
            org_id,
            landing_mode,
            landing_base_url,
            linkhub_slug
          ),
          projects(
            id,
            name,
            org_id,
            landing_mode,
            landing_base_url,
            linkhub_slug,
            bitly_access_token,
            bitly_custom_domain
          )
        )
      `)
      .eq('id', bundle_id)
      .single()

    if (bundleError || !bundle || bundle.idea.project.org_id !== userOrg.id) {
      return NextResponse.json({ error: 'Bundle not found' }, { status: 404 })
    }

    const packs: any[] = []
    const skipped: Array<{ platform: string; reason: string }> = []
    
    for (const platform of platforms) {
      if (!PLATFORM_CONSTRAINTS[platform as Platform]) {
        continue
      }

      const constraints = PLATFORM_CONSTRAINTS[platform as Platform]
      const adaptedAssets = await adaptAssetsForPlatform(bundle.assets, constraints, platform)
      
      // Generate landing URL base with UTM parameters
      const project = bundle.idea.project
      const landingBase = project.landing_mode === 'external' 
        ? project.landing_base_url
        : (project.linkhub_slug ? `https://yourdomain.com/hub/${project.linkhub_slug}` : null)

      if (!landingBase) {
        skipped.push({ platform, reason: 'Missing landing target (external URL or LinkHub slug)' })
        continue
      }
      
      const utmParams = {
        utm_source: platform,
        utm_medium: 'social',
        utm_campaign: project.name.toLowerCase().replace(/\s+/g, '-'),
        utm_content: bundle_id
      }
      
      const fullLandingUrl = `${landingBase}?${new URLSearchParams(utmParams).toString()}`
      
      // Create pack record
      const { data: pack, error: packError } = await supabase
        .from('packs')
        .insert({
          bundle_id,
          platform_code: platform,
          caption: adaptedAssets.copy[0]?.adapted_content || '',
          hashtags: adaptedAssets.copy[0]?.adapted_metadata?.hashtags || [],
          selected_asset_ids: adaptedAssets.images.map(img => img.id),
          landing_url: fullLandingUrl,
          utm_json: utmParams,
          short_url: null, // Will be generated later via Bitly
          status: 'ready',
          violations: [] // TODO: Add constraint violation detection
        })
        .select()
        .single()

      if (packError) {
        console.error(`Error creating pack for ${platform}:`, packError)
        continue
      }

      // After pack is created, finalize UTM with utm_content=pack.id and (optionally) create Bitly short URL
      const finalUtm = {
        ...utmParams,
        utm_content: pack.id
      }
      const finalLandingUrl = `${landingBase}?${new URLSearchParams(finalUtm).toString()}`

      let shortUrl: string | null = null
      if (project.bitly_access_token) {
        try {
          shortUrl = await generateBitlyShortUrl(finalLandingUrl, project.bitly_access_token, project.bitly_custom_domain || undefined)
        } catch (e) {
          console.warn('Bitly shorten failed:', e)
        }
      }

      const { data: updated } = await supabase
        .from('packs')
        .update({ landing_url: finalLandingUrl, utm_json: finalUtm, short_url: shortUrl })
        .eq('id', pack.id)
        .select()
        .single()

      packs.push(updated || pack)
    }

    return NextResponse.json({
      packs,
      skipped,
      summary: {
        platforms_processed: packs.length,
        total_requested: platforms.length
      }
    }, { status: 201 })

  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

async function adaptAssetsForPlatform(
  assets: any[],
  constraints: PlatformConstraints,
  platform: string
) {
  const copyAssets = assets.filter(asset => asset.kind === 'copy')
  const imageAssets = assets.filter(asset => asset.kind === 'image')

  // Adapt copy
  const adaptedCopy = copyAssets.map(asset => {
    let text = asset.body
    let hashtags = asset.meta_json?.hashtags || []

    // Apply hashtag limits
    if (constraints.hashtag_limit !== undefined) {
      if (constraints.hashtag_limit === 0) {
        hashtags = []
      } else {
        hashtags = hashtags.slice(0, constraints.hashtag_limit)
      }
    }

    // Reconstruct text with hashtags
    const hashtagText = hashtags.length > 0 ? ' ' + hashtags.map((tag: string) => `#${tag}`).join(' ') : ''
    let fullText = text + hashtagText

    // Apply text length limits
    if (fullText.length > constraints.text_max_length) {
      const availableLength = constraints.text_max_length - hashtagText.length - 3 // -3 for "..."
      text = text.substring(0, availableLength) + '...'
      fullText = text + hashtagText
    }

    return {
      ...asset,
      adapted_content: fullText,
      adapted_metadata: {
        ...asset.meta_json,
        platform,
        hashtags,
        original_length: asset.body.length,
        adapted_length: fullText.length,
        truncated: fullText.length < (asset.body + hashtagText).length
      }
    }
  })

  // Adapt images - find best matching sizes
  const adaptedImages = imageAssets.map(asset => {
    const metadata = asset.meta_json || {}
    const [width, height] = (metadata.size || '1080x1080').split('x').map(Number)
    
    // Check if image meets platform constraints
    const meetsConstraints = 
      width <= constraints.image_max_width &&
      height <= constraints.image_max_height

    return {
      ...asset,
      adapted_metadata: {
        ...metadata,
        platform,
        meets_constraints: meetsConstraints,
        recommended_resize: !meetsConstraints ? {
          max_width: constraints.image_max_width,
          max_height: constraints.image_max_height
        } : null
      }
    }
  })

  return {
    copy: adaptedCopy,
    images: adaptedImages
  }
}

async function generateBitlyShortUrl(longUrl: string, token: string, domain?: string) {
  const endpoint = 'https://api-ssl.bitly.com/v4/shorten'
  const body: any = { long_url: longUrl }
  if (domain) body.domain = domain
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  })
  if (!res.ok) {
    const txt = await res.text()
    throw new Error(`Bitly error ${res.status}: ${txt}`)
  }
  const data = await res.json()
  return data.link as string
}
