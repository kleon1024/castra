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
      organizations: {
        Row: {
          id: string
          name: string
          owner_email: string
          settings: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          owner_email: string
          settings?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          owner_email?: string
          settings?: Json
          created_at?: string
          updated_at?: string
        }
      }
      share_tokens: {
        Row: {
          id: string
          pack_id: string
          token: string
          expires_at: string
          created_by: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          pack_id: string
          token: string
          expires_at: string
          created_by: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          pack_id?: string
          token?: string
          expires_at?: string
          created_by?: string
          created_at?: string
          updated_at?: string
        }
      }
      projects: {
        Row: {
          id: string
          org_id: string
          name: string
          description: string | null
          landing_config: Json
          analytics_config: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          org_id: string
          name: string
          description?: string | null
          landing_config: Json
          analytics_config: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          org_id?: string
          name?: string
          description?: string | null
          landing_config?: Json
          analytics_config?: Json
          created_at?: string
          updated_at?: string
        }
      }
      ideas: {
        Row: {
          id: string
          project_id: string
          url: string
          title: string | null
          description: string | null
          metadata: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          project_id: string
          url: string
          title?: string | null
          description?: string | null
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          url?: string
          title?: string | null
          description?: string | null
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
      }
      bundles: {
        Row: {
          id: string
          idea_id: string
          status: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          idea_id: string
          status?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          idea_id?: string
          status?: string
          created_at?: string
          updated_at?: string
        }
      }
      assets: {
        Row: {
          id: string
          bundle_id: string
          type: string
          content: Json
          metadata: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          bundle_id: string
          type: string
          content: Json
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          bundle_id?: string
          type?: string
          content?: Json
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
      }
      packs: {
        Row: {
          id: string
          bundle_id: string
          platform: string
          content: Json
          short_url: string | null
          utm_params: Json
          status: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          bundle_id: string
          platform: string
          content: Json
          short_url?: string | null
          utm_params?: Json
          status?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          bundle_id?: string
          platform?: string
          content?: Json
          short_url?: string | null
          utm_params?: Json
          status?: string
          created_at?: string
          updated_at?: string
        }
      }
      metrics_daily: {
        Row: {
          id: string
          pack_id: string
          date: string
          clicks: number
          impressions: number | null
          engagements: number | null
          conversions: number | null
          revenue: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          pack_id: string
          date: string
          clicks?: number
          impressions?: number | null
          engagements?: number | null
          conversions?: number | null
          revenue?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          pack_id?: string
          date?: string
          clicks?: number
          impressions?: number | null
          engagements?: number | null
          conversions?: number | null
          revenue?: number | null
          created_at?: string
          updated_at?: string
        }
      }
      platform_constraints: {
        Row: {
          id: string
          platform: string
          constraints: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          platform: string
          constraints: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          platform?: string
          constraints?: Json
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
  next_auth: {
    Tables: {
      accounts: {
        Row: {
          id: string
          userId: string
          type: string
          provider: string
          providerAccountId: string
          refresh_token: string | null
          access_token: string | null
          expires_at: number | null
          token_type: string | null
          scope: string | null
          id_token: string | null
          session_state: string | null
        }
        Insert: {
          id?: string
          userId: string
          type: string
          provider: string
          providerAccountId: string
          refresh_token?: string | null
          access_token?: string | null
          expires_at?: number | null
          token_type?: string | null
          scope?: string | null
          id_token?: string | null
          session_state?: string | null
        }
        Update: {
          id?: string
          userId?: string
          type?: string
          provider?: string
          providerAccountId?: string
          refresh_token?: string | null
          access_token?: string | null
          expires_at?: number | null
          token_type?: string | null
          scope?: string | null
          id_token?: string | null
          session_state?: string | null
        }
      }
      sessions: {
        Row: {
          id: string
          sessionToken: string
          userId: string
          expires: string
        }
        Insert: {
          id?: string
          sessionToken: string
          userId: string
          expires: string
        }
        Update: {
          id?: string
          sessionToken?: string
          userId?: string
          expires?: string
        }
      }
      users: {
        Row: {
          id: string
          name: string | null
          email: string | null
          emailVerified: string | null
          image: string | null
        }
        Insert: {
          id?: string
          name?: string | null
          email?: string | null
          emailVerified?: string | null
          image?: string | null
        }
        Update: {
          id?: string
          name?: string | null
          email?: string | null
          emailVerified?: string | null
          image?: string | null
        }
      }
      verification_tokens: {
        Row: {
          identifier: string
          token: string
          expires: string
        }
        Insert: {
          identifier: string
          token: string
          expires: string
        }
        Update: {
          identifier?: string
          token?: string
          expires?: string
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