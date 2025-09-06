import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { createServiceClient } from '@/lib/supabase/server'
import { extractDomain, validateUrl } from '@/lib/utils'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  try {
    // Get user session
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const supabase = createServiceClient()

    const body = await request.json()
    const { url, project_id } = body

    // Validate inputs
    if (!url || !project_id) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    if (!validateUrl(url)) {
      return NextResponse.json({ error: 'Invalid URL format' }, { status: 400 })
    }

    // Get user's organization ID
    const { data: userOrg, error: orgError } = await supabase
      .from('organizations')
      .select('id')
      .eq('owner_user_id', session.user.id)
      .single()

    if (orgError || !userOrg) {
      return NextResponse.json({ error: 'Organization not found' }, { status: 404 })
    }

    // Verify project ownership
    const { data: project, error: projectError } = await supabase
      .from('projects')
      .select('id, org_id')
      .eq('id', project_id)
      .eq('org_id', userOrg.id)
      .single()

    if (projectError || !project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    // Extract metadata from URL (oEmbed/OpenGraph only; no LLM)
    const metadata = await extractUrlMetadata(url)
    
    // Create idea record
    const { data: idea, error } = await supabase
      .from('ideas')
      .insert({
        project_id,
        org_id: project.org_id,
        source_url: url,
        title: metadata.title || extractDomain(url),
        meta_json: metadata,
        status: 'new'
      })
      .select(`
        id,
        title,
        source_url,
        meta_json,
        status,
        created_at,
        project:projects(
          id,
          name
        )
      `)
      .single()

    if (error) {
      console.error('Error creating idea:', error)
      return NextResponse.json({ error: 'Failed to create idea' }, { status: 500 })
    }

    return NextResponse.json({ idea }, { status: 201 })
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// Extract metadata from URL using oEmbed or OpenGraph (no LLM)
async function extractUrlMetadata(url: string) {
  try {
    // Normalize x.com -> twitter.com
    try {
      const u = new URL(url)
      if (u.hostname === 'x.com') { u.hostname = 'twitter.com'; url = u.toString() }
    } catch {}
    // Normalize domains (x.com -> twitter.com)
    let normalizedUrl = url
    try {
      const u = new URL(url)
      if (u.hostname === 'x.com') { u.hostname = 'twitter.com'; normalizedUrl = u.toString() }
    } catch {}
    // Try oEmbed first
    const oembedUrl = `https://noembed.com/embed?url=${encodeURIComponent(normalizedUrl)}`
    const oembedResponse = await fetch(oembedUrl)
    
    if (oembedResponse.ok) {
      const oembedData = await oembedResponse.json()
      if (oembedData.title) {
        return {
          title: oembedData.title,
          description: oembedData.description,
          image: oembedData.thumbnail_url,
          author: oembedData.author_name,
          provider: oembedData.provider_name,
          type: oembedData.type,
          embed_html: oembedData.html || null
        }
      }
    }

    // Twitter/X specific oEmbed as dedicated fallback
    if (/https?:\/\/(www\.)?twitter\.com\//i.test(normalizedUrl)) {
      try {
        const tw = await fetch(`https://publish.twitter.com/oembed?omit_script=true&url=${encodeURIComponent(normalizedUrl)}`)
        if (tw.ok) {
          const data = await tw.json()
          return {
            title: data?.url || 'Twitter Post',
            description: null,
            image: null,
            author: data?.author_name || null,
            provider: 'Twitter/X',
            type: 'rich',
            embed_html: data?.html || null
          }
        }
      } catch {}
    }

    // YouTube explicit embed (oEmbed or direct iframe)
    if (/https?:\/\/(www\.)?(youtube\.com|youtu\.be)\//i.test(normalizedUrl)) {
      try {
        // Try official oEmbed first
        const yt = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(normalizedUrl)}&format=json`)
        if (yt.ok) {
          const data = await yt.json()
          return {
            title: data.title,
            description: null,
            image: data.thumbnail_url,
            author: data.author_name,
            provider: 'YouTube',
            type: 'video',
            embed_html: data.html
          }
        }
      } catch {}
      // Build iframe embed
      const vid = extractYouTubeId(normalizedUrl)
      if (vid) {
        const html = `<iframe src="https://www.youtube.com/embed/${vid}" allowfullscreen frameborder="0" style="width:100%;height:100%;"></iframe>`
        return { title: 'YouTube Video', description: null, image: null, author: null, provider: 'YouTube', type: 'video', embed_html: html }
      }
    }

    // Bilibili explicit embed (BV id)
    if (/https?:\/\/(www\.)?bilibili\.com\//i.test(normalizedUrl)) {
      const bvid = extractBilibiliBvid(normalizedUrl)
      if (bvid) {
        const html = `<iframe src="https://player.bilibili.com/player.html?bvid=${bvid}&autoplay=0&high_quality=1" allowfullscreen frameborder="0" style="width:100%;height:100%;"></iframe>`
        return { title: 'bilibili 视频', description: null, image: null, author: null, provider: 'bilibili', type: 'video', embed_html: html }
      }
    }

    // Fallback to basic fetch for OpenGraph
    const response = await fetch(normalizedUrl, {
      headers: {
        'User-Agent': 'PRTRD-Bot/1.0'
      }
    })
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    const html = await response.text()
    
    // Extract basic OpenGraph data
    const titleMatch = html.match(/<meta property="og:title" content="([^"]*)"/)
    const descMatch = html.match(/<meta property="og:description" content="([^"]*)"/)
    const imageMatch = html.match(/<meta property="og:image" content="([^"]*)"/)
    const titleFallback = html.match(/<title>([^<]*)<\/title>/)
    
    const title = titleMatch?.[1] || titleFallback?.[1] || extractDomain(normalizedUrl)
    const description = descMatch?.[1] || null
    const image = imageMatch?.[1] || null

    return {
      title,
      description,
      image,
      type: 'website'
    }
  } catch (error) {
    console.error('Error extracting metadata:', error)
    return {
      title: extractDomain(url),
      description: null,
      image: null,
      type: 'website'
    }
  }
}

function extractYouTubeId(url: string): string | null {
  try {
    const u = new URL(url)
    if (u.hostname.includes('youtu.be')) return u.pathname.split('/')[1] || null
    if (u.searchParams.get('v')) return u.searchParams.get('v')
    if (u.pathname.startsWith('/shorts/')) return u.pathname.split('/')[2] || null
    if (u.pathname.startsWith('/embed/')) return u.pathname.split('/')[2] || null
    return null
  } catch { return null }
}

function extractBilibiliBvid(url: string): string | null {
  try {
    const u = new URL(url)
    const m = u.pathname.match(/BV[0-9A-Za-z]+/)
    return m ? m[0] : null
  } catch { return null }
}

// no summarize function; ingest is metadata-only
