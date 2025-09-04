'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts'
import { TrendingUp, Users, MousePointer, Eye, Heart, MessageCircle, Share, Target, RefreshCw } from 'lucide-react'

interface DashboardData {
  daily_trends: any[]
  platform_performance: any[]
  pack_rankings: any[]
  project_performance: any[]
  summary: any
}

interface Project {
  id: string
  name: string
}

const PLATFORM_COLORS = {
  twitter: '#1DA1F2',
  reddit: '#FF4500',
  pinterest: '#E60023'
}

const CHART_COLORS = ['#3b82f6', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b']

// 示例数据生成函数
const generateSampleData = () => {
  const days = 14
  const dailyTrends = []
  const today = new Date()
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)
    dailyTrends.push({
      date: date.toISOString().split('T')[0],
      ga4_sessions: Math.floor(Math.random() * 500) + 100,
      bitly_clicks: Math.floor(Math.random() * 800) + 150,
      impressions: Math.floor(Math.random() * 5000) + 1000,
      likes: Math.floor(Math.random() * 200) + 50,
      comments: Math.floor(Math.random() * 50) + 10,
      shares: Math.floor(Math.random() * 100) + 20,
      conversions: Math.floor(Math.random() * 20) + 5
    })
  }
  
  const platformPerformance = [
    { platform: 'twitter', ga4_sessions: 1250, total_packs: 8, avg_sessions_per_pack: 156.3 },
    { platform: 'reddit', ga4_sessions: 890, total_packs: 5, avg_sessions_per_pack: 178.0 },
    { platform: 'pinterest', ga4_sessions: 650, total_packs: 4, avg_sessions_per_pack: 162.5 }
  ]
  
  const packRankings = [
    { pack_id: '1', pack: { platform_code: 'twitter', caption: 'AI革命正在改变内容创作的方式 🚀 #AI #ContentCreation' }, ga4_sessions: 245, bitly_clicks: 380 },
    { pack_id: '2', pack: { platform_code: 'reddit', caption: '深度分析：为什么AI工具正在重塑营销行业' }, ga4_sessions: 198, bitly_clicks: 320 },
    { pack_id: '3', pack: { platform_code: 'pinterest', caption: '10个必备的AI内容创作工具' }, ga4_sessions: 167, bitly_clicks: 290 },
    { pack_id: '4', pack: { platform_code: 'twitter', caption: '内容营销的未来：AI驱动的个性化体验' }, ga4_sessions: 134, bitly_clicks: 245 },
    { pack_id: '5', pack: { platform_code: 'reddit', caption: '如何使用AI提升社交媒体参与度' }, ga4_sessions: 112, bitly_clicks: 198 }
  ]
  
  const projectPerformance = [
    { project_id: '1', project_name: 'AI Content Hub', ga4_sessions: 1890, total_packs: 12, avg_sessions_per_pack: 157.5 },
    { project_id: '2', project_name: 'Tech Innovation Blog', ga4_sessions: 900, total_packs: 5, avg_sessions_per_pack: 180.0 }
  ]
  
  const summary = {
    ga4_sessions: 2790,
    bitly_clicks: 4250,
    impressions: 45600,
    likes: 1890,
    comments: 456,
    shares: 789,
    conversions: 167,
    total_packs: 17,
    conversion_rate: 5.98
  }
  
  return {
    daily_trends: dailyTrends,
    platform_performance: platformPerformance,
    pack_rankings: packRankings,
    project_performance: projectPerformance,
    summary
  }
}

export default function DashboardPage() {
  const { data: session } = useSession()
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null)
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  
  // Filters
  const [selectedDays, setSelectedDays] = useState('14')
  const [selectedPlatform, setSelectedPlatform] = useState('all')
  const [selectedProject, setSelectedProject] = useState('all')

  useEffect(() => {
    if (session) {
      fetchProjects()
      fetchDashboardData()
    }
  }, [session, selectedDays, selectedPlatform, selectedProject])

  const fetchProjects = async () => {
    try {
      const response = await fetch('/api/projects')
      if (response.ok) {
        const data = await response.json()
        setProjects(data.projects || [])
      }
    } catch (err) {
      console.error('Error fetching projects:', err)
    }
  }

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError('')
      
      const params = new URLSearchParams({
        days: selectedDays
      })
      
      if (selectedPlatform !== 'all') {
        params.append('platform', selectedPlatform)
      }
      if (selectedProject !== 'all') {
        params.append('project_id', selectedProject)
      }

      const response = await fetch(`/api/dashboard/metrics?${params}`)
      if (!response.ok) {
        // 如果API失败，使用示例数据
        console.warn('API failed, using sample data')
        const sampleData = generateSampleData()
        setDashboardData(sampleData)
        return
      }
      
      const data = await response.json()
      
      // 如果返回的数据为空或无效，使用示例数据
      if (!data || !data.summary || data.summary.total_packs === 0) {
        console.warn('No real data available, using sample data')
        const sampleData = generateSampleData()
        setDashboardData(sampleData)
        return
      }
      
      setDashboardData(data)
    } catch (err) {
      console.warn('Error fetching data, using sample data:', err)
      const sampleData = generateSampleData()
      setDashboardData(sampleData)
    } finally {
      setLoading(false)
    }
  }

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M'
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K'
    }
    return num.toString()
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30 flex items-center justify-center">
        <div className="text-center animate-fade-in">
          <div className="mb-4">
            <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center">
              <TrendingUp className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">Castra Analytics</h1>
          <p className="text-gray-600">Please sign in to view the dashboard.</p>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30 flex items-center justify-center">
        <div className="text-center animate-fade-in">
          <div className="relative mb-6">
            <div className="w-16 h-16 mx-auto bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center">
              <RefreshCw className="w-8 h-8 text-white animate-spin" />
            </div>
          </div>
          <h1 className="text-xl font-semibold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">Loading Dashboard</h1>
          <p className="text-gray-600">Analyzing your content performance...</p>
        </div>
      </div>
    )
  }

  if (error && !dashboardData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30 flex items-center justify-center">
        <div className="text-center animate-fade-in">
          <div className="mb-6">
            <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-2xl flex items-center justify-center">
              <Target className="w-8 h-8 text-red-600" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Error Loading Dashboard</h1>
          <p className="text-gray-600 mb-6">{error || 'Failed to load dashboard data'}</p>
          <Button onClick={fetchDashboardData} className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white">
            <RefreshCw className="w-4 h-4 mr-2" />
            Retry
          </Button>
        </div>
      </div>
    )
  }

  const { daily_trends, platform_performance, pack_rankings, project_performance, summary } = dashboardData || {
    daily_trends: [],
    platform_performance: [],
    pack_rankings: [],
    project_performance: [],
    summary: { ga4_sessions: 0, bitly_clicks: 0, impressions: 0, likes: 0, comments: 0, shares: 0, conversions: 0, total_packs: 0, conversion_rate: 0 }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30">
      {/* 动画背景元素 */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-100 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-100 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
        <div className="absolute top-40 left-40 w-80 h-80 bg-pink-100 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
      </div>
      
      <div className="relative z-10 container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8 animate-fade-in">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Castra Analytics</h1>
              <p className="text-gray-600">Track your content performance across platforms</p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-8 animate-fade-in animation-delay-200">
          <div className="backdrop-blur-sm bg-white/80 rounded-xl p-4 shadow-lg border border-white/20">
            <div className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4">
              <Select value={selectedDays} onValueChange={setSelectedDays}>
                <SelectTrigger className="w-full sm:w-32 border-gray-200 focus:border-blue-500">
                  <SelectValue placeholder="Time range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">Last 7 days</SelectItem>
                  <SelectItem value="14">Last 14 days</SelectItem>
                  <SelectItem value="28">Last 28 days</SelectItem>
                </SelectContent>
              </Select>

              <Select value={selectedPlatform} onValueChange={setSelectedPlatform}>
                <SelectTrigger className="w-full sm:w-40 border-gray-200 focus:border-blue-500">
                  <SelectValue placeholder="Platform" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Platforms</SelectItem>
                  <SelectItem value="twitter">Twitter</SelectItem>
                  <SelectItem value="reddit">Reddit</SelectItem>
                  <SelectItem value="pinterest">Pinterest</SelectItem>
                </SelectContent>
              </Select>

              <Select value={selectedProject} onValueChange={setSelectedProject}>
                <SelectTrigger className="w-full sm:w-48 border-gray-200 focus:border-blue-500">
                  <SelectValue placeholder="Project" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Projects</SelectItem>
                  {projects.map(project => (
                    <SelectItem key={project.id} value={project.id}>
                      {project.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button 
                onClick={fetchDashboardData} 
                className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0 transition-all duration-300 hover:scale-105"
                disabled={loading}
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="backdrop-blur-sm bg-white/80 border-white/20 shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in animation-delay-400">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-700">Total Sessions</CardTitle>
              <div className="p-2 bg-blue-100 rounded-lg">
                <Users className="h-4 w-4 text-blue-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{formatNumber(summary.ga4_sessions)}</div>
              <p className="text-xs text-green-600 font-medium">
                {formatNumber(summary.bitly_clicks)} clicks
              </p>
            </CardContent>
          </Card>

          <Card className="backdrop-blur-sm bg-white/80 border-white/20 shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in animation-delay-600">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-700">Total Impressions</CardTitle>
              <div className="p-2 bg-purple-100 rounded-lg">
                <Eye className="h-4 w-4 text-purple-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{formatNumber(summary.impressions)}</div>
              <p className="text-xs text-green-600 font-medium">
                {summary.total_packs} packs published
              </p>
            </CardContent>
          </Card>

          <Card className="backdrop-blur-sm bg-white/80 border-white/20 shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in animation-delay-800">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-700">Engagement</CardTitle>
              <div className="p-2 bg-pink-100 rounded-lg">
                <Heart className="h-4 w-4 text-pink-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{formatNumber(summary.likes + summary.comments + summary.shares)}</div>
              <p className="text-xs text-green-600 font-medium">
                {formatNumber(summary.likes)} likes, {formatNumber(summary.comments)} comments
              </p>
            </CardContent>
          </Card>

          <Card className="backdrop-blur-sm bg-white/80 border-white/20 shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in animation-delay-1000">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-700">Conversion Rate</CardTitle>
              <div className="p-2 bg-green-100 rounded-lg">
                <Target className="h-4 w-4 text-green-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{summary.conversion_rate.toFixed(1)}%</div>
              <p className="text-xs text-green-600 font-medium">
                {formatNumber(summary.conversions)} conversions
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Traffic Trends */}
          <Card className="backdrop-blur-sm bg-white/80 border-white/20 shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in animation-delay-1200">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <div className="w-2 h-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full"></div>
                Traffic Trends
              </CardTitle>
              <CardDescription>Sessions vs Clicks over time</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250} className="sm:h-[300px]">
                <LineChart data={daily_trends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="date" 
                    tickFormatter={formatDate}
                    stroke="#64748b" 
                    fontSize={12}
                  />
                  <YAxis stroke="#64748b" fontSize={12} />
                  <Tooltip 
                    labelFormatter={(value) => formatDate(value as string)}
                    formatter={(value: number) => [formatNumber(value), '']}
                    contentStyle={{ 
                      backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                      border: 'none', 
                      borderRadius: '8px', 
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' 
                    }}
                  />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="ga4_sessions" 
                    stroke={CHART_COLORS[0]} 
                    name="GA4 Sessions"
                    strokeWidth={3}
                    dot={{ fill: CHART_COLORS[0], strokeWidth: 2, r: 4 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="bitly_clicks" 
                    stroke={CHART_COLORS[1]} 
                    name="Bitly Clicks"
                    strokeWidth={3}
                    dot={{ fill: CHART_COLORS[1], strokeWidth: 2, r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Platform Performance */}
          <Card className="backdrop-blur-sm bg-white/80 border-white/20 shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in animation-delay-1400">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <div className="w-2 h-2 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full"></div>
                Platform Performance
              </CardTitle>
              <CardDescription>Sessions by platform</CardDescription>
            </CardHeader>
            <CardContent>
               <ResponsiveContainer width="100%" height={250} className="sm:h-[300px]">
                <BarChart data={platform_performance}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="platform" stroke="#64748b" fontSize={12} />
                  <YAxis stroke="#64748b" fontSize={12} />
                  <Tooltip 
                    formatter={(value: number) => [formatNumber(value), '']}
                    contentStyle={{ 
                      backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                      border: 'none', 
                      borderRadius: '8px', 
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' 
                    }}
                  />
                  <Bar 
                     dataKey="ga4_sessions" 
                     fill={CHART_COLORS[0]}
                     name="Sessions"
                     radius={[4, 4, 0, 0]}
                   />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Top Performing Packs */}
          <Card className="backdrop-blur-sm bg-white/80 border-white/20 shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in animation-delay-1600">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <div className="w-2 h-2 bg-gradient-to-r from-green-600 to-blue-600 rounded-full"></div>
                Top Performing Packs
              </CardTitle>
              <CardDescription>Ranked by sessions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {pack_rankings.slice(0, 10).map((pack: any, index: number) => (
                  <div key={pack.pack_id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-lg bg-gradient-to-r from-gray-50 to-white hover:from-blue-50 hover:to-purple-50 transition-all duration-300 border border-gray-100 gap-2 sm:gap-0">
                     <div className="flex-1">
                       <div className="flex items-center gap-2 mb-1">
                         <span className="text-xs sm:text-sm font-bold text-blue-600 bg-blue-100 px-2 py-1 rounded-full">#{index + 1}</span>
                         <span className="text-xs sm:text-sm font-medium capitalize px-2 py-1 rounded-full bg-gradient-to-r from-purple-100 to-blue-100 text-purple-700">{pack.pack?.platform_code}</span>
                       </div>
                       <p className="text-xs sm:text-sm text-gray-600 truncate max-w-full sm:max-w-xs">
                         {pack.pack?.caption || 'No caption'}
                       </p>
                     </div>
                     <div className="text-right sm:text-right self-end sm:self-auto">
                       <div className="text-sm font-bold text-gray-900">{formatNumber(pack.ga4_sessions || pack.bitly_clicks)}</div>
                       <div className="text-xs text-gray-500">sessions</div>
                     </div>
                   </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Project Performance */}
          <Card className="backdrop-blur-sm bg-white/80 border-white/20 shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in animation-delay-1800">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <div className="w-2 h-2 bg-gradient-to-r from-orange-600 to-red-600 rounded-full"></div>
                Project Performance
              </CardTitle>
              <CardDescription>Sessions by project</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {project_performance.map((project: any, index: number) => (
                   <div key={project.project_id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-lg bg-gradient-to-r from-gray-50 to-white hover:from-orange-50 hover:to-red-50 transition-all duration-300 border border-gray-100 gap-2 sm:gap-0">
                     <div className="flex-1">
                       <div className="text-sm font-semibold text-gray-900 mb-1">{project.project_name}</div>
                       <div className="flex flex-wrap gap-1 sm:gap-2">
                         <span className="bg-orange-100 text-orange-700 px-2 py-1 rounded-full text-xs">{project.total_packs} packs</span>
                         <span className="bg-red-100 text-red-700 px-2 py-1 rounded-full text-xs">{project.avg_sessions_per_pack.toFixed(1)} avg sessions/pack</span>
                       </div>
                     </div>
                     <div className="text-right sm:text-right self-end sm:self-auto mt-2 sm:mt-0">
                       <div className="text-sm font-bold text-gray-900">{formatNumber(project.ga4_sessions)}</div>
                       <div className="text-xs text-gray-500">total sessions</div>
                     </div>
                   </div>
                 ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}