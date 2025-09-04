'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { 
  Share2, 
  ExternalLink, 
  Copy, 
  Check, 
  AlertCircle, 
  Filter,
  Search,
  Calendar,
  BarChart3,
  Eye,
  MousePointer
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface Asset {
  id: string
  kind: 'copy' | 'image'
  variant_no: number
  body?: string
  file_path?: string
  meta_json?: any
}

interface Pack {
  id: string
  platform_code: string
  caption: string
  hashtags: string[]
  selected_asset_ids: string[]
  landing_url: string
  short_url: string
  post_url?: string
  status: 'ready' | 'published'
  violations: string[]
  created_at: string
  bundle: {
    id: string
    idea: {
      id: string
      title: string
    }
    project: {
      id: string
      name: string
    }
  }
  assets?: Asset[]
  metrics?: {
    bitly_clicks: number
    ga4_sessions: number
    impressions?: number
    likes?: number
    comments?: number
    shares?: number
  }
}

interface Project {
  id: string
  name: string
}

const PLATFORM_CONFIG = {
  twitter: {
    name: 'Twitter/X',
    color: 'bg-blue-500',
    textColor: 'text-blue-700',
    bgColor: 'bg-blue-50',
    icon: '𝕏'
  },
  pinterest: {
    name: 'Pinterest',
    color: 'bg-red-500',
    textColor: 'text-red-700',
    bgColor: 'bg-red-50',
    icon: '📌'
  },
  reddit: {
    name: 'Reddit',
    color: 'bg-orange-500',
    textColor: 'text-orange-700',
    bgColor: 'bg-orange-50',
    icon: '🤖'
  }
}

export default function PublishPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [packs, setPacks] = useState<Pack[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  
  // Filters
  const [selectedProject, setSelectedProject] = useState<string>('all')
  const [selectedPlatform, setSelectedPlatform] = useState<string>('all')
  const [selectedStatus, setSelectedStatus] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')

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

      // Fetch packs with metrics
      const packsResponse = await fetch('/api/packs?include_metrics=true')
      if (!packsResponse.ok) {
        throw new Error('Failed to fetch packs')
      }
      const packsData = await packsResponse.json()
      setPacks(packsData)
    } catch (err) {
      console.error('Error fetching data:', err)
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(id)
      setTimeout(() => setCopiedId(null), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const openSharePage = (packId: string) => {
    window.open(`/share/${packId}`, '_blank')
  }

  const markAsPublished = async (packId: string, postUrl: string) => {
    try {
      const response = await fetch(`/api/packs/${packId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          status: 'published',
          post_url: postUrl
        })
      })

      if (!response.ok) {
        throw new Error('Failed to update pack status')
      }

      // Refresh data
      fetchData()
    } catch (err) {
      console.error('Error updating pack:', err)
    }
  }

  // Filter packs
  const filteredPacks = packs.filter(pack => {
    if (selectedProject !== 'all' && pack.bundle.project.id !== selectedProject) return false
    if (selectedPlatform !== 'all' && pack.platform_code !== selectedPlatform) return false
    if (selectedStatus !== 'all' && pack.status !== selectedStatus) return false
    if (searchQuery && !pack.bundle.idea.title.toLowerCase().includes(searchQuery.toLowerCase()) && 
        !pack.caption.toLowerCase().includes(searchQuery.toLowerCase())) return false
    return true
  })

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
            <p className="text-gray-600">加载发布助手...</p>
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
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 castra-gradient rounded-xl flex items-center justify-center">
              <Share2 className="h-5 w-5 text-white" />
            </div>
            <h1 className="text-3xl font-bold castra-gradient-text">发布助手</h1>
          </div>
          <p className="text-gray-600">管理和发布您的内容到各个平台</p>
        </div>

        {/* Filters */}
        <Card className="castra-card mb-8 animate-fade-in animation-delay-200">
          <CardContent className="p-6">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="搜索内容标题或文案..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <Select value={selectedProject} onValueChange={setSelectedProject}>
                  <SelectTrigger className="w-full sm:w-48">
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
                
                <Select value={selectedPlatform} onValueChange={setSelectedPlatform}>
                  <SelectTrigger className="w-full sm:w-32">
                    <SelectValue placeholder="平台" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">所有平台</SelectItem>
                    <SelectItem value="twitter">Twitter/X</SelectItem>
                    <SelectItem value="pinterest">Pinterest</SelectItem>
                    <SelectItem value="reddit">Reddit</SelectItem>
                  </SelectContent>
                </Select>
                
                <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                  <SelectTrigger className="w-full sm:w-32">
                    <SelectValue placeholder="状态" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">所有状态</SelectItem>
                    <SelectItem value="ready">待发布</SelectItem>
                    <SelectItem value="published">已发布</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="castra-card animate-fade-in animation-delay-400">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">总内容包</p>
                  <p className="text-2xl font-bold text-gray-900">{filteredPacks.length}</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Share2 className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="castra-card animate-fade-in animation-delay-600">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">待发布</p>
                  <p className="text-2xl font-bold text-orange-600">
                    {filteredPacks.filter(p => p.status === 'ready').length}
                  </p>
                </div>
                <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                  <Calendar className="h-6 w-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="castra-card animate-fade-in animation-delay-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">已发布</p>
                  <p className="text-2xl font-bold text-green-600">
                    {filteredPacks.filter(p => p.status === 'published').length}
                  </p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                  <Check className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="castra-card animate-fade-in animation-delay-1000">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">总点击</p>
                  <p className="text-2xl font-bold text-purple-600">
                    {filteredPacks.reduce((sum, p) => sum + (p.metrics?.bitly_clicks || 0), 0)}
                  </p>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                  <MousePointer className="h-6 w-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Packs List */}
        <div className="space-y-4">
          {filteredPacks.length === 0 ? (
            <Card className="castra-card animate-fade-in">
              <CardContent className="p-12 text-center">
                <Share2 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">暂无内容包</h3>
                <p className="text-gray-600 mb-4">创建一些内容包来开始发布</p>
                <Link href="/bundles">
                  <Button className="castra-button-primary">
                    前往Bundle管理
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            filteredPacks.map((pack, index) => {
              const platformConfig = PLATFORM_CONFIG[pack.platform_code as keyof typeof PLATFORM_CONFIG]
              const hasViolations = pack.violations && pack.violations.length > 0
              
              return (
                <Card 
                  key={pack.id} 
                  className={cn(
                    "castra-card animate-fade-in",
                    hasViolations && "border-red-200 bg-red-50/50"
                  )}
                  style={{ animationDelay: `${(index % 10) * 100}ms` }}
                >
                  <CardContent className="p-6">
                    <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                      {/* Content Info */}
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <Badge 
                            className={cn(
                              "text-xs font-medium px-2 py-1",
                              platformConfig?.bgColor,
                              platformConfig?.textColor
                            )}
                          >
                            {platformConfig?.icon} {platformConfig?.name}
                          </Badge>
                          <Badge 
                            variant={pack.status === 'published' ? 'default' : 'secondary'}
                            className={pack.status === 'published' ? 'bg-green-100 text-green-700' : ''}
                          >
                            {pack.status === 'published' ? '已发布' : '待发布'}
                          </Badge>
                          {hasViolations && (
                            <Badge variant="destructive" className="text-xs">
                              <AlertCircle className="h-3 w-3 mr-1" />
                              违规
                            </Badge>
                          )}
                        </div>
                        
                        <h3 className="font-semibold text-gray-900 mb-1">
                          {pack.bundle.idea.title}
                        </h3>
                        <p className="text-sm text-gray-600 mb-2">
                          项目: {pack.bundle.project.name}
                        </p>
                        <p className="text-sm text-gray-700 line-clamp-2">
                          {pack.caption}
                        </p>
                        
                        {hasViolations && (
                          <div className="mt-2 p-2 bg-red-100 rounded-lg">
                            <p className="text-xs text-red-700">
                              违规问题: {pack.violations.join(', ')}
                            </p>
                          </div>
                        )}
                      </div>
                      
                      {/* Metrics */}
                      {pack.metrics && (
                        <div className="flex gap-4 text-sm">
                          <div className="text-center">
                            <div className="font-semibold text-gray-900">
                              {pack.metrics.bitly_clicks || 0}
                            </div>
                            <div className="text-gray-500">点击</div>
                          </div>
                          <div className="text-center">
                            <div className="font-semibold text-gray-900">
                              {pack.metrics.ga4_sessions || 0}
                            </div>
                            <div className="text-gray-500">会话</div>
                          </div>
                          {pack.metrics.likes !== undefined && (
                            <div className="text-center">
                              <div className="font-semibold text-gray-900">
                                {pack.metrics.likes}
                              </div>
                              <div className="text-gray-500">点赞</div>
                            </div>
                          )}
                        </div>
                      )}
                      
                      {/* Actions */}
                      <div className="flex flex-col sm:flex-row gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openSharePage(pack.id)}
                          className="flex items-center gap-2"
                        >
                          <ExternalLink className="h-4 w-4" />
                          分享页面
                        </Button>
                        
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => copyToClipboard(pack.short_url, pack.id)}
                          className="flex items-center gap-2"
                        >
                          {copiedId === pack.id ? (
                            <Check className="h-4 w-4 text-green-600" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                          {copiedId === pack.id ? '已复制' : '复制链接'}
                        </Button>
                        
                        {pack.status === 'ready' && !hasViolations && (
                          <Button
                            size="sm"
                            onClick={() => {
                              const postUrl = prompt('请输入发布后的帖子URL:')
                              if (postUrl) {
                                markAsPublished(pack.id, postUrl)
                              }
                            }}
                            className="castra-button-primary"
                          >
                            标记已发布
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
