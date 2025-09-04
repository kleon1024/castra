'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Button } from '../../../components/ui/button'
import { Input } from '../../../components/ui/input'
import { Textarea } from '../../../components/ui/textarea'
import { Label } from '../../../components/ui/label'
import { RadioGroup, RadioGroupItem } from '../../../components/ui/radio-group'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card'
import { ArrowLeft } from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import Link from 'next/link'

export default function NewProjectPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [notice, setNotice] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    landingType: 'external',
    externalUrl: '',
    analyticsMode: 'user_ga4',
    ga4MeasurementId: '',
    ga4ApiSecret: '',
    bitlyAccessToken: '',
    bitlyGroupGuid: '',
    customDomain: ''
  })

  // 重定向未认证用户
  if (status === 'unauthenticated') {
    router.push('/auth/signin')
    return null
  }

  if (status === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const payload = {
        name: formData.name,
        description: formData.description,
        landing_config: {
          type: formData.landingType,
          ...(formData.landingType === 'external' && { external_url: formData.externalUrl })
        },
        analytics_config: {
          mode: formData.analyticsMode,
          ...(formData.analyticsMode === 'user_ga4' && { 
            ga4_measurement_id: formData.ga4MeasurementId,
            ga4_api_secret: formData.ga4ApiSecret 
          })
        },
        bitly_config: {
          access_token: formData.bitlyAccessToken,
          group_guid: formData.bitlyGroupGuid,
          custom_domain: formData.customDomain
        }
      }

      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to create project')
      }

      router.push('/projects')
    } catch (error) {
      console.error('Error creating project:', error)
      setNotice({ type: 'error', message: error instanceof Error ? error.message : 'Failed to create project' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/projects">
          <Button variant="outline" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            返回
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">新建项目</h1>
          <p className="text-muted-foreground mt-2">
            配置您的内容生成项目
          </p>
        </div>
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

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>基本信息</CardTitle>
            <CardDescription>设置项目的基本信息</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="name">项目名称 *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="输入项目名称"
                required
              />
            </div>
            <div>
              <Label htmlFor="description">项目描述</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="描述项目用途和目标"
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>落地配置</CardTitle>
            <CardDescription>选择用户点击链接后的跳转方式</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>落地模式 *</Label>
              <RadioGroup
                value={formData.landingType}
                onValueChange={(value: string) => setFormData(prev => ({ ...prev, landingType: value }))}
                className="mt-2"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="external" id="external" />
                  <Label htmlFor="external">外部链接 - 跳转到指定URL</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="linkhub" id="linkhub" />
                  <Label htmlFor="linkhub">LinkHub托管 - 系统生成落地页</Label>
                </div>
              </RadioGroup>
            </div>

            {formData.landingType === 'external' && (
              <div>
                <Label htmlFor="externalUrl">落地URL *</Label>
                <Input
                  id="externalUrl"
                  type="url"
                  value={formData.externalUrl}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(prev => ({ ...prev, externalUrl: e.target.value }))}
                  placeholder="https://example.com"
                  required
                />
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>分析配置</CardTitle>
            <CardDescription>选择数据分析方式</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>分析模式 *</Label>
              <RadioGroup
                value={formData.analyticsMode}
                onValueChange={(value: string) => setFormData(prev => ({ ...prev, analyticsMode: value }))}
                className="mt-2"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="user_ga4" id="user_ga4" />
                  <Label htmlFor="user_ga4">用户GA4 - 使用您的Google Analytics</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="system_builtin" id="system_builtin" />
                  <Label htmlFor="system_builtin">系统内置 - 使用系统分析</Label>
                </div>
              </RadioGroup>
            </div>

            {formData.analyticsMode === 'user_ga4' && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="ga4MeasurementId">GA4 Measurement ID *</Label>
                  <Input
                    id="ga4MeasurementId"
                    value={formData.ga4MeasurementId}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(prev => ({ ...prev, ga4MeasurementId: e.target.value }))}
                    placeholder="G-XXXXXXXXXX"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="ga4ApiSecret">GA4 API Secret (可选)</Label>
                  <Input
                    id="ga4ApiSecret"
                    value={formData.ga4ApiSecret}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(prev => ({ ...prev, ga4ApiSecret: e.target.value }))}
                    placeholder="用于服务器端事件追踪"
                  />
                  <p className="text-sm text-muted-foreground mt-1">
                    提供API Secret可启用服务器端事件追踪，提高数据准确性
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Bitly配置</CardTitle>
            <CardDescription>配置短链生成服务（用于追踪点击数据）</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="bitlyAccessToken">Bitly Access Token *</Label>
              <Input
                id="bitlyAccessToken"
                type="password"
                value={formData.bitlyAccessToken}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(prev => ({ ...prev, bitlyAccessToken: e.target.value }))}
                placeholder="输入您的Bitly访问令牌"
                required
              />
              <p className="text-sm text-muted-foreground mt-1">
                在Bitly开发者控制台获取访问令牌
              </p>
            </div>
            <div>
              <Label htmlFor="bitlyGroupGuid">Bitly Group GUID (可选)</Label>
              <Input
                id="bitlyGroupGuid"
                value={formData.bitlyGroupGuid}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(prev => ({ ...prev, bitlyGroupGuid: e.target.value }))}
                placeholder="指定Bitly组织ID"
              />
            </div>
            <div>
              <Label htmlFor="customDomain">自定义域名 (可选)</Label>
              <Input
                id="customDomain"
                value={formData.customDomain}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(prev => ({ ...prev, customDomain: e.target.value }))}
                placeholder="例如: yourdomain.com"
              />
              <p className="text-sm text-muted-foreground mt-1">
                使用自定义域名生成短链（需在Bitly中预先配置）
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-4 pt-6">
          <Link href="/projects" className="flex-1">
            <Button type="button" variant="outline" className="w-full">
              取消
            </Button>
          </Link>
          <Button type="submit" disabled={loading} className="flex-1">
            {loading ? '创建中...' : '创建项目'}
          </Button>
        </div>
      </form>
    </div>
  )
}
