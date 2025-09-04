'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import Image from 'next/image'
import { Copy, Download, ExternalLink, Check, AlertCircle } from 'lucide-react'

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
  status: string
  violations: string[]
  bundle: {
    id: string
    idea: {
      title: string
    }
    project: {
      name: string
    }
  }
  assets?: Asset[]
}

const platformConfig = {
  twitter: {
    name: 'Twitter/X',
    color: 'bg-black',
    appUrl: 'twitter://post?message=',
    webUrl: 'https://twitter.com/intent/tweet?text='
  },
  pinterest: {
    name: 'Pinterest',
    color: 'bg-red-600',
    appUrl: 'pinterest://pin/create/?url=',
    webUrl: 'https://pinterest.com/pin/create/button/?url='
  },
  reddit: {
    name: 'Reddit',
    color: 'bg-orange-600',
    appUrl: 'reddit://submit?url=',
    webUrl: 'https://reddit.com/submit?url='
  }
}

export default function SharePage() {
  const params = useParams()
  const router = useRouter()
  const { data: session, status } = useSession()
  const [pack, setPack] = useState<Pack | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [copiedItems, setCopiedItems] = useState<Set<string>>(new Set())
  const [postUrl, setPostUrl] = useState('')
  const [isPublishing, setIsPublishing] = useState(false)

  const packId = params.packId as string

  useEffect(() => {
    if (status === 'loading') return
    if (!session) {
      router.push('/auth/signin')
      return
    }
    fetchPack()
  }, [session, status, packId])

  const fetchPack = async () => {
    try {
      const response = await fetch(`/api/packs/${packId}`)
      if (!response.ok) {
        throw new Error('Failed to fetch pack')
      }
      const data = await response.json()
      setPack(data)
    } catch (err) {
      setError('Failed to load pack data')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = async (text: string, itemId: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedItems(prev => new Set(Array.from(prev).concat(itemId)))
      setTimeout(() => {
        setCopiedItems(prev => {
          const newSet = new Set(prev)
          newSet.delete(itemId)
          return newSet
        })
      }, 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const downloadImage = async (imageUrl: string, filename: string) => {
    try {
      const response = await fetch(imageUrl)
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
    } catch (err) {
      console.error('Failed to download image:', err)
    }
  }

  const openPlatformApp = () => {
    if (!pack) return
    
    const config = platformConfig[pack.platform_code as keyof typeof platformConfig]
    if (!config) return

    const fullText = `${pack.caption}\n\n${pack.hashtags.join(' ')}\n\n${pack.short_url}`
    const encodedText = encodeURIComponent(fullText)
    
    // Try to open app first, fallback to web
    const appUrl = config.appUrl + encodedText
    const webUrl = config.webUrl + encodedText
    
    // For mobile, try app URL first
    if (/Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)) {
      window.location.href = appUrl
      // Fallback to web after a short delay
      setTimeout(() => {
        window.open(webUrl, '_blank')
      }, 1000)
    } else {
      window.open(webUrl, '_blank')
    }
  }

  const markAsPublished = async () => {
    if (!pack || !postUrl.trim()) return
    
    setIsPublishing(true)
    try {
      const response = await fetch(`/api/packs/${packId}/publish`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ post_url: postUrl.trim() })
      })
      
      if (!response.ok) {
        throw new Error('Failed to mark as published')
      }
      
      // Refresh pack data
      await fetchPack()
      setPostUrl('')
    } catch (err) {
      console.error('Failed to mark as published:', err)
    } finally {
      setIsPublishing(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading pack...</p>
        </div>
      </div>
    )
  }

  if (error || !pack) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <p className="text-gray-600">{error || 'Pack not found'}</p>
        </div>
      </div>
    )
  }

  const platformInfo = platformConfig[pack.platform_code as keyof typeof platformConfig]
  const selectedAssets = pack.assets?.filter(asset => 
    pack.selected_asset_ids.includes(asset.id)
  ) || []
  const copyAssets = selectedAssets.filter(asset => asset.kind === 'copy')
  const imageAssets = selectedAssets.filter(asset => asset.kind === 'image')

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-md mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => router.back()}
              className="text-gray-600 hover:text-gray-900"
            >
              ← Back
            </button>
            <h1 className="text-lg font-semibold text-gray-900">Share Pack</h1>
            <div></div>
          </div>
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 py-6 space-y-6">
        {/* Pack Info */}
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="flex items-center space-x-3 mb-3">
            <div className={`w-8 h-8 rounded-full ${platformInfo?.color || 'bg-gray-500'} flex items-center justify-center`}>
              <span className="text-white text-sm font-bold">
                {platformInfo?.name.charAt(0) || 'P'}
              </span>
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">{platformInfo?.name || pack.platform_code}</h2>
              <p className="text-sm text-gray-600">{pack.bundle.project.name}</p>
            </div>
          </div>
          <p className="text-sm text-gray-700">{pack.bundle.idea.title}</p>
          
          {pack.violations.length > 0 && (
            <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
              <div className="flex items-start space-x-2">
                <AlertCircle className="h-4 w-4 text-yellow-600 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-yellow-800">Violations</p>
                  <ul className="text-sm text-yellow-700 mt-1">
                    {pack.violations.map((violation, index) => (
                      <li key={index}>• {violation}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Copy Content */}
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-3">Caption & Hashtags</h3>
          
          <div className="space-y-3">
            <div className="p-3 bg-gray-50 rounded-md">
              <p className="text-sm text-gray-800 whitespace-pre-wrap">{pack.caption}</p>
            </div>
            
            {pack.hashtags.length > 0 && (
              <div className="p-3 bg-blue-50 rounded-md">
                <p className="text-sm text-blue-800">{pack.hashtags.join(' ')}</p>
              </div>
            )}
            
            <button
              onClick={() => copyToClipboard(`${pack.caption}\n\n${pack.hashtags.join(' ')}`, 'caption')}
              className="w-full flex items-center justify-center space-x-2 py-2 px-4 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              {copiedItems.has('caption') ? (
                <><Check className="h-4 w-4" /> <span>Copied!</span></>
              ) : (
                <><Copy className="h-4 w-4" /> <span>Copy Caption</span></>
              )}
            </button>
          </div>
        </div>

        {/* Images */}
        {imageAssets.length > 0 && (
          <div className="bg-white rounded-lg p-4 shadow-sm">
            <h3 className="font-semibold text-gray-900 mb-3">Images</h3>
            <div className="space-y-3">
              {imageAssets.map((asset, index) => (
                <div key={asset.id} className="border border-gray-200 rounded-md overflow-hidden">
                  {asset.file_path && (
                    <div className="relative aspect-square">
                      <Image
                        src={asset.file_path}
                        alt={`Image ${index + 1}`}
                        fill
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="p-3">
                    <button
                      onClick={() => asset.file_path && downloadImage(asset.file_path, `image-${index + 1}.jpg`)}
                      className="w-full flex items-center justify-center space-x-2 py-2 px-4 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                    >
                      <Download className="h-4 w-4" />
                      <span>Save Image</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Short Link */}
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-3">Short Link</h3>
          <div className="space-y-3">
            <div className="p-3 bg-gray-50 rounded-md">
              <p className="text-sm text-blue-600 break-all">{pack.short_url}</p>
            </div>
            <button
              onClick={() => copyToClipboard(pack.short_url, 'shorturl')}
              className="w-full flex items-center justify-center space-x-2 py-2 px-4 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
            >
              {copiedItems.has('shorturl') ? (
                <><Check className="h-4 w-4" /> <span>Copied!</span></>
              ) : (
                <><Copy className="h-4 w-4" /> <span>Copy Link</span></>
              )}
            </button>
          </div>
        </div>

        {/* Platform Action */}
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-3">Publish</h3>
          <button
            onClick={openPlatformApp}
            className={`w-full flex items-center justify-center space-x-2 py-3 px-4 ${platformInfo?.color || 'bg-gray-600'} text-white rounded-md hover:opacity-90 transition-opacity`}
          >
            <ExternalLink className="h-4 w-4" />
            <span>Open {platformInfo?.name || pack.platform_code}</span>
          </button>
        </div>

        {/* Mark as Published */}
        {pack.status !== 'published' && (
          <div className="bg-white rounded-lg p-4 shadow-sm">
            <h3 className="font-semibold text-gray-900 mb-3">After Publishing</h3>
            <div className="space-y-3">
              <input
                type="url"
                placeholder="Paste the post URL here..."
                value={postUrl}
                onChange={(e) => setPostUrl(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={markAsPublished}
                disabled={!postUrl.trim() || isPublishing}
                className="w-full flex items-center justify-center space-x-2 py-2 px-4 bg-gray-900 text-white rounded-md hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isPublishing ? (
                  <><div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div> <span>Saving...</span></>
                ) : (
                  <><Check className="h-4 w-4" /> <span>Mark as Published</span></>
                )}
              </button>
            </div>
          </div>
        )}

        {pack.status === 'published' && pack.post_url && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <Check className="h-5 w-5 text-green-600" />
              <span className="font-medium text-green-800">Published</span>
            </div>
            <p className="text-sm text-green-700 mt-1">Post URL: {pack.post_url}</p>
          </div>
        )}
      </div>
    </div>
  )
}