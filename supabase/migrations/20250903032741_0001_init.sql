-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create organizations table (for multi-tenancy)
CREATE TABLE IF NOT EXISTS organizations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  owner_user_id TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create projects table
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  persona_json JSONB NOT NULL DEFAULT '{}',
  project_slug TEXT NOT NULL,
  landing_mode TEXT NOT NULL CHECK (landing_mode IN ('external', 'linkhub')),
  landing_base_url TEXT,
  linkhub_slug TEXT,
  analytics_mode TEXT NOT NULL CHECK (analytics_mode IN ('user_ga4', 'system_builtin')),
  ga4_measurement_id TEXT,
  ga4_api_secret TEXT,
  bitly_access_token TEXT,
  bitly_group_guid TEXT,
  bitly_custom_domain TEXT,
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(org_id, project_slug)
);

-- Create ideas table
CREATE TABLE IF NOT EXISTS ideas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  source_url TEXT,
  meta_json JSONB NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'generated', 'published')),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create bundles table
CREATE TABLE IF NOT EXISTS bundles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  idea_id UUID NOT NULL REFERENCES ideas(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'ready')),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create assets table
CREATE TABLE IF NOT EXISTS assets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  bundle_id UUID NOT NULL REFERENCES bundles(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('copy', 'image')),
  variant_no INTEGER NOT NULL,
  body TEXT,
  file_path TEXT,
  meta_json JSONB NOT NULL DEFAULT '{}',
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create packs table
CREATE TABLE IF NOT EXISTS packs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  bundle_id UUID NOT NULL REFERENCES bundles(id) ON DELETE CASCADE,
  platform_code TEXT NOT NULL,
  caption TEXT NOT NULL,
  hashtags TEXT[] DEFAULT '{}',
  selected_asset_ids UUID[] DEFAULT '{}',
  landing_url TEXT NOT NULL,
  utm_json JSONB NOT NULL DEFAULT '{}',
  short_url TEXT,
  post_url TEXT,
  status TEXT NOT NULL DEFAULT 'ready' CHECK (status IN ('ready', 'published')),
  violations TEXT[] DEFAULT '{}',
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create metrics_daily table
CREATE TABLE IF NOT EXISTS metrics_daily (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  pack_id UUID NOT NULL REFERENCES packs(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  impressions INTEGER,
  likes INTEGER,
  comments INTEGER,
  shares INTEGER,
  saves INTEGER,
  follows INTEGER,
  bitly_clicks INTEGER,
  ga4_sessions INTEGER,
  conversions INTEGER,
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(pack_id, date)
);

-- Create platform_constraints table for hot-updatable constraints
CREATE TABLE IF NOT EXISTS platform_constraints (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  platform_code TEXT NOT NULL UNIQUE,
  max_caption_length INTEGER,
  max_images INTEGER,
  required_external_link BOOLEAN DEFAULT FALSE,
  image_aspect_ratios TEXT[],
  constraints_json JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create share_tokens table for temporary pack sharing
CREATE TABLE IF NOT EXISTS share_tokens (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  pack_id UUID NOT NULL REFERENCES packs(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default platform constraints
INSERT INTO platform_constraints (platform_code, max_caption_length, max_images, required_external_link, image_aspect_ratios, constraints_json) VALUES
('twitter', 250, 4, FALSE, ARRAY['1:1', '16:9', '4:3'], '{"allow_no_link_version": true}'),
('pinterest', 500, 1, TRUE, ARRAY['2:3', '1:1'], '{"title_max_length": 100}'),
('reddit', 40000, 20, FALSE, ARRAY['1:1', '16:9', '4:3'], '{"subreddit_required": true, "supports_text_and_link": true}')
ON CONFLICT (platform_code) DO NOTHING;

-- Create materialized views for dashboard performance
CREATE MATERIALIZED VIEW IF NOT EXISTS mv_sessions_by_pack AS
SELECT 
  pack_id,
  date,
  COALESCE(ga4_sessions, 0) as ga4_sessions,
  COALESCE(bitly_clicks, 0) as bitly_clicks,
  org_id
FROM metrics_daily;

CREATE MATERIALIZED VIEW IF NOT EXISTS mv_platform_metrics_by_pack AS
SELECT 
  pack_id,
  date,
  COALESCE(impressions, 0) as impressions,
  COALESCE(likes + comments + shares + saves, 0) as engagements,
  org_id
FROM metrics_daily;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_projects_org_id ON projects(org_id);
CREATE INDEX IF NOT EXISTS idx_ideas_project_id ON ideas(project_id);
CREATE INDEX IF NOT EXISTS idx_ideas_org_id ON ideas(org_id);
CREATE INDEX IF NOT EXISTS idx_bundles_project_id ON bundles(project_id);
CREATE INDEX IF NOT EXISTS idx_bundles_idea_id ON bundles(idea_id);
CREATE INDEX IF NOT EXISTS idx_bundles_org_id ON bundles(org_id);
CREATE INDEX IF NOT EXISTS idx_assets_bundle_id ON assets(bundle_id);
CREATE INDEX IF NOT EXISTS idx_assets_org_id ON assets(org_id);
CREATE INDEX IF NOT EXISTS idx_packs_bundle_id ON packs(bundle_id);
CREATE INDEX IF NOT EXISTS idx_packs_org_id ON packs(org_id);
CREATE INDEX IF NOT EXISTS idx_packs_platform_code ON packs(platform_code);
CREATE INDEX IF NOT EXISTS idx_metrics_pack_id ON metrics_daily(pack_id);
CREATE INDEX IF NOT EXISTS idx_metrics_date ON metrics_daily(date);
CREATE INDEX IF NOT EXISTS idx_metrics_org_id ON metrics_daily(org_id);

-- Enable Row Level Security (RLS)
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE ideas ENABLE ROW LEVEL SECURITY;
ALTER TABLE bundles ENABLE ROW LEVEL SECURITY;
ALTER TABLE assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE packs ENABLE ROW LEVEL SECURITY;
ALTER TABLE metrics_daily ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_constraints ENABLE ROW LEVEL SECURITY;
ALTER TABLE share_tokens ENABLE ROW LEVEL SECURITY;

-- Create RLS policies (assuming auth.uid() returns the user's org_id for simplicity)
-- In production, you'd have a users table that maps to organizations

-- Organizations: users can only see their own org
CREATE POLICY "Users can view own organization" ON organizations
  FOR SELECT USING (owner_user_id = auth.uid()::text);

CREATE POLICY "Users can insert own organization" ON organizations
  FOR INSERT WITH CHECK (owner_user_id = auth.uid()::text);

CREATE POLICY "Users can update own organization" ON organizations
  FOR UPDATE USING (owner_user_id = auth.uid()::text);

-- Projects: users can only access projects in their org
CREATE POLICY "Users can view own projects" ON projects
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM organizations o
      WHERE o.id = projects.org_id
      AND o.owner_user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can insert own projects" ON projects
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM organizations o
      WHERE o.id = projects.org_id
      AND o.owner_user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can update own projects" ON projects
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM organizations o
      WHERE o.id = projects.org_id
      AND o.owner_user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can delete own projects" ON projects
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM organizations o
      WHERE o.id = projects.org_id
      AND o.owner_user_id = auth.uid()::text
    )
  );

-- Ideas: users can only access ideas in their org
CREATE POLICY "Users can view own ideas" ON ideas
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM organizations o
      WHERE o.id = ideas.org_id
      AND o.owner_user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can insert own ideas" ON ideas
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM organizations o
      WHERE o.id = ideas.org_id
      AND o.owner_user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can update own ideas" ON ideas
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM organizations o
      WHERE o.id = ideas.org_id
      AND o.owner_user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can delete own ideas" ON ideas
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM organizations o
      WHERE o.id = ideas.org_id
      AND o.owner_user_id = auth.uid()::text
    )
  );

-- Bundles: users can only access bundles in their org
CREATE POLICY "Users can view own bundles" ON bundles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM organizations o
      WHERE o.id = bundles.org_id
      AND o.owner_user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can insert own bundles" ON bundles
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM organizations o
      WHERE o.id = bundles.org_id
      AND o.owner_user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can update own bundles" ON bundles
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM organizations o
      WHERE o.id = bundles.org_id
      AND o.owner_user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can delete own bundles" ON bundles
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM organizations o
      WHERE o.id = bundles.org_id
      AND o.owner_user_id = auth.uid()::text
    )
  );

-- Assets: users can only access assets in their org
CREATE POLICY "Users can view own assets" ON assets
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM organizations o
      WHERE o.id = assets.org_id
      AND o.owner_user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can insert own assets" ON assets
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM organizations o
      WHERE o.id = assets.org_id
      AND o.owner_user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can update own assets" ON assets
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM organizations o
      WHERE o.id = assets.org_id
      AND o.owner_user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can delete own assets" ON assets
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM organizations o
      WHERE o.id = assets.org_id
      AND o.owner_user_id = auth.uid()::text
    )
  );

-- Packs: users can only access packs in their org
CREATE POLICY "Users can view own packs" ON packs
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM organizations o
      WHERE o.id = packs.org_id
      AND o.owner_user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can insert own packs" ON packs
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM organizations o
      WHERE o.id = packs.org_id
      AND o.owner_user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can update own packs" ON packs
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM organizations o
      WHERE o.id = packs.org_id
      AND o.owner_user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can delete own packs" ON packs
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM organizations o
      WHERE o.id = packs.org_id
      AND o.owner_user_id = auth.uid()::text
    )
  );

-- Metrics: users can only access metrics in their org
CREATE POLICY "Users can view own metrics" ON metrics_daily
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM organizations o
      WHERE o.id = metrics_daily.org_id
      AND o.owner_user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can insert own metrics" ON metrics_daily
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM organizations o
      WHERE o.id = metrics_daily.org_id
      AND o.owner_user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can update own metrics" ON metrics_daily
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM organizations o
      WHERE o.id = metrics_daily.org_id
      AND o.owner_user_id = auth.uid()::text
    )
  );

-- Platform constraints: readable by all authenticated users
CREATE POLICY "Authenticated users can view platform constraints" ON platform_constraints
  FOR SELECT USING (auth.role() = 'authenticated');

-- Share tokens: users can only access share tokens in their org
CREATE POLICY "Users can view own share tokens" ON share_tokens
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM packs p
      WHERE p.id = share_tokens.pack_id
      AND p.org_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own share tokens" ON share_tokens
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM packs p
      WHERE p.id = share_tokens.pack_id
      AND p.org_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own share tokens" ON share_tokens
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM packs p
      WHERE p.id = share_tokens.pack_id
      AND p.org_id = auth.uid()
    )
  );

-- Create function to refresh materialized views
CREATE OR REPLACE FUNCTION refresh_dashboard_views()
RETURNS void AS $$
BEGIN
  REFRESH MATERIALIZED VIEW mv_sessions_by_pack;
  REFRESH MATERIALIZED VIEW mv_platform_metrics_by_pack;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_organizations_updated_at BEFORE UPDATE ON organizations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ideas_updated_at BEFORE UPDATE ON ideas FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_bundles_updated_at BEFORE UPDATE ON bundles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_assets_updated_at BEFORE UPDATE ON assets FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_packs_updated_at BEFORE UPDATE ON packs FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_metrics_daily_updated_at BEFORE UPDATE ON metrics_daily FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_platform_constraints_updated_at BEFORE UPDATE ON platform_constraints FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT EXECUTE ON FUNCTION refresh_dashboard_views() TO authenticated;