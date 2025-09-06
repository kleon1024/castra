'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ExternalLink, Copy, Image as ImageIcon, Share2 } from 'lucide-react'

interface Asset {
  id: string
  bundle_id: string
  kind: 'copy' | 'image'
  variant_no: number
  body?: string
  file_path?: string
  meta_json?: any
  created_at: string
}

interface Bundle {
  id: string
  project_id: string
  idea_id: string
  status: string
  created_at: string
  idea: {
    id: string
    title: string
    source_url?: string
    meta_json?: any
  }
  project: {
    id: string
    name: string
  }
}

interface Pack {
  id: string
  bundle_id: string
  platform_code: string
  caption: string
  hashtags: string[]
  selected_asset_ids: string[]
  landing_url: string
  utm_json: any
  short_url?: string
  post_url?: string
  status: 'ready' | 'published'
  violations: string[]
  created_at: string
  bundle: Bundle
  assets?: Asset[]
}

interface Project {
  id: string
  name: string
}

const PLATFORM_NAMES = {
  twitter: 'Twitter/X',
  pinterest: 'Pinterest',
  reddit: 'Reddit'
}

const PLATFORM_COLORS = {
  twitter: 'bg-blue-500',
  pinterest: 'bg-red-500',
  reddit: 'bg-orange-500'
}

export default function PacksPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [packs, setPacks] = useState<Pack[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedProject, setSelectedProject] = useState<string>('all')
  const [selectedPlatform, setSelectedPlatform] = useState<string>('all')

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

      // Fetch packs
      const packsResponse = await fetch('/api/packs')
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

  const generatePacks = async (bundleId: string, platforms: string[]) => {
    try {
      const response = await fetch('/api/adapter/build', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          bundle_id: bundleId,
          platforms
        })
      })

      if (!response.ok) {
        throw new Error('Failed to generate packs')
      }

      const result = await response.json()
      console.log('Generated packs:', result)
      
      // Refresh packs list
      fetchData()
    } catch (err) {
      console.error('Error generating packs:', err)
      setError(err instanceof Error ? err.message : 'Failed to generate packs')
    }
  }

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
    } catch (err) {
      console.error('Failed to copy to clipboard:', err)
    }
  }

  const filteredPacks = packs.filter(pack => {
    if (selectedProject !== 'all' && pack.bundle.project.id !== selectedProject) {
      return false
    }
    if (selectedPlatform !== 'all' && pack.platform_code !== selectedPlatform) {
      return false
    }
    return true
  })

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading packs...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h3 className="text-red-800 font-medium">Error</h3>
          <p className="text-red-600 mt-1">{error}</p>
          <Button 
            onClick={fetchData} 
            variant="outline" 
            className="mt-3"
          >
            Try Again
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30">
      <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Channel Packs</h1>
      </div>

      {/* Filters */}
      <div className="flex gap-4 mb-6">
        <select 
          value={selectedProject} 
          onChange={(e) => setSelectedProject(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-md"
        >
          <option value="all">All Projects</option>
          {projects.map(project => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </select>

        <select 
          value={selectedPlatform} 
          onChange={(e) => setSelectedPlatform(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-md"
        >
          <option value="all">All Platforms</option>
          <option value="twitter">Twitter/X</option>
          <option value="pinterest">Pinterest</option>
          <option value="reddit">Reddit</option>
        </select>
      </div>

      {/* Packs Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredPacks.map((pack) => (
          <Card key={pack.id} className="castra-card h-fit">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">
                  {pack.bundle.idea.title}
                </CardTitle>
                <span 
                  className={`px-2 py-1 rounded text-xs text-white ${PLATFORM_COLORS[pack.platform_code as keyof typeof PLATFORM_COLORS]}`}
                >
                  {PLATFORM_NAMES[pack.platform_code as keyof typeof PLATFORM_NAMES]}
                </span>
              </div>
              <p className="text-sm text-gray-600">
                {pack.bundle.project.name}
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Caption */}
              <div>
                <h4 className="font-medium mb-2 flex items-center gap-2">
                  <Copy className="h-4 w-4" />
                  Caption
                </h4>
                <div className="bg-gray-50 p-3 rounded text-sm">
                  {pack.caption}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-2"
                  onClick={() => copyToClipboard(pack.caption)}
                >
                  Copy Caption
                </Button>
              </div>

              {/* Hashtags */}
              {pack.hashtags.length > 0 && (
                <div>
                  <h4 className="font-medium mb-2">Hashtags</h4>
                  <div className="flex flex-wrap gap-1">
                    {pack.hashtags.map((tag, index) => (
                      <span key={index} className="px-2 py-1 bg-gray-200 text-gray-700 rounded text-xs">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Assets */}
              {pack.selected_asset_ids.length > 0 && (
                <div>
                  <h4 className="font-medium mb-2 flex items-center gap-2">
                    <ImageIcon className="h-4 w-4" />
                    Assets ({pack.selected_asset_ids.length})
                  </h4>
                  <div className="text-sm text-gray-600">
                    {pack.selected_asset_ids.length} image(s) selected
                  </div>
                </div>
              )}

              {/* Landing URL */}
              <div>
                <h4 className="font-medium mb-2 flex items-center gap-2">
                  <ExternalLink className="h-4 w-4" />
                  Landing URL
                </h4>
                <div className="bg-gray-50 p-2 rounded text-xs break-all">
                  {pack.landing_url}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-2"
                  onClick={() => copyToClipboard(pack.landing_url)}
                >
                  Copy URL
                </Button>
              </div>

              {/* Status */}
              <div className="flex items-center justify-between pt-2 border-t">
                <span className={`px-2 py-1 rounded text-xs ${
                  pack.status === 'published' 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  {pack.status}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2"
                  onClick={() => router.push(`/share/${pack.id}`)}
                >
                  <Share2 className="h-4 w-4" />
                  Share Page
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredPacks.length === 0 && (
        <div className="text-center py-12">
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No packs found
          </h3>
          <p className="text-gray-600 mb-4">
            Generate some packs from your bundles to get started.
          </p>
        </div>
      )}
      </div>
    </div>
  )
}
