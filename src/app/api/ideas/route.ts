import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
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

    // 获取该组织下的所有ideas，包含项目信息
    const { data: ideas, error } = await supabase
      .from('ideas')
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
      .eq('projects.org_id', userOrg.id)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching ideas:', error)
      return NextResponse.json({ error: 'Failed to fetch ideas' }, { status: 500 })
    }

    return NextResponse.json({ ideas: ideas || [] })
  } catch (error) {
    console.error('Error in ideas API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
