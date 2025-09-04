'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { 
  Settings as SettingsIcon, 
  Save, 
  TestTube, 
  CheckCircle, 
  AlertCircle, 
  Eye, 
  EyeOff,
  Key,
  BarChart3,
  Link,
  Globe,
  Shield,
  User,
  Bell
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'
import { Alert } from '@/components/ui/alert'

interface Project {
  id: string
  name: string
  persona_json: any
  project_slug: string
  landing_mode: 'external' | 'linkhub'
  landing_base_url?: string
  linkhub_slug?: string
  analytics_mode: 'user_ga4' | 'system_builtin'
  ga4_measurement_id?: string
  ga4_api_secret?: string
  bitly_access_token?: string
  bitly_group_guid?: string
  bitly_custom_domain?: string
  org_id: string
  created_at: string
  updated_at: string
}

interface UserProfile {
  id: string
  email: string
  name?: string
  avatar_url?: string
  notification_preferences: {
    email_reports: boolean
    push_notifications: boolean
    weekly_digest: boolean
  }
}

export default function SettingsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [projects, setProjects] = useState<Project[]>([])
  const [selectedProject, setSelectedProject] = useState<string>('')
  const [currentProject, setCurrentProject] = useState<Project | null>(null)
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)
  const [showSecrets, setShowSecrets] = useState({
    ga4_api_secret: false,
    bitly_access_token: false
  })
  const [testResults, setTestResults] = useState<{
    ga4: 'idle' | 'testing' | 'success' | 'error'
    bitly: 'idle' | 'testing' | 'success' | 'error'
  }>({
    ga4: 'idle',
    bitly: 'idle'
  })
  const [notice, setNotice] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null)

  const supabase = createClient()

  useEffect(() => {
    if (status === 'authenticated') {
      fetchData()
    }
  }, [status])

  useEffect(() => {
    if (selectedProject && projects.length > 0) {
      const project = projects.find(p => p.id === selectedProject)
      setCurrentProject(project || null)
    }
  }, [selectedProject, projects])

  const fetchData = async () => {
    try {
      setLoading(true)
      
      // Fetch projects
      const { data: projectsData, error: projectsError } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false })
      
      if (projectsError) throw projectsError
      
      setProjects(projectsData || [])
      if (projectsData && projectsData.length > 0) {
        setSelectedProject(projectsData[0].id)
      }
      
      // Fetch user profile (mock for now)
      setUserProfile({
        id: session?.user?.email || '',
        email: session?.user?.email || '',
        name: session?.user?.name || '',
        avatar_url: session?.user?.image || '',
        notification_preferences: {
          email_reports: true,
          push_notifications: false,
          weekly_digest: true
        }
      })
      
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleProjectUpdate = async (updates: Partial<Project>) => {
    if (!currentProject) return
    
    try {
      setSaving(true)
      
      const { error } = await supabase
        .from('projects')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', currentProject.id)
      
      if (error) throw error
      
      // Update local state
      const updatedProject = { ...currentProject, ...updates }
      setCurrentProject(updatedProject)
      setProjects(prev => prev.map(p => p.id === currentProject.id ? updatedProject : p))
      
    } catch (error) {
      console.error('Error updating project:', error)
      setNotice({ type: 'error', message: '保存失败，请重试' })
    } finally {
      setSaving(false)
    }
  }

  const testGA4Connection = async () => {
    if (!currentProject?.ga4_measurement_id) return
    
    setTestResults(prev => ({ ...prev, ga4: 'testing' }))
    
    try {
      // Mock test - in real implementation, this would validate the GA4 connection
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Simulate success/failure based on measurement ID format
      const isValid = /^G-[A-Z0-9]{10}$/.test(currentProject.ga4_measurement_id)
      
      setTestResults(prev => ({ 
        ...prev, 
        ga4: isValid ? 'success' : 'error' 
      }))
      
    } catch (error) {
      setTestResults(prev => ({ ...prev, ga4: 'error' }))
    }
  }

  const testBitlyConnection = async () => {
    if (!currentProject?.bitly_access_token) return
    
    setTestResults(prev => ({ ...prev, bitly: 'testing' }))
    
    try {
      // Mock test - in real implementation, this would validate the Bitly token
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      // Simulate success/failure based on token format
      const isValid = currentProject.bitly_access_token.length > 20
      
      setTestResults(prev => ({ 
        ...prev, 
        bitly: isValid ? 'success' : 'error' 
      }))
      
    } catch (error) {
      setTestResults(prev => ({ ...prev, bitly: 'error' }))
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">加载设置...</p>
        </div>
      </div>
    )
  }

  if (status === 'unauthenticated') {
    router.push('/auth/signin')
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-100 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-100 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
        <div className="absolute top-40 left-40 w-80 h-80 bg-pink-100 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
      </div>

      <div className="relative z-10 container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8 animate-fade-in">
          <div className="flex items-center mb-2">
            <SettingsIcon className="w-8 h-8 text-blue-600 mr-3" />
            <h1 className="text-3xl font-bold text-gray-900">设置</h1>
          </div>
          <p className="text-gray-600">管理您的项目配置、集成和偏好设置</p>
        </div>

        {notice && (
          <div className="mb-6">
            <Alert 
              variant={notice.type === 'error' ? 'error' : notice.type === 'success' ? 'success' : 'info'}
              onClose={() => setNotice(null)}
            >
              {notice.message}
            </Alert>
          </div>
        )}

        <Tabs defaultValue="projects" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-[600px]">
            <TabsTrigger value="projects" className="flex items-center gap-2">
              <Globe className="w-4 h-4" />
              项目配置
            </TabsTrigger>
            <TabsTrigger value="integrations" className="flex items-center gap-2">
              <Link className="w-4 h-4" />
              集成设置
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              分析配置
            </TabsTrigger>
            <TabsTrigger value="profile" className="flex items-center gap-2">
              <User className="w-4 h-4" />
              个人资料
            </TabsTrigger>
          </TabsList>

          {/* Project Configuration */}
          <TabsContent value="projects" className="space-y-6 animate-fade-in-up">
            <Card className="castra-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="w-5 h-5 text-blue-600" />
                  项目配置
                </CardTitle>
                <CardDescription>
                  配置项目的基本信息、落地页设置和分析模式
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Project Selector */}
                <div className="space-y-2">
                  <Label htmlFor="project-select">选择项目</Label>
                  <Select value={selectedProject} onValueChange={setSelectedProject}>
                    <SelectTrigger>
                      <SelectValue placeholder="选择要配置的项目" />
                    </SelectTrigger>
                    <SelectContent>
                      {projects.map(project => (
                        <SelectItem key={project.id} value={project.id}>
                          {project.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {currentProject && (
                  <div className="space-y-6 border-t pt-6">
                    {/* Basic Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="project-name">项目名称</Label>
                        <Input
                          id="project-name"
                          value={currentProject.name}
                          onChange={(e) => setCurrentProject(prev => prev ? { ...prev, name: e.target.value } : null)}
                          placeholder="输入项目名称"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="project-slug">项目标识</Label>
                        <Input
                          id="project-slug"
                          value={currentProject.project_slug}
                          onChange={(e) => setCurrentProject(prev => prev ? { ...prev, project_slug: e.target.value } : null)}
                          placeholder="project-slug"
                        />
                      </div>
                    </div>

                    {/* Generation Defaults */}
                    <div className="space-y-4 pt-6 border-t">
                      <h3 className="text-lg font-semibold">生成策略（项目默认）</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="persona-tone">默认语气</Label>
                          <Input
                            id="persona-tone"
                            value={currentProject.persona_json?.tone || ''}
                            onChange={(e) => setCurrentProject(prev => prev ? { ...prev, persona_json: { ...(prev.persona_json || {}), tone: e.target.value } } : null)}
                            placeholder="如：专业、简洁、幽默"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="persona-copy-versions">默认文案版本数</Label>
                          <Input
                            id="persona-copy-versions"
                            type="number"
                            value={currentProject.persona_json?.copy_versions ?? 3}
                            onChange={(e) => setCurrentProject(prev => prev ? { ...prev, persona_json: { ...(prev.persona_json || {}), copy_versions: Number(e.target.value) } } : null)}
                          />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                          <Label htmlFor="persona-extra">附加提示（Prompt附加）</Label>
                          <Textarea
                            id="persona-extra"
                            value={currentProject.persona_json?.extra_prompt || ''}
                            onChange={(e) => setCurrentProject(prev => prev ? { ...prev, persona_json: { ...(prev.persona_json || {}), extra_prompt: e.target.value } } : null)}
                            placeholder="强调转化、添加CTA、品牌禁用词等"
                          />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                          <Label>默认图片尺寸</Label>
                          <div className="flex flex-wrap gap-3">
                            {['1080x1080','1200x628','735x1102'].map(size => (
                              <label key={size} className="flex items-center gap-2 text-sm">
                                <input
                                  type="checkbox"
                                  checked={(currentProject.persona_json?.image_sizes || ['1080x1080']).includes(size)}
                                  onChange={(e) => setCurrentProject(prev => {
                                    if (!prev) return prev
                                    const prevSizes = prev.persona_json?.image_sizes || []
                                    const nextSizes = e.target.checked
                                      ? Array.from(new Set([...prevSizes, size]))
                                      : prevSizes.filter((s: string) => s !== size)
                                    return { ...prev, persona_json: { ...(prev.persona_json || {}), image_sizes: nextSizes } }
                                  })}
                                />
                                {size}
                              </label>
                            ))}
                          </div>
                        </div>
                        <div className="space-y-2 md:col-span-2">
                          <Label>默认发布平台</Label>
                          <div className="flex flex-wrap gap-3">
                            {['twitter','pinterest','reddit'].map(p => (
                              <label key={p} className="flex items-center gap-2 text-sm">
                                <input
                                  type="checkbox"
                                  checked={(currentProject.persona_json?.default_platforms || ['twitter','pinterest','reddit']).includes(p)}
                                  onChange={(e) => setCurrentProject(prev => {
                                    if (!prev) return prev
                                    const prevPlats = prev.persona_json?.default_platforms || []
                                    const nextPlats = e.target.checked
                                      ? Array.from(new Set([...prevPlats, p]))
                                      : prevPlats.filter((x: string) => x !== p)
                                    return { ...prev, persona_json: { ...(prev.persona_json || {}), default_platforms: nextPlats } }
                                  })}
                                />
                                {p}
                              </label>
                            ))}
                          </div>
                        </div>
                      </div>
                      <Button onClick={() => handleProjectUpdate({ persona_json: currentProject.persona_json })} disabled={saving}>
                        {saving ? '保存中...' : '保存生成策略'}
                      </Button>
                    </div>

                    {/* Landing Mode */}
                    <div className="space-y-4">
                      <Label>落地页模式</Label>
                      <RadioGroup
                        value={currentProject.landing_mode}
                        onValueChange={(value: 'external' | 'linkhub') => 
                          setCurrentProject(prev => prev ? { ...prev, landing_mode: value } : null)
                        }
                        className="grid grid-cols-1 md:grid-cols-2 gap-4"
                      >
                        <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50">
                          <RadioGroupItem value="external" id="external" />
                          <div className="flex-1">
                            <Label htmlFor="external" className="font-medium">外部链接</Label>
                            <p className="text-sm text-gray-500">使用您自己的网站或落地页</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50">
                          <RadioGroupItem value="linkhub" id="linkhub" />
                          <div className="flex-1">
                            <Label htmlFor="linkhub" className="font-medium">LinkHub托管</Label>
                            <p className="text-sm text-gray-500">使用系统生成的引导页</p>
                          </div>
                        </div>
                      </RadioGroup>
                    </div>

                    {/* Landing URL Configuration */}
                    {currentProject.landing_mode === 'external' ? (
                      <div className="space-y-2">
                        <Label htmlFor="landing-url">落地页URL</Label>
                        <Input
                          id="landing-url"
                          value={currentProject.landing_base_url || ''}
                          onChange={(e) => setCurrentProject(prev => prev ? { ...prev, landing_base_url: e.target.value } : null)}
                          placeholder="https://your-website.com"
                        />
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <Label htmlFor="linkhub-slug">LinkHub标识</Label>
                        <div className="flex">
                          <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500 text-sm">
                            castra.ai/hub/
                          </span>
                          <Input
                            id="linkhub-slug"
                            value={currentProject.linkhub_slug || ''}
                            onChange={(e) => setCurrentProject(prev => prev ? { ...prev, linkhub_slug: e.target.value } : null)}
                            placeholder="your-project"
                            className="rounded-l-none"
                          />
                        </div>
                      </div>
                    )}

                    {/* Analytics Mode */}
                    <div className="space-y-4">
                      <Label>分析模式</Label>
                      <RadioGroup
                        value={currentProject.analytics_mode}
                        onValueChange={(value: 'user_ga4' | 'system_builtin') => 
                          setCurrentProject(prev => prev ? { ...prev, analytics_mode: value } : null)
                        }
                        className="grid grid-cols-1 md:grid-cols-2 gap-4"
                      >
                        <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50">
                          <RadioGroupItem value="user_ga4" id="user_ga4" />
                          <div className="flex-1">
                            <Label htmlFor="user_ga4" className="font-medium">使用我的GA4</Label>
                            <p className="text-sm text-gray-500">连接您的Google Analytics 4</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50">
                          <RadioGroupItem value="system_builtin" id="system_builtin" />
                          <div className="flex-1">
                            <Label htmlFor="system_builtin" className="font-medium">系统内置分析</Label>
                            <p className="text-sm text-gray-500">使用轻量级事件追踪</p>
                          </div>
                        </div>
                      </RadioGroup>
                    </div>

                    {/* Persona Configuration */}
                    <div className="space-y-2">
                      <Label htmlFor="persona">品牌人设 (JSON)</Label>
                      <Textarea
                        id="persona"
                        value={JSON.stringify(currentProject.persona_json, null, 2)}
                        onChange={(e) => {
                          try {
                            const parsed = JSON.parse(e.target.value)
                            setCurrentProject(prev => prev ? { ...prev, persona_json: parsed } : null)
                          } catch {
                            // Invalid JSON, don't update
                          }
                        }}
                        placeholder='{\n  "tone": "professional",\n  "style": "engaging",\n  "keywords": ["AI", "automation"]\n}'
                        rows={6}
                      />
                    </div>

                    <Button 
                      onClick={() => handleProjectUpdate(currentProject)}
                      disabled={saving}
                      className="castra-button-primary"
                    >
                      {saving ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          保存中...
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4 mr-2" />
                          保存配置
                        </>
                      )}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Integrations */}
          <TabsContent value="integrations" className="space-y-6 animate-fade-in-up animation-delay-200">
            <Card className="castra-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Link className="w-5 h-5 text-blue-600" />
                  Bitly集成
                </CardTitle>
                <CardDescription>
                  配置Bitly短链服务，用于追踪点击数据
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {currentProject && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="bitly-token">Bitly访问令牌</Label>
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <Input
                            id="bitly-token"
                            type={showSecrets.bitly_access_token ? 'text' : 'password'}
                            value={currentProject.bitly_access_token || ''}
                            onChange={(e) => setCurrentProject(prev => prev ? { ...prev, bitly_access_token: e.target.value } : null)}
                            placeholder="输入Bitly访问令牌"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                            onClick={() => setShowSecrets(prev => ({ ...prev, bitly_access_token: !prev.bitly_access_token }))}
                          >
                            {showSecrets.bitly_access_token ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                        <Button
                          onClick={testBitlyConnection}
                          disabled={!currentProject.bitly_access_token || testResults.bitly === 'testing'}
                          variant="outline"
                          size="sm"
                        >
                          {testResults.bitly === 'testing' ? (
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600" />
                          ) : testResults.bitly === 'success' ? (
                            <CheckCircle className="w-4 h-4 text-green-600" />
                          ) : testResults.bitly === 'error' ? (
                            <AlertCircle className="w-4 h-4 text-red-600" />
                          ) : (
                            <TestTube className="w-4 h-4" />
                          )}
                          测试连接
                        </Button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="bitly-group">Bitly组ID (可选)</Label>
                        <Input
                          id="bitly-group"
                          value={currentProject.bitly_group_guid || ''}
                          onChange={(e) => setCurrentProject(prev => prev ? { ...prev, bitly_group_guid: e.target.value } : null)}
                          placeholder="输入组ID"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="bitly-domain">自定义域名 (可选)</Label>
                        <Input
                          id="bitly-domain"
                          value={currentProject.bitly_custom_domain || ''}
                          onChange={(e) => setCurrentProject(prev => prev ? { ...prev, bitly_custom_domain: e.target.value } : null)}
                          placeholder="bit.ly"
                        />
                      </div>
                    </div>

                    <Button 
                      onClick={() => handleProjectUpdate(currentProject)}
                      disabled={saving}
                      className="castra-button-primary"
                    >
                      {saving ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          保存中...
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4 mr-2" />
                          保存Bitly配置
                        </>
                      )}
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Configuration */}
          <TabsContent value="analytics" className="space-y-6 animate-fade-in-up animation-delay-400">
            <Card className="castra-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-blue-600" />
                  Google Analytics 4
                </CardTitle>
                <CardDescription>
                  配置GA4集成，用于详细的网站分析
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {currentProject && currentProject.analytics_mode === 'user_ga4' && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="ga4-measurement-id">GA4 Measurement ID</Label>
                      <div className="flex gap-2">
                        <Input
                          id="ga4-measurement-id"
                          value={currentProject.ga4_measurement_id || ''}
                          onChange={(e) => setCurrentProject(prev => prev ? { ...prev, ga4_measurement_id: e.target.value } : null)}
                          placeholder="G-XXXXXXXXXX"
                          className="flex-1"
                        />
                        <Button
                          onClick={testGA4Connection}
                          disabled={!currentProject.ga4_measurement_id || testResults.ga4 === 'testing'}
                          variant="outline"
                          size="sm"
                        >
                          {testResults.ga4 === 'testing' ? (
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600" />
                          ) : testResults.ga4 === 'success' ? (
                            <CheckCircle className="w-4 h-4 text-green-600" />
                          ) : testResults.ga4 === 'error' ? (
                            <AlertCircle className="w-4 h-4 text-red-600" />
                          ) : (
                            <TestTube className="w-4 h-4" />
                          )}
                          验证ID
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="ga4-api-secret">GA4 API Secret (可选)</Label>
                      <div className="relative">
                        <Input
                          id="ga4-api-secret"
                          type={showSecrets.ga4_api_secret ? 'text' : 'password'}
                          value={currentProject.ga4_api_secret || ''}
                          onChange={(e) => setCurrentProject(prev => prev ? { ...prev, ga4_api_secret: e.target.value } : null)}
                          placeholder="用于服务器端事件追踪"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                          onClick={() => setShowSecrets(prev => ({ ...prev, ga4_api_secret: !prev.ga4_api_secret }))}
                        >
                          {showSecrets.ga4_api_secret ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                      <p className="text-sm text-gray-500">
                        API Secret用于服务器端事件发送，提供更准确的转化追踪
                      </p>
                    </div>

                    <Button 
                      onClick={() => handleProjectUpdate(currentProject)}
                      disabled={saving}
                      className="castra-button-primary"
                    >
                      {saving ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          保存中...
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4 mr-2" />
                          保存GA4配置
                        </>
                      )}
                    </Button>
                  </>
                )}

                {currentProject && currentProject.analytics_mode === 'system_builtin' && (
                  <div className="text-center py-8">
                    <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">系统内置分析</h3>
                    <p className="text-gray-500 mb-4">
                      当前项目使用系统内置的轻量级分析功能。
                      如需更详细的分析数据，请切换到"使用我的GA4"模式。
                    </p>
                    <Button
                      onClick={() => setCurrentProject(prev => prev ? { ...prev, analytics_mode: 'user_ga4' } : null)}
                      variant="outline"
                    >
                      切换到GA4模式
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Profile */}
          <TabsContent value="profile" className="space-y-6 animate-fade-in-up animation-delay-600">
            <Card className="castra-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5 text-blue-600" />
                  个人资料
                </CardTitle>
                <CardDescription>
                  管理您的账户信息和通知偏好
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {userProfile && (
                  <>
                    <div className="flex items-center space-x-4">
                      {userProfile.avatar_url ? (
                        <img
                          src={userProfile.avatar_url}
                          alt="Avatar"
                          className="w-16 h-16 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                          <User className="w-8 h-8 text-white" />
                        </div>
                      )}
                      <div>
                        <h3 className="text-lg font-medium text-gray-900">{userProfile.name || '未设置'}</h3>
                        <p className="text-gray-500">{userProfile.email}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="display-name">显示名称</Label>
                        <Input
                          id="display-name"
                          value={userProfile.name || ''}
                          onChange={(e) => setUserProfile(prev => prev ? { ...prev, name: e.target.value } : null)}
                          placeholder="输入您的显示名称"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">邮箱地址</Label>
                        <Input
                          id="email"
                          value={userProfile.email}
                          disabled
                          className="bg-gray-50"
                        />
                      </div>
                    </div>

                    <div className="space-y-4">
                      <Label className="text-base font-medium">通知偏好</Label>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <h4 className="font-medium">邮件报告</h4>
                            <p className="text-sm text-gray-500">接收项目性能的邮件报告</p>
                          </div>
                          <input
                            type="checkbox"
                            checked={userProfile.notification_preferences.email_reports}
                            onChange={(e) => setUserProfile(prev => prev ? {
                              ...prev,
                              notification_preferences: {
                                ...prev.notification_preferences,
                                email_reports: e.target.checked
                              }
                            } : null)}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                        </div>
                        <div className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <h4 className="font-medium">推送通知</h4>
                            <p className="text-sm text-gray-500">接收重要事件的推送通知</p>
                          </div>
                          <input
                            type="checkbox"
                            checked={userProfile.notification_preferences.push_notifications}
                            onChange={(e) => setUserProfile(prev => prev ? {
                              ...prev,
                              notification_preferences: {
                                ...prev.notification_preferences,
                                push_notifications: e.target.checked
                              }
                            } : null)}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                        </div>
                        <div className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <h4 className="font-medium">周报摘要</h4>
                            <p className="text-sm text-gray-500">每周接收项目表现摘要</p>
                          </div>
                          <input
                            type="checkbox"
                            checked={userProfile.notification_preferences.weekly_digest}
                            onChange={(e) => setUserProfile(prev => prev ? {
                              ...prev,
                              notification_preferences: {
                                ...prev.notification_preferences,
                                weekly_digest: e.target.checked
                              }
                            } : null)}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                        </div>
                      </div>
                    </div>

                    <Button className="castra-button-primary">
                      <Save className="w-4 h-4 mr-2" />
                      保存个人资料
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
