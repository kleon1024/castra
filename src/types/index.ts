export interface Project {
  id: string
  name: string
  persona_json: Record<string, any>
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

export interface Idea {
  id: string
  project_id: string
  title: string
  source_url?: string
  meta_json: Record<string, any>
  status: 'new' | 'generated' | 'published'
  org_id: string
  created_at: string
  updated_at: string
}

export interface Bundle {
  id: string
  project_id: string
  idea_id: string
  status: 'draft' | 'ready'
  org_id: string
  created_at: string
  updated_at: string
  assets?: Asset[]
}

export interface Asset {
  id: string
  bundle_id: string
  kind: 'copy' | 'image'
  variant_no: number
  body?: string
  file_path?: string
  meta_json: Record<string, any>
  org_id: string
  created_at: string
  updated_at: string
}

export interface Pack {
  id: string
  bundle_id: string
  platform_code: string
  caption: string
  hashtags: string[]
  selected_asset_ids: string[]
  landing_url: string
  utm_json: Record<string, any>
  short_url?: string
  post_url?: string
  status: 'ready' | 'published'
  violations: string[]
  org_id: string
  created_at: string
  updated_at: string
  assets?: Asset[]
}

export interface MetricsDaily {
  id: string
  pack_id: string
  date: string
  impressions?: number
  likes?: number
  comments?: number
  shares?: number
  saves?: number
  follows?: number
  bitly_clicks?: number
  ga4_sessions?: number
  conversions?: number
  org_id: string
  created_at: string
  updated_at: string
}

export interface PlatformConstraint {
  id: string
  platform_code: string
  max_caption_length?: number
  max_images?: number
  required_external_link: boolean
  image_aspect_ratios: string[]
  constraints_json: Record<string, any>
  created_at: string
  updated_at: string
}

export interface UTMParams {
  source: string
  medium: string
  campaign: string
  content?: string
  term?: string
}

export interface OpenGraphData {
  title?: string
  description?: string
  image?: string
  url?: string
  site_name?: string
  type?: string
}

export interface GenerationRequest {
  idea_id: string
  project_id: string
  copy_variants: number
  image_variants: number
  image_sizes: string[]
}

export interface AdapterRequest {
  bundle_id: string
  platform_code: string
  landing_url: string
  utm_params: UTMParams
}

export interface SharePageData {
  pack: Pack
  assets: Asset[]
  project: Project
  expires_at: string
}

export interface DashboardMetrics {
  total_packs: number
  total_sessions: number
  total_clicks: number
  conversion_rate: number
  top_performing_packs: Array<{
    pack_id: string
    platform_code: string
    caption: string
    sessions: number
    clicks: number
  }>
  platform_breakdown: Array<{
    platform: string
    sessions: number
    clicks: number
    impressions: number
  }>
  trend_data: Array<{
    date: string
    sessions: number
    clicks: number
  }>
}