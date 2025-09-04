export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      projects: {
        Row: {
          id: string
          name: string
          persona_json: Json
          project_slug: string
          landing_mode: 'external' | 'linkhub'
          landing_base_url: string | null
          linkhub_slug: string | null
          analytics_mode: 'user_ga4' | 'system_builtin'
          ga4_measurement_id: string | null
          ga4_api_secret: string | null
          bitly_access_token: string | null
          bitly_group_guid: string | null
          bitly_custom_domain: string | null
          org_id: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          persona_json: Json
          project_slug: string
          landing_mode: 'external' | 'linkhub'
          landing_base_url?: string | null
          linkhub_slug?: string | null
          analytics_mode: 'user_ga4' | 'system_builtin'
          ga4_measurement_id?: string | null
          ga4_api_secret?: string | null
          bitly_access_token?: string | null
          bitly_group_guid?: string | null
          bitly_custom_domain?: string | null
          org_id: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          persona_json?: Json
          project_slug?: string
          landing_mode?: 'external' | 'linkhub'
          landing_base_url?: string | null
          linkhub_slug?: string | null
          analytics_mode?: 'user_ga4' | 'system_builtin'
          ga4_measurement_id?: string | null
          ga4_api_secret?: string | null
          bitly_access_token?: string | null
          bitly_group_guid?: string | null
          bitly_custom_domain?: string | null
          org_id?: string
          created_at?: string
          updated_at?: string
        }
      }
      ideas: {
        Row: {
          id: string
          project_id: string
          title: string
          source_url: string | null
          meta_json: Json
          status: 'new' | 'generated' | 'published'
          org_id: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          project_id: string
          title: string
          source_url?: string | null
          meta_json: Json
          status?: 'new' | 'generated' | 'published'
          org_id: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          title?: string
          source_url?: string | null
          meta_json?: Json
          status?: 'new' | 'generated' | 'published'
          org_id?: string
          created_at?: string
          updated_at?: string
        }
      }
      bundles: {
        Row: {
          id: string
          project_id: string
          idea_id: string
          status: 'draft' | 'ready'
          org_id: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          project_id: string
          idea_id: string
          status?: 'draft' | 'ready'
          org_id: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          idea_id?: string
          status?: 'draft' | 'ready'
          org_id?: string
          created_at?: string
          updated_at?: string
        }
      }
      assets: {
        Row: {
          id: string
          bundle_id: string
          kind: 'copy' | 'image'
          variant_no: number
          body: string | null
          file_path: string | null
          meta_json: Json
          org_id: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          bundle_id: string
          kind: 'copy' | 'image'
          variant_no: number
          body?: string | null
          file_path?: string | null
          meta_json: Json
          org_id: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          bundle_id?: string
          kind?: 'copy' | 'image'
          variant_no?: number
          body?: string | null
          file_path?: string | null
          meta_json?: Json
          org_id?: string
          created_at?: string
          updated_at?: string
        }
      }
      packs: {
        Row: {
          id: string
          bundle_id: string
          platform_code: string
          caption: string
          hashtags: string[]
          selected_asset_ids: string[]
          landing_url: string
          utm_json: Json
          short_url: string | null
          post_url: string | null
          status: 'ready' | 'published'
          violations: string[]
          org_id: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          bundle_id: string
          platform_code: string
          caption: string
          hashtags: string[]
          selected_asset_ids: string[]
          landing_url: string
          utm_json: Json
          short_url?: string | null
          post_url?: string | null
          status?: 'ready' | 'published'
          violations?: string[]
          org_id: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          bundle_id?: string
          platform_code?: string
          caption?: string
          hashtags?: string[]
          selected_asset_ids?: string[]
          landing_url?: string
          utm_json?: Json
          short_url?: string | null
          post_url?: string | null
          status?: 'ready' | 'published'
          violations?: string[]
          org_id?: string
          created_at?: string
          updated_at?: string
        }
      }
      metrics_daily: {
        Row: {
          id: string
          pack_id: string
          date: string
          impressions: number | null
          likes: number | null
          comments: number | null
          shares: number | null
          saves: number | null
          follows: number | null
          bitly_clicks: number | null
          ga4_sessions: number | null
          conversions: number | null
          org_id: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          pack_id: string
          date: string
          impressions?: number | null
          likes?: number | null
          comments?: number | null
          shares?: number | null
          saves?: number | null
          follows?: number | null
          bitly_clicks?: number | null
          ga4_sessions?: number | null
          conversions?: number | null
          org_id: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          pack_id?: string
          date?: string
          impressions?: number | null
          likes?: number | null
          comments?: number | null
          shares?: number | null
          saves?: number | null
          follows?: number | null
          bitly_clicks?: number | null
          ga4_sessions?: number | null
          conversions?: number | null
          org_id?: string
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}