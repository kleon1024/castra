'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Plus, ExternalLink, Lightbulb, Link as LinkIcon, FileText, Image as ImageIcon, Loader2, X } from 'lucide-react'
import { formatDate, extractDomain } from '@/lib/utils'
import { Alert } from '@/components/ui/alert'

interface Idea {
  id: string
  title: string
  source_url: string
  meta_json: any
  status: 'new' | 'generated' | 'published'
  created_at: string
  project: {
    id: string
    name: string
  }
}

interface Project {
  id: string
  name: string
}

export default function IdeasPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [ideas, setIdeas] = useState<Idea[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [importing, setImporting] = useState(false)
  const [showImportForm, setShowImportForm] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null)
  const [generatingId, setGeneratingId] = useState<string | null>(null)
  const [configIdea, setConfigIdea] = useState<Idea | null>(null)
  const [genForm, setGenForm] = useState({
    copyVersions: 3,
    tone: '专业',
    extraPrompt: '',
    imageSizes: ['1080x1080', '1200x628', '735x1102'] as string[],
    autoBuild: false,
    platforms: { twitter: true, pinterest: true, reddit: true }
  })
  const [importForm, setImportForm] = useState({ url: '', project_id: '' })
  const [textForm, setTextForm] = useState({ text: '', project_id: '' })
  const [imageForm, setImageForm] = useState({ image_url: '', caption: '', project_id: '' })

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
      return
    }
    if (status === 'authenticated') {
      fetchIdeas()
      fetchProjects()
    }
  }, [status, router])

  const fetchIdeas = async () => {
    try {
      const response = await fetch('/api/ideas')
      if (!response.ok) {
        throw new Error('Failed to fetch ideas')
      }
      const data = await response.json()
      setIdeas(data.ideas || [])
    } catch (error) {
      console.error('Error fetching ideas:', error)
      setError('Failed to load ideas')
    } finally {
      setLoading(false)
    }
  }

  const fetchProjects = async () => {
    try {
      const response = await fetch('/api/projects')
      if (!response.ok) {
        throw new Error('Failed to fetch projects')
      }
      const data = await response.json()
      setProjects(data.projects || [])
    } catch (error) {
      console.error('Error fetching projects:', error)
    }
  }

  const importUrl = async () => {
    if (!importForm.url || !importForm.project_id) return
    setImporting(true)
    try {
      const response = await fetch('/api/ingest/url', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(importForm)
      })
      if (!response.ok) throw new Error('导入失败')
      const data = await response.json()
      setIdeas(prev => [data.idea, ...prev])
      setImportForm({ url: '', project_id: '' })
      setNotice({ type: 'success', message: 'URL 导入成功' })
    } catch (error) {
      setNotice({ type: 'error', message: '导入失败，请检查URL是否有效' })
    } finally { setImporting(false) }
  }

  const importText = async () => {
    if (!textForm.text || !textForm.project_id) return
    setImporting(true)
    try {
      const res = await fetch('/api/ingest/text', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: textForm.text, project_id: textForm.project_id })
      })
      if (!res.ok) throw new Error('导入失败')
      const data = await res.json()
      setIdeas(prev => [data.idea, ...prev])
      setTextForm({ text: '', project_id: '' })
      setNotice({ type: 'success', message: '文本导入成功' })
    } catch { setNotice({ type: 'error', message: '文本导入失败' }) }
    finally { setImporting(false) }
  }

  const importImage = async () => {
    if (!imageForm.image_url || !imageForm.project_id) return
    setImporting(true)
    try {
      const res = await fetch('/api/ingest/image', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(imageForm)
      })
      if (!res.ok) throw new Error('导入失败')
      const data = await res.json()
      setIdeas(prev => [data.idea, ...prev])
      setImageForm({ image_url: '', caption: '', project_id: '' })
      setNotice({ type: 'success', message: '图片导入成功' })
    } catch { setNotice({ type: 'error', message: '图片导入失败' }) }
    finally { setImporting(false) }
  }

  const handleGenerate = async (ideaId: string) => {
    const idea = ideas.find(i => i.id === ideaId) || null
    setConfigIdea(idea)
  }

  const submitGenerate = async () => {
    if (!configIdea) return
    try {
      setGeneratingId(configIdea.id)
      setNotice(null)
      const res = await fetch('/api/factory/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          idea_id: configIdea.id,
          copy_versions: genForm.copyVersions,
          image_sizes: genForm.imageSizes,
          tone: genForm.tone,
          extra_prompt: genForm.extraPrompt
        })
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error || '生成失败')
      }
      const data = await res.json()
      setNotice({ type: 'success', message: '生成成功' })
      setConfigIdea(null)
      if (genForm.autoBuild) {
        try {
          const platforms = Object.entries(genForm.platforms)
            .filter(([_, v]) => v)
            .map(([k]) => k)
          const buildRes = await fetch('/api/adapter/build', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ bundle_id: data.bundle.id, platforms })
          })
          const build = await buildRes.json().catch(() => ({}))
          if (!buildRes.ok) throw new Error(build.error || '生成渠道包失败')
          if (build.skipped?.length) {
            setNotice({ type: 'info', message: `渠道包完成，部分跳过：${build.skipped.map((s: any) => `${s.platform}:${s.reason}`).join('; ')}` })
          }
          router.push('/publish')
          return
        } catch (e) {
          setNotice({ type: 'error', message: e instanceof Error ? e.message : '生成渠道包失败' })
        }
      }
      router.push('/bundles')
    } catch (e) {
      setNotice({ type: 'error', message: e instanceof Error ? e.message : '生成失败' })
    } finally {
      setGeneratingId(null)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">加载想法...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30">
      <div className="relative z-10 container mx-auto px-4 py-8 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 castra-gradient rounded-xl flex items-center justify-center">
                <Lightbulb className="h-5 w-5 text-white" />
              </div>
              <h1 className="text-3xl font-bold castra-gradient-text">创意池 Ideas</h1>
            </div>
            <p className="text-gray-600">导入链接/文本/图片，卡片化管理你的创意来源</p>
          </div>
          <Select value={importForm.project_id} onValueChange={(v) => { setImportForm(prev => ({ ...prev, project_id: v })); setTextForm(prev => ({ ...prev, project_id: v })); setImageForm(prev => ({ ...prev, project_id: v })) }}>
            <SelectTrigger className="w-56 bg-white">
              <SelectValue placeholder="选择默认项目" />
            </SelectTrigger>
            <SelectContent>
              {projects.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
            </SelectContent>
          </Select>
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

        {/* 导入表单：URL / Text / Image 三卡对齐 /dashboard 风格 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* URL */}
          <Card className="castra-card">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
                  <LinkIcon className="w-4 h-4" />
                </div>
                <CardTitle>从链接导入</CardTitle>
              </div>
              <CardDescription>粘贴任意网页或帖子链接</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Input placeholder="https://example.com/article" value={importForm.url} onChange={(e) => setImportForm(prev => ({ ...prev, url: e.target.value }))} />
              <div className="flex gap-2">
                <Select value={importForm.project_id} onValueChange={(v) => setImportForm(prev => ({ ...prev, project_id: v }))}>
                  <SelectTrigger className="bg-white"><SelectValue placeholder="选择项目" /></SelectTrigger>
                  <SelectContent>{projects.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}</SelectContent>
                </Select>
                <Button className="flex-1" onClick={importUrl} disabled={!importForm.url || !importForm.project_id || importing}>
                  {importing ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />导入中</> : '导入'}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Text */}
          <Card className="castra-card">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center">
                  <FileText className="w-4 h-4" />
                </div>
                <CardTitle>从文本导入</CardTitle>
              </div>
              <CardDescription>粘贴文章摘要或灵感片段</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Textarea placeholder="粘贴任意文本..." value={textForm.text} onChange={(e) => setTextForm(prev => ({ ...prev, text: e.target.value }))} className="min-h-[90px]" />
              <div className="flex gap-2">
                <Select value={textForm.project_id} onValueChange={(v) => setTextForm(prev => ({ ...prev, project_id: v }))}>
                  <SelectTrigger className="bg-white"><SelectValue placeholder="选择项目" /></SelectTrigger>
                  <SelectContent>{projects.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}</SelectContent>
                </Select>
                <Button className="flex-1" onClick={importText} disabled={!textForm.text || !textForm.project_id || importing}>
                  {importing ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />导入中</> : '导入'}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Image */}
          <Card className="castra-card">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-green-100 text-green-600 flex items-center justify-center">
                  <ImageIcon className="w-4 h-4" />
                </div>
                <CardTitle>从图片导入</CardTitle>
              </div>
              <CardDescription>粘贴图片地址（稍后支持上传）</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Input placeholder="https://.../image.png" value={imageForm.image_url} onChange={(e) => setImageForm(prev => ({ ...prev, image_url: e.target.value }))} />
              <Input placeholder="可选：说明/标题" value={imageForm.caption} onChange={(e) => setImageForm(prev => ({ ...prev, caption: e.target.value }))} />
              <div className="flex gap-2">
                <Select value={imageForm.project_id} onValueChange={(v) => setImageForm(prev => ({ ...prev, project_id: v }))}>
                  <SelectTrigger className="bg-white"><SelectValue placeholder="选择项目" /></SelectTrigger>
                  <SelectContent>{projects.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}</SelectContent>
                </Select>
                <Button className="flex-1" onClick={importImage} disabled={!imageForm.image_url || !imageForm.project_id || importing}>
                  {importing ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />导入中</> : '导入'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 配置生成面板 */}
        {configIdea && (
          <div className="castra-card mb-8">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-xl font-semibold mb-1">配置生成</h2>
                <p className="text-gray-600 text-sm">{configIdea.title} • {extractDomain(configIdea.source_url)}</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => setConfigIdea(null)}>
                <X className="w-4 h-4 mr-1" /> 关闭
              </Button>
            </div>
            <div className="grid md:grid-cols-3 gap-4 mt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">文案版本数</label>
                <input 
                  type="number" min={1} max={5} 
                  value={genForm.copyVersions}
                  onChange={(e) => setGenForm(prev => ({ ...prev, copyVersions: Number(e.target.value) }))}
                  className="w-full px-3 py-2 border rounded-md"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">语气/风格</label>
                <select 
                  value={genForm.tone}
                  onChange={(e) => setGenForm(prev => ({ ...prev, tone: e.target.value }))}
                  className="w-full px-3 py-2 border rounded-md"
                >
                  <option>专业</option>
                  <option>幽默</option>
                  <option>情感</option>
                  <option>简洁</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">图片尺寸</label>
                <div className="flex flex-wrap gap-2">
                  {['1080x1080','1200x628','735x1102'].map(size => (
                    <label key={size} className="flex items-center gap-1 text-sm">
                      <input 
                        type="checkbox"
                        checked={genForm.imageSizes.includes(size)}
                        onChange={(e) => setGenForm(prev => ({
                          ...prev,
                          imageSizes: e.target.checked 
                            ? Array.from(new Set([...prev.imageSizes, size]))
                            : prev.imageSizes.filter(s => s !== size)
                        }))}
                      />{size}
                    </label>
                  ))}
                </div>
              </div>
            </div>
            <div className="mt-4">
              <label className="text-sm font-medium">附加提示（可选）</label>
              <textarea 
                value={genForm.extraPrompt}
                onChange={(e) => setGenForm(prev => ({ ...prev, extraPrompt: e.target.value }))}
                className="w-full px-3 py-2 border rounded-md min-h-[80px]"
                placeholder="例如：强调转化、添加CTA、避免夸张用语等"
              />
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2 text-sm">
                <input 
                  type="checkbox" 
                  checked={genForm.autoBuild}
                  onChange={(e) => setGenForm(prev => ({ ...prev, autoBuild: e.target.checked }))}
                /> 生成后自动创建渠道包
              </label>
              <div className="flex items-center gap-3 text-sm">
                {['twitter','pinterest','reddit'].map(p => (
                  <label key={p} className="flex items-center gap-1">
                    <input 
                      type="checkbox"
                      checked={(genForm.platforms as any)[p]}
                      onChange={(e) => setGenForm(prev => ({
                        ...prev,
                        platforms: { ...prev.platforms, [p]: e.target.checked }
                      }))}
                    /> {p}
                  </label>
                ))}
              </div>
            </div>
            <div className="mt-4 flex gap-3">
              <Button onClick={submitGenerate} disabled={!!generatingId}>
                {generatingId ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    生成中...
                  </>
                ) : '开始生成'}
              </Button>
              <Button variant="outline" onClick={() => setConfigIdea(null)}>取消</Button>
            </div>
          </div>
        )}

        {/* 想法列表 */}
        {ideas.length === 0 ? (
          <div className="text-center py-12">
            <Lightbulb className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <div className="text-gray-600 mb-4">
              还没有导入任何想法，开始导入第一个内容想法
            </div>
            <div className="flex items-center justify-center gap-3">
              <Button className="castra-button-primary">从链接导入</Button>
              <Button variant="outline">从文本导入</Button>
              <Button variant="outline">从图片导入</Button>
            </div>
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ideas.map((idea) => (
            <div key={idea.id} className="relative castra-card overflow-hidden group">
              {idea.meta_json?.embed_html ? (
                <div className="w-full aspect-video bg-black/5" dangerouslySetInnerHTML={{ __html: idea.meta_json.embed_html }} />
              ) : idea.meta_json?.image ? (
                <img 
                  src={idea.meta_json.image} 
                  alt={idea.title}
                  className="w-full h-48 object-cover"
                />
              ) : null}
              {/* Hover actions */}
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => handleGenerate(idea.id)}>分派/生成</Button>
                  <Button size="sm" variant="outline" onClick={() => router.push('/assignments')}>去分派</Button>
                </div>
              </div>
              <div className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-lg font-semibold line-clamp-2">{idea.title}</h3>
                  <a 
                    href={idea.source_url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
                
                {(idea.meta_json?.summary || idea.meta_json?.description) && (
                  <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                    {idea.meta_json.summary || idea.meta_json.description}
                  </p>
                )}
                <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
                  <span>{extractDomain(idea.source_url)}</span>
                  {idea.meta_json?.provider && <span>• {idea.meta_json.provider}</span>}
                  {idea.meta_json?.author && <span>• {idea.meta_json.author}</span>}
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center text-sm text-gray-500">
                    <span>项目: {idea.project?.name ?? '未关联项目'}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-500">
                    <span>导入时间: {formatDate(idea.created_at)}</span>
                  </div>
                </div>
                
                <div className="mt-4 pt-4 border-t">
                  <Button size="sm" className="w-full" onClick={() => handleGenerate(idea.id)}>
                    配置并生成
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
        )}
      </div>
    </div>
  )
}
