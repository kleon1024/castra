import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '../../../lib/auth'
import { createServiceClient } from '../../../lib/supabase/server'

export async function GET(request: NextRequest) {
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

    // Fetch packs with related data
    const { data: packs, error: packsError } = await supabase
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
      .eq('bundle.project.org_id', userOrg.id)
      .order('created_at', { ascending: false })

    if (packsError) {
      console.error('Error fetching packs:', packsError)
      return NextResponse.json({ error: 'Failed to fetch packs' }, { status: 500 })
    }

    // Filter out packs where bundle.project.org_id doesn't match
    const filteredPacks = (packs || []).filter((pack: any) => 
      pack.bundle?.project?.org_id === userOrg.id
    )

    return NextResponse.json(filteredPacks)
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}