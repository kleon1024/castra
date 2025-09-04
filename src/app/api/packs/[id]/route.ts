import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '../../../../lib/auth'
import { createServiceClient } from '../../../../lib/supabase/server'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Get user session
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const supabase = createServiceClient()
    const packId = params.id

    // 获取用户的组织ID
    const { data: userOrg, error: orgError } = await supabase
      .from('organizations')
      .select('id')
      .eq('owner_user_id', session.user.id)
      .single()

    if (orgError || !userOrg) {
      return NextResponse.json({ error: 'Organization not found' }, { status: 404 })
    }

    // Fetch pack with related data and assets
    const { data: pack, error: packError } = await supabase
      .from('packs')
      .select(`
        id,
        bundle_id,
        platform_code,
        caption,
        hashtags,
        selected_asset_ids,
        landing_url,
        utm_json,
        short_url,
        post_url,
        status,
        violations,
        created_at,
        bundle:bundles(
          id,
          project_id,
          idea_id,
          status,
          created_at,
          idea:ideas(
            id,
            title,
            source_url,
            meta_json
          ),
          project:projects(
            id,
            name,
            org_id
          )
        )
      `)
      .eq('id', packId)
      .single()

    if (packError) {
      console.error('Error fetching pack:', packError)
      return NextResponse.json({ error: 'Pack not found' }, { status: 404 })
    }

    // Verify pack belongs to user's organization
    if (pack.bundle?.project?.org_id !== userOrg.id) {
      return NextResponse.json({ error: 'Pack not found' }, { status: 404 })
    }

    // Fetch assets for this pack
    const { data: assets, error: assetsError } = await supabase
      .from('assets')
      .select('id, kind, variant_no, body, file_path, meta_json')
      .eq('bundle_id', pack.bundle_id)
      .in('id', pack.selected_asset_ids)

    if (assetsError) {
      console.error('Error fetching assets:', assetsError)
    }

    // Add assets to pack
    const packWithAssets = {
      ...pack,
      assets: assets || []
    }

    return NextResponse.json(packWithAssets)
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}