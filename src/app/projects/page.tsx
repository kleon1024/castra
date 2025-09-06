'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '../../components/ui/button'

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
  bitly_access_token: string
  bitly_group_guid?: string
  bitly_custom_domain?: string
  org_id: string
  created_at: string
  updated_at: string
}

export default function ProjectsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
      return
    }
    if (status === 'authenticated') {
      fetchProjects()
    }
  }, [status, router])

  const fetchProjects = async () => {
    try {
      const response = await fetch('/api/projects')
      if (!response.ok) {
        throw new Error('Failed to fetch projects')
      }
      const data = await response.json()
      setProjects(data.projects || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">加载项目...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-md p-4">
        <div className="text-red-800">
          <strong>错误:</strong> {error}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30">
      <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">项目管理</h1>
          <p className="text-gray-600">管理您的内容营销项目</p>
        </div>
        <Link href="/projects/new">
          <Button>创建新项目</Button>
        </Link>
      </div>

      {projects.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-500 mb-4">
            <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 13h6m-3-3v6m-9 1V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">暂无项目</h3>
          <p className="text-gray-500 mb-4">创建您的第一个项目来开始内容营销</p>
          <Link href="/projects/new">
            <Button>创建项目</Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <div key={project.id} className="castra-card p-6">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-lg font-semibold text-gray-900">{project.name}</h3>
                <span className="text-xs text-gray-500">
                  {new Date(project.created_at).toLocaleDateString('zh-CN')}
                </span>
              </div>
              

              
              <div className="space-y-2 mb-4">
                <div className="flex items-center text-sm">
                  <span className="text-gray-500 w-16">落地页:</span>
                  <span className="text-gray-900">
                    {project.landing_mode === 'external' ? '外部链接' : 'LinkHub托管'}
                  </span>
                </div>
                <div className="flex items-center text-sm">
                  <span className="text-gray-500 w-16">分析:</span>
                  <span className="text-gray-900">
                    {project.analytics_mode === 'user_ga4' ? '用户GA4' : '系统内置'}
                  </span>
                </div>
                <div className="flex items-center text-sm">
                  <span className="text-gray-500 w-16">标识:</span>
                  <span className="text-gray-900">
                    {project.project_slug}
                  </span>
                </div>
              </div>
              
              <div className="flex space-x-2">
                <Link href={`/projects/${project.id}`} className="flex-1">
                  <Button variant="outline" className="w-full">查看详情</Button>
                </Link>
                <Link href={`/projects/${project.id}/edit`}>
                  <Button variant="outline" size="sm">编辑</Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
      </div>
    </div>
  )
}
