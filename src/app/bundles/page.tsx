'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Copy, Image, Edit, Save, X } from 'lucide-react'
import Link from 'next/link'
import { Alert } from '@/components/ui/alert'

interface Asset {
  id: string
  bundle_id: string
  kind: 'copy' | 'image'
  variant_no: number
  body?: string
  file_path?: string
  meta_json: any
  created_at: string
}

interface Bundle {
  id: string
  project_id: string
  idea_id: string
  status: 'draft' | 'ready'
  created_at: string
  idea: {
    id: string
    title: string
    source_url: string
    meta_json: any
  }
  project: {
    id: string
    name: string
  }
  assets: Asset[]
}

interface Project {
  id: string
  name: string
}

export default function BundlesPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [bundles, setBundles] = useState<Bundle[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [selectedProject, setSelectedProject] = useState<string>('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [editingAsset, setEditingAsset] = useState<string | null>(null)
  const [editContent, setEditContent] = useState('')
  const [notice, setNotice] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null)
  const [buildingId, setBuildingId] = useState<string | null>(null)

  useEffect(() => {
    if (status === 'loading') return
    if (!session) {
      router.push('/auth/signin')
      return
    }
    fetchData()
  }, [session, status, router])

  const fetchData = async () => {
    try {
      setLoading(true)
      setError(null)

      // Fetch projects
      const projectsRes = await fetch('/api/projects')
      if (!projectsRes.ok) throw new Error('Failed to fetch projects')
      const projectsData = await projectsRes.json()
      setProjects(projectsData.projects || [])

      // Fetch bundles
      const bundlesRes = await fetch('/api/bundles')
      if (!bundlesRes.ok) throw new Error('Failed to fetch bundles')
      const bundlesData = await bundlesRes.json()
      setBundles(Array.isArray(bundlesData) ? bundlesData : bundlesData.bundles || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const handleEditAsset = (asset: Asset) => {
    setEditingAsset(asset.id)
    setEditContent(asset.body || '')
  }

  const handleSaveAsset = async (assetId: string) => {
    try {
      const response = await fetch(`/api/assets/${assetId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          body: editContent
        })
      })

      if (!response.ok) throw new Error('Failed to update asset')

      // Update local state
      setBundles(prev => prev.map(bundle => ({
        ...bundle,
        assets: bundle.assets.map(asset => 
          asset.id === assetId 
            ? { ...asset, body: editContent }
            : asset
        )
      })))

      setEditingAsset(null)
      setNotice({ type: 'success', message: 'Asset updated successfully' })
    } catch (err) {
      setNotice({ type: 'error', message: 'Failed to update asset' })
    }
  }

  const handleGeneratePacks = async (bundleId: string) => {
    try {
      setBuildingId(bundleId)
      setNotice(null)
      const res = await fetch('/api/adapter/build', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bundle_id: bundleId, platforms: ['twitter','pinterest','reddit'] })
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || '生成渠道包失败')
      const skipped = (data.skipped || []) as Array<{ platform: string; reason: string }>
      if (skipped.length > 0) {
        setNotice({ type: 'info', message: `生成完成，部分跳过：${skipped.map(s => `${s.platform}:${s.reason}`).join('; ')}` })
      } else {
        setNotice({ type: 'success', message: '生成完成，前往发布页查看' })
      }
    } catch (e) {
      setNotice({ type: 'error', message: e instanceof Error ? e.message : '生成渠道包失败' })
    } finally {
      setBuildingId(null)
    }
  }

  const handleCancelEdit = () => {
    setEditingAsset(null)
    setEditContent('')
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    setNotice({ type: 'info', message: 'Copied to clipboard' })
  }

  const filteredBundles = selectedProject === 'all' 
    ? bundles 
    : bundles.filter(bundle => bundle.project_id === selectedProject)

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading bundles...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center text-red-600">
          <p>Error: {error}</p>
          <Button onClick={fetchData} className="mt-4">Retry</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30">
      <div className="container mx-auto p-6 space-y-6">
      {notice && (
        <Alert 
          variant={notice.type === 'error' ? 'error' : notice.type === 'success' ? 'success' : 'info'}
          onClose={() => setNotice(null)}
        >
          {notice.message}
        </Alert>
      )}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Content Bundles</h1>
          <p className="text-muted-foreground">Manage your generated content assets</p>
        </div>
        
        <div className="flex items-center gap-4">
          <select 
            value={selectedProject} 
            onChange={(e) => setSelectedProject(e.target.value)}
            className="px-3 py-2 border rounded-md"
          >
            <option value="all">All Projects</option>
            {projects.map(project => (
              <option key={project.id} value={project.id}>{project.name}</option>
            ))}
          </select>
        </div>
      </div>

      {filteredBundles.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <p className="text-muted-foreground mb-4">No bundles found</p>
            <Button onClick={() => router.push('/ideas')}>Generate Content</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {filteredBundles.map((bundle) => {
            const copyAssets = bundle.assets.filter(asset => asset.kind === 'copy')
            const imageAssets = bundle.assets.filter(asset => asset.kind === 'image')
            
            return (
              <Card key={bundle.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-xl">{bundle.idea.title}</CardTitle>
                      <CardDescription className="mt-2">
                        Project: {bundle.project.name} • 
                        Created: {new Date(bundle.created_at).toLocaleDateString()}
                      </CardDescription>
                      {bundle.idea.source_url && (
                        <a 
                          href={bundle.idea.source_url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-sm text-blue-600 hover:underline mt-1 block"
                        >
                          Source: {bundle.idea.source_url}
                        </a>
                      )}
                    </div>
                    <span className={`px-2 py-1 rounded text-xs ${
                      bundle.status === 'ready' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {bundle.status}
                    </span>
                  </div>
                </CardHeader>
                
                <CardContent>
                  <div className="space-y-6">
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        onClick={() => handleGeneratePacks(bundle.id)}
                        disabled={buildingId === bundle.id}
                      >
                        {buildingId === bundle.id ? '生成渠道包中…' : '生成渠道包 (X/Pinterest/Reddit)'}
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => router.push('/publish')}
                      >
                        前往发布
                      </Button>
                    </div>
                    {/* Copy Assets */}
                    {copyAssets.length > 0 && (
                      <div>
                        <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                          <Copy className="h-5 w-5" />
                          Copy Versions ({copyAssets.length})
                        </h3>
                        <div className="space-y-4">
                          {copyAssets.map((asset) => (
                            <Card key={asset.id}>
                              <CardHeader className="pb-3">
                                <div className="flex justify-between items-center">
                                  <CardTitle className="text-sm">
                                    Version {asset.variant_no}
                                    {asset.meta_json?.style && (
                                      <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                                        {asset.meta_json.style}
                                      </span>
                                    )}
                                  </CardTitle>
                                  <div className="flex gap-2">
                                    {editingAsset === asset.id ? (
                                      <>
                                        <Button 
                                          size="sm" 
                                          onClick={() => handleSaveAsset(asset.id)}
                                        >
                                          <Save className="h-4 w-4" />
                                        </Button>
                                        <Button 
                                          size="sm" 
                                          variant="outline" 
                                          onClick={handleCancelEdit}
                                        >
                                          <X className="h-4 w-4" />
                                        </Button>
                                      </>
                                    ) : (
                                      <>
                                        <Button 
                                          size="sm" 
                                          variant="outline" 
                                          onClick={() => handleEditAsset(asset)}
                                        >
                                          <Edit className="h-4 w-4" />
                                        </Button>
                                        <Button 
                                          size="sm" 
                                          variant="outline" 
                                          onClick={() => copyToClipboard(asset.body || '')}
                                        >
                                          <Copy className="h-4 w-4" />
                                        </Button>
                                      </>
                                    )}
                                  </div>
                                </div>
                              </CardHeader>
                              <CardContent>
                                {editingAsset === asset.id ? (
                                  <Textarea 
                                    value={editContent}
                                    onChange={(e) => setEditContent(e.target.value)}
                                    className="min-h-[100px]"
                                    placeholder="Edit content..."
                                  />
                                ) : (
                                  <div className="whitespace-pre-wrap text-sm">
                                    {asset.body}
                                  </div>
                                )}
                                
                                {asset.meta_json?.hashtags && (
                                  <div className="mt-3 pt-3 border-t">
                                    <div className="text-xs text-muted-foreground mb-1">Hashtags:</div>
                                    <div className="flex flex-wrap gap-1">
                                      {asset.meta_json.hashtags.map((tag: string, index: number) => (
                                        <span key={index} className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded">
                                          {tag}
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {/* Image Assets */}
                    {imageAssets.length > 0 && (
                      <div>
                        <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                          <Image className="h-5 w-5" />
                          Images ({imageAssets.length})
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {imageAssets.map((asset) => (
                            <Card key={asset.id}>
                              <CardHeader className="pb-3">
                                <CardTitle className="text-sm">
                                  Version {asset.variant_no}
                                  {asset.meta_json?.size && (
                                    <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                                      {asset.meta_json.size}
                                    </span>
                                  )}
                                </CardTitle>
                              </CardHeader>
                              <CardContent>
                                {asset.file_path ? (
                                  <div className="space-y-3">
                                    <img 
                                      src={asset.file_path} 
                                      alt={`Generated image ${asset.variant_no}`}
                                      className="w-full h-48 object-cover rounded-md"
                                    />
                                    <Button 
                                      size="sm" 
                                      variant="outline" 
                                      className="w-full"
                                      onClick={() => {
                                        const link = document.createElement('a')
                                        link.href = asset.file_path!
                                        link.download = `image-${asset.variant_no}.png`
                                        link.click()
                                      }}
                                    >
                                      Download
                                    </Button>
                                    {asset.meta_json?.prompt && (
                                      <div className="text-xs text-muted-foreground">
                                        <div className="font-medium">Prompt:</div>
                                        <p className="mt-1">{asset.meta_json.prompt}</p>
                                      </div>
                                    )}
                                  </div>
                                ) : (
                                  <div className="text-center text-muted-foreground py-8">
                                    Image not available
                                  </div>
                                )}
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
      </div>
    </div>
  )
}
