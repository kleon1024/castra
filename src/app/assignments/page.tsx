'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Alert } from '@/components/ui/alert'
import { formatDate } from '@/lib/utils'

interface Project { id: string; name: string }
interface Idea {
  id: string
  title: string
  source_url: string | null
  meta_json: any
  created_at: string
  project: { id: string; name: string }
}

export default function AssignmentsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [projects, setProjects] = useState<Project[]>([])
  const [selectedProject, setSelectedProject] = useState<string>('')
  const [ideas, setIdeas] = useState<Idea[]>([])
  const [selected, setSelected] = useState<Record<string, boolean>>({})
  const [loading, setLoading] = useState(true)
  const [notice, setNotice] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null)
  const [generating, setGenerating] = useState(false)

  useEffect(() => {
    if (status === 'unauthenticated') { router.push('/auth/signin'); return }
    if (status === 'authenticated') { fetchProjects() }
  }, [status])

  useEffect(() => { if (selectedProject) fetchIdeas(selectedProject) }, [selectedProject])

  const fetchProjects = async () => {
    try {
      const res = await fetch('/api/projects')
      const data = await res.json()
      const list = data.projects || []
      setProjects(list)
      if (list.length) setSelectedProject(list[0].id)
    } catch {}
  }

  const fetchIdeas = async (projectId: string) => {
    try {
      setLoading(true)
      const res = await fetch('/api/ideas')
      const data = await res.json()
      const list: Idea[] = (data.ideas || []).filter((i: Idea) => i.project?.id === projectId)
      setIdeas(list)
      setSelected({})
    } catch (e) {
      setNotice({ type: 'error', message: '加载失败' })
    } finally { setLoading(false) }
  }

  const toggle = (id: string, on?: boolean) => setSelected(prev => ({ ...prev, [id]: on ?? !prev[id] }))

  const batchGenerate = async () => {
    const ids = Object.entries(selected).filter(([, v]) => v).map(([id]) => id)
    if (!ids.length) return
    setGenerating(true)
    setNotice(null)
    try {
      for (const id of ids) {
        const res = await fetch('/api/factory/generate', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idea_id: id })
        })
        if (!res.ok) throw new Error('生成失败')
      }
      setNotice({ type: 'success', message: '生成完成，前往 Bundles 查看' })
      router.push('/bundles')
    } catch (e) {
      setNotice({ type: 'error', message: '部分或全部生成失败' })
    } finally { setGenerating(false) }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">加载分派的想法...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30">
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Assignments</h1>
            <p className="text-gray-600">分派到项目的创意，批量生成 Bundle</p>
          </div>
          <div className="flex items-center gap-3">
            <select 
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
              className="px-3 py-2 border rounded-md bg-white"
            >
              {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <Button onClick={batchGenerate} disabled={generating}>
              {generating ? '生成中...' : '批量生成 Bundle'}
            </Button>
          </div>
        </div>

        {notice && (
          <Alert variant={notice.type === 'error' ? 'error' : notice.type === 'success' ? 'success' : 'info'} onClose={() => setNotice(null)}>
            {notice.message}
          </Alert>
        )}

        {ideas.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-600">该项目还没有分派的创意</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {ideas.map(idea => (
              <div key={idea.id} className="castra-card overflow-hidden">
                {idea.meta_json?.image && (
                  <img src={idea.meta_json.image} alt={idea.title} className="w-full h-40 object-cover" />
                )}
                <div className="p-6">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold line-clamp-2">{idea.title}</h3>
                    <input type="checkbox" checked={!!selected[idea.id]} onChange={(e) => toggle(idea.id, e.target.checked)} />
                  </div>
                  {idea.meta_json?.description && (
                    <p className="text-sm text-gray-600 line-clamp-3 mb-2">{idea.meta_json.description}</p>
                  )}
                  <div className="text-xs text-gray-500">{idea.project?.name} • {formatDate(idea.created_at)}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

