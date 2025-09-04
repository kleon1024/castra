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

    // Fetch bundles with related data
    const { data: bundles, error: bundlesError } = await supabase
      .from('bundles')
      .select(`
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
          name
        ),
        assets(
          id,
          bundle_id,
          kind,
          variant_no,
          body,
          file_path,
          meta_json,
          created_at
        )
      `)
      .eq('projects.org_id', userOrg.id)
      .order('created_at', { ascending: false })

    if (bundlesError) {
      console.error('Error fetching bundles:', bundlesError)
      return NextResponse.json({ error: 'Failed to fetch bundles' }, { status: 500 })
    }

    return NextResponse.json(bundles || [])
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}