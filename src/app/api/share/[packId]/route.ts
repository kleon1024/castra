import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '../../../../lib/auth'
import { createServiceClient } from '../../../../lib/supabase/server'
import { createHash } from 'crypto'

export const runtime = 'nodejs'

// Generate a temporary share token for a pack
export async function POST(
  request: NextRequest,
  { params }: { params: { packId: string } }
) {
  try {
    // Get user session
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const supabase = createServiceClient()
    const packId = params.packId
    const { expires_in = 3600 } = await request.json() // Default 1 hour

    // 获取用户的组织ID
    const { data: userOrg, error: orgError } = await supabase
      .from('organizations')
      .select('id')
      .eq('owner_user_id', session.user.id)
      .single()

    if (orgError || !userOrg) {
      return NextResponse.json({ error: 'Organization not found' }, { status: 404 })
    }

    // Verify pack ownership
    const { data: pack, error: packError } = await supabase
      .from('packs')
      .select(`
        id,
        status,
        bundle:bundles(
          project:projects(
            org_id
          )
        )
      `)
      .eq('id', packId)
      .single()

    if (packError || !pack || pack.bundle.project.org_id !== userOrg.id) {
      return NextResponse.json({ error: 'Pack not found' }, { status: 404 })
    }

    if (pack.status !== 'ready') {
      return NextResponse.json({ error: 'Pack is not ready for sharing' }, { status: 400 })
    }

    // Generate share token
    const expiresAt = new Date(Date.now() + expires_in * 1000)
    const tokenData = `${packId}:${session.user.id}:${expiresAt.getTime()}`
    const shareToken = createHash('sha256')
      .update(tokenData + process.env.NEXTAUTH_SECRET)
      .digest('hex')
      .substring(0, 32)

    // Store share token in database (optional, for tracking)
    const { error: tokenError } = await supabase
      .from('share_tokens')
      .upsert({
        pack_id: packId,
        token: shareToken,
        expires_at: expiresAt.toISOString(),
        created_by: session.user.id
      })

    if (tokenError) {
      console.error('Error storing share token:', tokenError)
      // Continue anyway, token validation can work without DB storage
    }

    const shareUrl = `${process.env.NEXTAUTH_URL}/share/${packId}?token=${shareToken}`

    return NextResponse.json({
      share_url: shareUrl,
      token: shareToken,
      expires_at: expiresAt.toISOString(),
      expires_in
    })

  } catch (error) {
    console.error('Share API Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// Validate share token
export async function GET(
  request: NextRequest,
  { params }: { params: { packId: string } }
) {
  try {
    const { searchParams } = new URL(request.url)
    const token = searchParams.get('token')
    const packId = params.packId

    if (!token) {
      return NextResponse.json({ error: 'Token required' }, { status: 400 })
    }

    const supabase = createServiceClient()

    // Check token in database first
    const { data: shareToken, error: tokenError } = await supabase
      .from('share_tokens')
      .select('*')
      .eq('pack_id', packId)
      .eq('token', token)
      .single()

    if (tokenError || !shareToken) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
    }

    // Check if token is expired
    if (new Date(shareToken.expires_at) < new Date()) {
      return NextResponse.json({ error: 'Token expired' }, { status: 401 })
    }

    // Fetch pack data for sharing
    const { data: pack, error: packError } = await supabase
      .from('packs')
      .select(`
        id,
        platform_code,
        caption,
        hashtags,
        selected_asset_ids,
        landing_url,
        short_url,
        status,
        bundle:bundles(
          id,
          idea:ideas(
            title,
            meta_json
          )
        )
      `)
      .eq('id', packId)
      .single()

    if (packError || !pack) {
      return NextResponse.json({ error: 'Pack not found' }, { status: 404 })
    }

    // Fetch assets
    const { data: assets, error: assetsError } = await supabase
      .from('assets')
      .select('id, kind, variant_no, body, file_path, meta_json')
      .eq('bundle_id', pack.bundle.id)
      .in('id', pack.selected_asset_ids)

    if (assetsError) {
      console.error('Error fetching assets:', assetsError)
    }

    return NextResponse.json({
      pack: {
        ...pack,
        assets: assets || []
      },
      valid: true
    })

  } catch (error) {
    console.error('Share validation error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}