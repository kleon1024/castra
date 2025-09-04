'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  BarChart3, 
  TrendingUp, 
  MousePointer, 
  Users, 
  ExternalLink,
  Target,
  Activity,
  Calendar,
  Filter,
  Download,
  RefreshCw,
  AlertCircle,
  Eye,
  Heart,
  MessageCircle,
  Share,
  Bookmark
} from 'lucide-react'
import { 
  LineChart, 
  Line, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts'
import { cn } from '@/lib/utils'

interface Project {
  id: string
  name: string
  analytics_mode: 'user_ga4' | 'system_builtin'
  ga4_measurement_id?: string
}

interface AnalyticsData {
  // 回流层数据
  backflow: {
    bitly_clicks: number
    ga4_sessions: number
    trend_data: Array<{
      date: string
      bitly_clicks: number
      ga4_sessions: number
    }>
  }
  // 站内层数据
  onsite: {
    page_views: number
    session_duration: number
    bounce_rate: number
    conversions: number
    trend_data: Array<{
      date: string
      page_views: number
      conversions: number
    }>
  }
  // 平台层数据
  platforms: {
    twitter: {
      impressions: number
      likes: number
      reposts: number
      replies: number
    }
    pinterest: {
      impressions: number
      saves: number
      outbound_clicks: number
    }
    reddit: {
      score: number
      upvotes: number
      comments: number
    }
  }
  // 内容表现
  content_performance: Array<{
    id: string
    title: string
    platform: string
    bitly_clicks: number
    ga4_sessions: number
    conversions: number
    engagement_rate: number
  }>
}

const PLATFORM_COLORS = {
  twitter: '#1DA1F2',
  pinterest: '#E60023',
  reddit: '#FF4500'
}

const SAMPLE_DATA: AnalyticsData = {
  backflow: {
    bitly_clicks: 2847,
    ga4_sessions: 1923,
    trend_data: [
      { date: '2024-01-01', bitly_clicks: 145, ga4_sessions: 98 },
      { date: '2024-01-02', bitly_clicks: 167, ga4_sessions: 112 },
      { date: '2024-01-03', bitly_clicks: 189, ga4_sessions: 134 },
      { date: '2024-01-04', bitly_clicks: 203, ga4_sessions: 156 },
      { date: '2024-01-05', bitly_clicks: 178, ga4_sessions: 123 },
      { date: '2024-01-06', bitly_clicks: 234, ga4_sessions: 167 },
      { date: '2024-01-07', bitly_clicks: 256, ga4_sessions: 189 }
    ]
  },
  onsite: {
    page_views: 3456,
    session_duration: 142,
    bounce_rate: 0.34,
    conversions: 89,
    trend_data: [
      { date: '2024-01-01', page_views: 234, conversions: 8 },
      { date: '2024-01-02', page_views: 267, conversions: 12 },
      { date: '2024-01-03', page_views: 298, conversions: 15 },
      { date: '2024-01-04', page_views: 345, conversions: 18 },
      { date: '2024-01-05', page_views: 312, conversions: 14 },
      { date: '2024-01-06', page_views: 389, conversions: 22 },
      { date: '2024-01-07', page_views: 411, conversions: 25 }
    ]
  },
  platforms: {
    twitter: {
      impressions: 45678,
      likes: 1234,
      reposts: 456,
      replies: 234
    },
    pinterest: {
      impressions: 23456,
      saves: 789,
      outbound_clicks: 567
    },
    reddit: {
      score: 1567,
      upvotes: 1789,
      comments: 234
    }
  },
  content_performance: [
    {
      id: '1',
      title: 'AI工具推荐：提升工作效率的10个神器',
      platform: 'twitter',
      bitly_clicks: 456,
      ga4_sessions: 312,
      conversions: 23,
      engagement_rate: 0.078
    },
    {
      id: '2',
      title: '设计灵感：2024年UI/UX趋势预测',
      platform: 'pinterest',
      bitly_clicks: 389,
      ga4_sessions: 267,
      conversions: 18,
      engagement_rate: 0.065
    },
    {
      id: '3',
      title: '编程技巧：React性能优化最佳实践',
      platform: 'reddit',
      bitly_clicks: 234,
      ga4_sessions: 189,
      conversions: 12,
      engagement_rate: 0.089
    }
  ]
}

export default function AnalyticsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [projects, setProjects] = useState<Project[]>([])
  const [selectedProject, setSelectedProject] = useState<string>('all')
  const [timeRange, setTimeRange] = useState<string>('7d')
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData>(SAMPLE_DATA)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
      return
    }
    if (status === 'authenticated') {
      fetchData()
    }
  }, [status, router])

  const fetchData = async () => {
    try {
      setLoading(true)
      setError(null)

      // Fetch projects
      const projectsResponse = await fetch('/api/projects')
      if (!projectsResponse.ok) {
        throw new Error('Failed to fetch projects')
      }
      const projectsData = await projectsResponse.json()
      setProjects(projectsData.projects || [])

      // TODO: Fetch real analytics data
      // For now, using sample data
      setAnalyticsData(SAMPLE_DATA)
    } catch (err) {
      console.error('Error fetching data:', err)
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const refreshData = async () => {
    setRefreshing(true)
    await fetchData()
    setRefreshing(false)
  }

  const conversionRate = analyticsData.onsite.conversions / analyticsData.backflow.ga4_sessions
  const clickThroughRate = analyticsData.backflow.ga4_sessions / analyticsData.backflow.bitly_clicks

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30">
        {/* Animated background */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-full mix-blend-multiply filter blur-xl animate-float"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-purple-400/20 to-pink-400/20 rounded-full mix-blend-multiply filter blur-xl animate-float animation-delay-2000"></div>
          <div className="absolute top-40 left-1/2 w-80 h-80 bg-gradient-to-br from-blue-400/20 to-cyan-400/20 rounded-full mix-blend-multiply filter blur-xl animate-float animation-delay-4000"></div>
        </div>
        
        <div className="relative z-10 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">加载数据分析...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30">
        <div className="relative z-10 flex items-center justify-center min-h-screen">
          <div className="castra-card p-8 max-w-md mx-auto text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">加载失败</h3>
            <p className="text-gray-600 mb-4">{error}</p>
            <Button onClick={fetchData} className="castra-button-primary">
              重试
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30">
      {/* Animated background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-full mix-blend-multiply filter blur-xl animate-float"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-purple-400/20 to-pink-400/20 rounded-full mix-blend-multiply filter blur-xl animate-float animation-delay-2000"></div>
        <div className="absolute top-40 left-1/2 w-80 h-80 bg-gradient-to-br from-blue-400/20 to-cyan-400/20 rounded-full mix-blend-multiply filter blur-xl animate-float animation-delay-4000"></div>
      </div>

      <div className="relative z-10 container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8 animate-fade-in">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 castra-gradient rounded-xl flex items-center justify-center">
                  <BarChart3 className="h-5 w-5 text-white" />
                </div>
                <h1 className="text-3xl font-bold castra-gradient-text">数据分析</h1>
              </div>
              <p className="text-gray-600">深入了解您的内容表现和用户行为</p>
            </div>
            <Button 
              onClick={refreshData} 
              disabled={refreshing}
              variant="outline"
              className="flex items-center gap-2"
            >
              <RefreshCw className={cn("h-4 w-4", refreshing && "animate-spin")} />
              刷新数据
            </Button>
          </div>
        </div>

        {/* Filters */}
        <Card className="castra-card mb-8 animate-fade-in animation-delay-200">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <Select value={selectedProject} onValueChange={setSelectedProject}>
                <SelectTrigger className="w-full sm:w-64">
                  <SelectValue placeholder="选择项目" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">所有项目</SelectItem>
                  {projects.map(project => (
                    <SelectItem key={project.id} value={project.id}>
                      {project.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger className="w-full sm:w-32">
                  <SelectValue placeholder="时间范围" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7d">7天</SelectItem>
                  <SelectItem value="14d">14天</SelectItem>
                  <SelectItem value="30d">30天</SelectItem>
                  <SelectItem value="90d">90天</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="castra-card animate-fade-in animation-delay-400">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">短链点击</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {analyticsData.backflow.bitly_clicks.toLocaleString()}
                  </p>
                  <p className="text-xs text-green-600 mt-1">+12.5% vs 上周</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <MousePointer className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="castra-card animate-fade-in animation-delay-600">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">GA4会话</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {analyticsData.backflow.ga4_sessions.toLocaleString()}
                  </p>
                  <p className="text-xs text-green-600 mt-1">+8.3% vs 上周</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                  <Users className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="castra-card animate-fade-in animation-delay-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">转化次数</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {analyticsData.onsite.conversions}
                  </p>
                  <p className="text-xs text-green-600 mt-1">+15.2% vs 上周</p>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                  <Target className="h-6 w-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="castra-card animate-fade-in animation-delay-1000">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">转化率</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {(conversionRate * 100).toFixed(1)}%
                  </p>
                  <p className="text-xs text-green-600 mt-1">+2.1% vs 上周</p>
                </div>
                <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                  <TrendingUp className="h-6 w-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Analytics Tabs */}
        <Tabs defaultValue="backflow" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="backflow">回流分析</TabsTrigger>
            <TabsTrigger value="onsite">站内分析</TabsTrigger>
            <TabsTrigger value="platforms">平台表现</TabsTrigger>
            <TabsTrigger value="content">内容表现</TabsTrigger>
          </TabsList>

          {/* 回流分析 */}
          <TabsContent value="backflow" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="castra-card animate-fade-in">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MousePointer className="h-5 w-5" />
                    回流趋势
                  </CardTitle>
                  <CardDescription>
                    短链点击 vs GA4会话对比
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={analyticsData.backflow.trend_data}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Line 
                        type="monotone" 
                        dataKey="bitly_clicks" 
                        stroke="#3B82F6" 
                        strokeWidth={2}
                        name="短链点击"
                      />
                      <Line 
                        type="monotone" 
                        dataKey="ga4_sessions" 
                        stroke="#10B981" 
                        strokeWidth={2}
                        name="GA4会话"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
              
              <Card className="castra-card animate-fade-in animation-delay-200">
                <CardHeader>
                  <CardTitle>回流指标</CardTitle>
                  <CardDescription>
                    关键回流数据概览
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center p-4 bg-blue-50 rounded-lg">
                    <div>
                      <p className="text-sm text-gray-600">点击到会话转化率</p>
                      <p className="text-2xl font-bold text-blue-600">
                        {(clickThroughRate * 100).toFixed(1)}%
                      </p>
                    </div>
                    <ExternalLink className="h-8 w-8 text-blue-600" />
                  </div>
                  
                  <div className="flex justify-between items-center p-4 bg-green-50 rounded-lg">
                    <div>
                      <p className="text-sm text-gray-600">平均会话时长</p>
                      <p className="text-2xl font-bold text-green-600">
                        {analyticsData.onsite.session_duration}s
                      </p>
                    </div>
                    <Activity className="h-8 w-8 text-green-600" />
                  </div>
                  
                  <div className="flex justify-between items-center p-4 bg-purple-50 rounded-lg">
                    <div>
                      <p className="text-sm text-gray-600">跳出率</p>
                      <p className="text-2xl font-bold text-purple-600">
                        {(analyticsData.onsite.bounce_rate * 100).toFixed(1)}%
                      </p>
                    </div>
                    <Target className="h-8 w-8 text-purple-600" />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* 站内分析 */}
          <TabsContent value="onsite" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="castra-card animate-fade-in">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Eye className="h-5 w-5" />
                    页面浏览与转化
                  </CardTitle>
                  <CardDescription>
                    站内用户行为分析
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={analyticsData.onsite.trend_data}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Area 
                        type="monotone" 
                        dataKey="page_views" 
                        stackId="1"
                        stroke="#8B5CF6" 
                        fill="#8B5CF6"
                        fillOpacity={0.6}
                        name="页面浏览"
                      />
                      <Area 
                        type="monotone" 
                        dataKey="conversions" 
                        stackId="2"
                        stroke="#F59E0B" 
                        fill="#F59E0B"
                        fillOpacity={0.8}
                        name="转化次数"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
              
              <Card className="castra-card animate-fade-in animation-delay-200">
                <CardHeader>
                  <CardTitle>转化漏斗</CardTitle>
                  <CardDescription>
                    用户转化路径分析
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="relative">
                      <div className="flex items-center justify-between p-4 bg-blue-100 rounded-lg">
                        <span className="font-medium">短链点击</span>
                        <span className="font-bold">{analyticsData.backflow.bitly_clicks}</span>
                      </div>
                      <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                        <div className="text-xs text-gray-500">100%</div>
                      </div>
                    </div>
                    
                    <div className="relative">
                      <div className="flex items-center justify-between p-4 bg-green-100 rounded-lg">
                        <span className="font-medium">到达会话</span>
                        <span className="font-bold">{analyticsData.backflow.ga4_sessions}</span>
                      </div>
                      <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                        <div className="text-xs text-gray-500">
                          {(clickThroughRate * 100).toFixed(1)}%
                        </div>
                      </div>
                    </div>
                    
                    <div className="relative">
                      <div className="flex items-center justify-between p-4 bg-purple-100 rounded-lg">
                        <span className="font-medium">页面浏览</span>
                        <span className="font-bold">{analyticsData.onsite.page_views}</span>
                      </div>
                      <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                        <div className="text-xs text-gray-500">
                          {((analyticsData.onsite.page_views / analyticsData.backflow.bitly_clicks) * 100).toFixed(1)}%
                        </div>
                      </div>
                    </div>
                    
                    <div className="relative">
                      <div className="flex items-center justify-between p-4 bg-orange-100 rounded-lg">
                        <span className="font-medium">转化完成</span>
                        <span className="font-bold">{analyticsData.onsite.conversions}</span>
                      </div>
                      <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                        <div className="text-xs text-gray-500">
                          {((analyticsData.onsite.conversions / analyticsData.backflow.bitly_clicks) * 100).toFixed(1)}%
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* 平台表现 */}
          <TabsContent value="platforms" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="castra-card animate-fade-in">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-blue-500 rounded flex items-center justify-center text-white text-sm">𝕏</div>
                    Twitter/X
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-gray-600">展示次数</span>
                    <span className="font-semibold">{analyticsData.platforms.twitter.impressions.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">点赞</span>
                    <span className="font-semibold">{analyticsData.platforms.twitter.likes.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">转发</span>
                    <span className="font-semibold">{analyticsData.platforms.twitter.reposts.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">回复</span>
                    <span className="font-semibold">{analyticsData.platforms.twitter.replies.toLocaleString()}</span>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="castra-card animate-fade-in animation-delay-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-red-500 rounded flex items-center justify-center text-white text-sm">📌</div>
                    Pinterest
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-gray-600">展示次数</span>
                    <span className="font-semibold">{analyticsData.platforms.pinterest.impressions.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">保存</span>
                    <span className="font-semibold">{analyticsData.platforms.pinterest.saves.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">外链点击</span>
                    <span className="font-semibold">{analyticsData.platforms.pinterest.outbound_clicks.toLocaleString()}</span>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="castra-card animate-fade-in animation-delay-400">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-orange-500 rounded flex items-center justify-center text-white text-sm">🤖</div>
                    Reddit
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-gray-600">总分数</span>
                    <span className="font-semibold">{analyticsData.platforms.reddit.score.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">点赞</span>
                    <span className="font-semibold">{analyticsData.platforms.reddit.upvotes.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">评论</span>
                    <span className="font-semibold">{analyticsData.platforms.reddit.comments.toLocaleString()}</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* 内容表现 */}
          <TabsContent value="content" className="space-y-6">
            <Card className="castra-card animate-fade-in">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  内容表现排行
                </CardTitle>
                <CardDescription>
                  按转化效果排序的内容表现
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analyticsData.content_performance.map((content, index) => (
                    <div key={content.id} className="p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium text-gray-900 flex-1">{content.title}</h4>
                        <Badge 
                          className={cn(
                            "ml-2",
                            content.platform === 'twitter' && "bg-blue-100 text-blue-700",
                            content.platform === 'pinterest' && "bg-red-100 text-red-700",
                            content.platform === 'reddit' && "bg-orange-100 text-orange-700"
                          )}
                        >
                          {content.platform === 'twitter' && '𝕏 Twitter'}
                          {content.platform === 'pinterest' && '📌 Pinterest'}
                          {content.platform === 'reddit' && '🤖 Reddit'}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="text-gray-600">点击: </span>
                          <span className="font-semibold">{content.bitly_clicks}</span>
                        </div>
                        <div>
                          <span className="text-gray-600">会话: </span>
                          <span className="font-semibold">{content.ga4_sessions}</span>
                        </div>
                        <div>
                          <span className="text-gray-600">转化: </span>
                          <span className="font-semibold">{content.conversions}</span>
                        </div>
                        <div>
                          <span className="text-gray-600">互动率: </span>
                          <span className="font-semibold">{(content.engagement_rate * 100).toFixed(1)}%</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
