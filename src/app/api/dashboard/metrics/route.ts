import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '../../../../lib/auth'
import { createServiceClient } from '../../../../lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    // Get user session
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const supabase = createServiceClient()
    const { searchParams } = new URL(request.url)
    
    // Query parameters
    const days = parseInt(searchParams.get('days') || '14')
    const platform = searchParams.get('platform')
    const projectId = searchParams.get('project_id')
    const packId = searchParams.get('pack_id')

    // 获取用户的组织ID - 临时使用第一个组织或创建默认组织
    let { data: userOrg, error: orgError } = await supabase
      .from('organizations')
      .select('id')
      .limit(1)
      .single()

    // 如果没有组织，创建一个默认组织
    if (orgError || !userOrg) {
      const { data: newOrg, error: createError } = await supabase
        .from('organizations')
        .insert({
          name: 'Default Organization'
        })
        .select('id')
        .single()
      
      if (createError || !newOrg) {
        return NextResponse.json({ error: 'Failed to create organization' }, { status: 500 })
      }
      
      userOrg = newOrg
    }

    // Calculate date range
    const endDate = new Date()
    const startDate = new Date()
    startDate.setDate(endDate.getDate() - days)
    
    const startDateStr = startDate.toISOString().split('T')[0]
    const endDateStr = endDate.toISOString().split('T')[0]

    // Build base query for metrics with pack and project info
    let metricsQuery = supabase
      .from('metrics_daily')
      .select(`
        *,
        pack:packs(
          id,
          platform_code,
          caption,
          status,
          bundle:bundles(
            id,
            project:projects(
              id,
              name,
              org_id
            )
          )
        )
      `)
      .gte('date', startDateStr)
      .lte('date', endDateStr)
      .eq('pack.bundle.project.org_id', userOrg.id)

    // Apply filters
    if (platform) {
      metricsQuery = metricsQuery.eq('pack.platform_code', platform)
    }
    if (projectId) {
      metricsQuery = metricsQuery.eq('pack.bundle.project.id', projectId)
    }
    if (packId) {
      metricsQuery = metricsQuery.eq('pack_id', packId)
    }

    const { data: metrics, error: metricsError } = await metricsQuery
      .order('date', { ascending: true })

    if (metricsError) {
      console.error('Error fetching metrics:', metricsError)
      return NextResponse.json({ error: 'Failed to fetch metrics' }, { status: 500 })
    }

    // Process data for different views
    const processedData = {
      // Daily trends
      daily_trends: processDailyTrends(metrics || []),
      
      // Platform performance
      platform_performance: processPlatformPerformance(metrics || []),
      
      // Pack rankings
      pack_rankings: processPackRankings(metrics || []),
      
      // Project performance
      project_performance: processProjectPerformance(metrics || []),
      
      // Summary stats
      summary: processSummaryStats(metrics || [])
    }

    return NextResponse.json(processedData)
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// Process daily trends data
function processDailyTrends(metrics: any[]) {
  const dailyData: { [key: string]: any } = {}
  
  metrics.forEach(metric => {
    const date = metric.date
    if (!dailyData[date]) {
      dailyData[date] = {
        date,
        bitly_clicks: 0,
        ga4_sessions: 0,
        impressions: 0,
        likes: 0,
        comments: 0,
        shares: 0,
        conversions: 0
      }
    }
    
    dailyData[date].bitly_clicks += metric.bitly_clicks || 0
    dailyData[date].ga4_sessions += metric.ga4_sessions || 0
    dailyData[date].impressions += metric.impressions || 0
    dailyData[date].likes += metric.likes || 0
    dailyData[date].comments += metric.comments || 0
    dailyData[date].shares += metric.shares || 0
    dailyData[date].conversions += metric.conversions || 0
  })
  
  return Object.values(dailyData).sort((a: any, b: any) => a.date.localeCompare(b.date))
}

// Process platform performance data
function processPlatformPerformance(metrics: any[]) {
  const platformData: { [key: string]: any } = {}
  
  metrics.forEach(metric => {
    const platform = metric.pack?.platform_code
    if (!platform) return
    
    if (!platformData[platform]) {
      platformData[platform] = {
        platform,
        total_packs: new Set(),
        bitly_clicks: 0,
        ga4_sessions: 0,
        impressions: 0,
        likes: 0,
        comments: 0,
        shares: 0,
        conversions: 0
      }
    }
    
    platformData[platform].total_packs.add(metric.pack_id)
    platformData[platform].bitly_clicks += metric.bitly_clicks || 0
    platformData[platform].ga4_sessions += metric.ga4_sessions || 0
    platformData[platform].impressions += metric.impressions || 0
    platformData[platform].likes += metric.likes || 0
    platformData[platform].comments += metric.comments || 0
    platformData[platform].shares += metric.shares || 0
    platformData[platform].conversions += metric.conversions || 0
  })
  
  return Object.values(platformData).map((data: any) => ({
    ...data,
    total_packs: data.total_packs.size,
    avg_sessions_per_pack: data.total_packs.size > 0 ? data.ga4_sessions / data.total_packs.size : 0
  }))
}

// Process pack rankings
function processPackRankings(metrics: any[]) {
  const packData: { [key: string]: any } = {}
  
  metrics.forEach(metric => {
    const packId = metric.pack_id
    if (!packData[packId]) {
      packData[packId] = {
        pack_id: packId,
        pack: metric.pack,
        bitly_clicks: 0,
        ga4_sessions: 0,
        impressions: 0,
        likes: 0,
        comments: 0,
        shares: 0,
        conversions: 0
      }
    }
    
    packData[packId].bitly_clicks += metric.bitly_clicks || 0
    packData[packId].ga4_sessions += metric.ga4_sessions || 0
    packData[packId].impressions += metric.impressions || 0
    packData[packId].likes += metric.likes || 0
    packData[packId].comments += metric.comments || 0
    packData[packId].shares += metric.shares || 0
    packData[packId].conversions += metric.conversions || 0
  })
  
  return Object.values(packData)
    .sort((a: any, b: any) => (b.ga4_sessions || b.bitly_clicks) - (a.ga4_sessions || a.bitly_clicks))
    .slice(0, 20) // Top 20 packs
}

// Process project performance
function processProjectPerformance(metrics: any[]) {
  const projectData: { [key: string]: any } = {}
  
  metrics.forEach(metric => {
    const project = metric.pack?.bundle?.project
    if (!project) return
    
    const projectId = project.id
    if (!projectData[projectId]) {
      projectData[projectId] = {
        project_id: projectId,
        project_name: project.name,
        total_packs: new Set(),
        bitly_clicks: 0,
        ga4_sessions: 0,
        impressions: 0,
        likes: 0,
        comments: 0,
        shares: 0,
        conversions: 0
      }
    }
    
    projectData[projectId].total_packs.add(metric.pack_id)
    projectData[projectId].bitly_clicks += metric.bitly_clicks || 0
    projectData[projectId].ga4_sessions += metric.ga4_sessions || 0
    projectData[projectId].impressions += metric.impressions || 0
    projectData[projectId].likes += metric.likes || 0
    projectData[projectId].comments += metric.comments || 0
    projectData[projectId].shares += metric.shares || 0
    projectData[projectId].conversions += metric.conversions || 0
  })
  
  return Object.values(projectData).map((data: any) => ({
    ...data,
    total_packs: data.total_packs.size,
    avg_sessions_per_pack: data.total_packs.size > 0 ? data.ga4_sessions / data.total_packs.size : 0
  }))
}

// Process summary statistics
function processSummaryStats(metrics: any[]) {
  const totalPacks = new Set(metrics.map(m => m.pack_id)).size
  const totalProjects = new Set(metrics.map(m => m.pack?.bundle?.project?.id).filter(Boolean)).size
  
  const totals = metrics.reduce((acc, metric) => {
    acc.bitly_clicks += metric.bitly_clicks || 0
    acc.ga4_sessions += metric.ga4_sessions || 0
    acc.impressions += metric.impressions || 0
    acc.likes += metric.likes || 0
    acc.comments += metric.comments || 0
    acc.shares += metric.shares || 0
    acc.conversions += metric.conversions || 0
    return acc
  }, {
    bitly_clicks: 0,
    ga4_sessions: 0,
    impressions: 0,
    likes: 0,
    comments: 0,
    shares: 0,
    conversions: 0
  })
  
  return {
    total_packs: totalPacks,
    total_projects: totalProjects,
    ...totals,
    avg_sessions_per_pack: totalPacks > 0 ? totals.ga4_sessions / totalPacks : 0,
    conversion_rate: totals.ga4_sessions > 0 ? (totals.conversions / totals.ga4_sessions) * 100 : 0
  }
}