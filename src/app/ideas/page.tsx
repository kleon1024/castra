'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Plus, ExternalLink, Lightbulb, Loader2, X } from 'lucide-react'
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
  const [importForm, setImportForm] = useState({
    url: '',
    project_id: ''
  })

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

  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!importForm.url || !importForm.project_id) return

    setImporting(true)
    try {
      const response = await fetch('/api/ingest/url', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(importForm)
      })

      if (!response.ok) {
        throw new Error('Failed to import idea')
      }

      const data = await response.json()
      setIdeas(prev => [data.idea, ...prev])
      setImportForm({ url: '', project_id: '' })
      setShowImportForm(false)
      setNotice({ type: 'success', message: '导入成功' })
    } catch (error) {
      console.error('Error importing idea:', error)
      setNotice({ type: 'error', message: '导入失败，请检查URL是否有效' })
    } finally {
      setImporting(false)
    }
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
      <div className="relative z-10 container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">内容想法</h1>
            <p className="text-gray-600 mt-2">导入和管理您的内容创意来源</p>
          </div>
          <Button onClick={() => setShowImportForm(true)}>
            <Plus className="w-4 h-4 mr-2" />
            导入新想法
          </Button>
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

        {/* 导入表单：URL / Text / Image 三种类型 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* URL */}
          <div className="castra-card p-6">
            <h3 className="font-semibold mb-3">从链接导入</h3>
            <input 
              type="url"
              value={importForm.url}
              onChange={(e) => setImportForm(prev => ({ ...prev, url: e.target.value }))}
              placeholder="https://example.com/article"
              className="w-full px-3 py-2 border rounded-md mb-2"
            />
            <select 
              value={importForm.project_id}
              onChange={(e) => setImportForm(prev => ({ ...prev, project_id: e.target.value }))}
              className="w-full px-3 py-2 border rounded-md mb-3"
            >
              <option value="">选择项目</option>
              {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <Button className="w-full" disabled={importing || !importForm.url || !importForm.project_id} onClick={(e) => handleImport(e as any)}>
              {importing ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />导入中...</> : '导入URL'}
            </Button>
          </div>
          {/* Text */}
          <div className="castra-card p-6">
            <h3 className="font-semibold mb-3">从文本导入</h3>
            <textarea 
              placeholder="粘贴任意文本..."
              className="w-full px-3 py-2 border rounded-md h-28 mb-2"
              onChange={(e) => setImportForm(prev => ({ ...prev, text: (e.target as any).value })) as any}
            />
            <select 
              defaultValue=""
              onChange={(e) => setImportForm(prev => ({ ...prev, project_id: e.target.value }))}
              className="w-full px-3 py-2 border rounded-md mb-3"
            >
              <option value="">选择项目</option>
              {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <Button 
              className="w-full"
              onClick={async () => {
                if (!importForm.project_id || !('text' in importForm) || !(importForm as any).text) return
                setImporting(true)
                try {
                  const res = await fetch('/api/ingest/text', {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ text: (importForm as any).text, project_id: importForm.project_id })
                  })
                  if (!res.ok) throw new Error('导入失败')
                  const data = await res.json()
                  setIdeas(prev => [data.idea, ...prev])
                  setNotice({ type: 'success', message: '文本导入成功' })
                } catch (e) {
                  setNotice({ type: 'error', message: '文本导入失败' })
                } finally { setImporting(false) }
              }}
            >导入文本</Button>
          </div>
          {/* Image */}
          <div className="castra-card p-6">
            <h3 className="font-semibold mb-3">从图片导入</h3>
            <input 
              type="url"
              placeholder="图片URL（或后续支持上传）"
              className="w-full px-3 py-2 border rounded-md mb-2"
              onChange={(e) => setImportForm(prev => ({ ...prev, image_url: (e.target as any).value }))}
            />
            <input 
              type="text"
              placeholder="可选：说明/标题"
              className="w-full px-3 py-2 border rounded-md mb-2"
              onChange={(e) => setImportForm(prev => ({ ...prev, caption: (e.target as any).value }))}
            />
            <select 
              defaultValue=""
              onChange={(e) => setImportForm(prev => ({ ...prev, project_id: e.target.value }))}
              className="w-full px-3 py-2 border rounded-md mb-3"
            >
              <option value="">选择项目</option>
              {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <Button 
              className="w-full"
              onClick={async () => {
                const f = importForm as any
                if (!f.project_id || !f.image_url) return
                setImporting(true)
                try {
                  const res = await fetch('/api/ingest/image', {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ image_url: f.image_url, caption: f.caption || null, project_id: f.project_id })
                  })
                  if (!res.ok) throw new Error('导入失败')
                  const data = await res.json()
                  setIdeas(prev => [data.idea, ...prev])
                  setNotice({ type: 'success', message: '图片导入成功' })
                } catch (e) {
                  setNotice({ type: 'error', message: '图片导入失败' })
                } finally { setImporting(false) }
              }}
            >导入图片</Button>
          </div>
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
            <Button onClick={() => setShowImportForm(true)}>
              <Plus className="w-4 h-4 mr-2" />
              导入想法
            </Button>
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ideas.map((idea) => (
            <div key={idea.id} className="castra-card overflow-hidden">
              {idea.meta_json?.image && (
                <img 
                  src={idea.meta_json.image} 
                  alt={idea.title}
                  className="w-full h-48 object-cover"
                />
              )}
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
