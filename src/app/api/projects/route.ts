import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '../../../lib/auth'
import { createServiceClient } from '../../../lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    console.log('=== /api/projects GET 开始 ===')
    
    const session = await getServerSession(authOptions)
    console.log('Session 状态:', {
      hasSession: !!session,
      hasUser: !!session?.user,
      userId: session?.user?.id,
      userEmail: session?.user?.email
    })
    
    if (!session?.user?.id) {
      console.log('认证失败: 没有有效的用户会话')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const supabase = createServiceClient()
    console.log('Supabase 客户端已创建')
    
    // 获取用户的组织ID（通过org_members表）
    console.log('查询用户组织成员关系, user_id:', session.user.id)
    const { data: userMembership, error: memberError } = await supabase
      .from('org_members')
      .select('org_id, organizations(id, name)')
      .eq('user_id', session.user.id)
      .single()

    console.log('组织成员关系查询结果:', {
      userMembership,
      memberError,
      hasMembership: !!userMembership
    })

    if (memberError || !userMembership) {
      console.log('组织成员关系未找到，错误:', memberError)
      return NextResponse.json({ error: 'Organization membership not found' }, { status: 404 })
    }

    // 获取用户的项目列表
    console.log('查询项目列表, org_id:', userMembership.org_id)
    const { data: projects, error } = await supabase
      .from('projects')
      .select('*')
      .eq('org_id', userMembership.org_id)
      .order('created_at', { ascending: false })

    console.log('项目查询结果:', {
       projectsCount: projects?.length || 0,
       error,
       projects: projects?.map((p: any) => ({ id: p.id, name: p.name }))
     })

    if (error) {
      console.error('获取项目列表失败:', error)
      return NextResponse.json({ error: 'Failed to fetch projects' }, { status: 500 })
    }

    console.log('=== /api/projects GET 成功完成 ===')
    return NextResponse.json({ projects })
  } catch (error) {
    console.error('API 异常错误:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { name, description, landing_config, analytics_config, bitly_config } = body

    // 验证必填字段
    if (!name || !landing_config || !analytics_config || !bitly_config) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // 验证bitly_config
    if (!bitly_config.access_token) {
      return NextResponse.json({ error: 'Bitly access token is required' }, { status: 400 })
    }

    // 验证landing_config
    if (!['external', 'linkhub'].includes(landing_config.type)) {
      return NextResponse.json({ error: 'Invalid landing config type' }, { status: 400 })
    }

    if (landing_config.type === 'external' && !landing_config.external_url) {
      return NextResponse.json({ error: 'External URL is required for external landing type' }, { status: 400 })
    }

    // 验证analytics_config
    if (!['user_ga4', 'system_builtin'].includes(analytics_config.mode)) {
      return NextResponse.json({ error: 'Invalid analytics config mode' }, { status: 400 })
    }

    if (analytics_config.mode === 'user_ga4' && !analytics_config.ga4_measurement_id) {
      return NextResponse.json({ error: 'GA4 Measurement ID is required for user_ga4 mode' }, { status: 400 })
    }

    // 生成项目slug
    const project_slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

    const supabase = createServiceClient()

    // 获取用户的组织ID（通过org_members表）
    const { data: userMembership, error: memberError } = await supabase
      .from('org_members')
      .select('org_id')
      .eq('user_id', session.user.id)
      .single()

    if (memberError || !userMembership) {
      return NextResponse.json({ error: 'Organization membership not found' }, { status: 404 })
    }

    // 创建项目
    const { data: project, error } = await supabase
      .from('projects')
      .insert({
        name,
        persona_json: {},
        project_slug,
        landing_mode: landing_config.type,
        landing_base_url: landing_config.external_url || null,
        linkhub_slug: landing_config.type === 'linkhub' ? project_slug : null,
        analytics_mode: analytics_config.mode,
        ga4_measurement_id: analytics_config.ga4_measurement_id || null,
        ga4_api_secret: analytics_config.ga4_api_secret || null,
        bitly_access_token: bitly_config.access_token,
        bitly_group_guid: bitly_config.group_guid || null,
        bitly_custom_domain: bitly_config.custom_domain || null,
        org_id: userMembership.org_id
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating project:', error)
      return NextResponse.json({ error: 'Failed to create project' }, { status: 500 })
    }

    return NextResponse.json({ project }, { status: 201 })
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}