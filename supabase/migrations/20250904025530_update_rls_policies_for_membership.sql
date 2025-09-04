-- Update RLS policies to use org_members table for membership-based access control

-- Drop existing policies that use owner_user_id
DROP POLICY IF EXISTS "Users can view own organization" ON organizations;
DROP POLICY IF EXISTS "Users can insert own organization" ON organizations;
DROP POLICY IF EXISTS "Users can update own organization" ON organizations;

DROP POLICY IF EXISTS "Users can view own projects" ON projects;
DROP POLICY IF EXISTS "Users can insert own projects" ON projects;
DROP POLICY IF EXISTS "Users can update own projects" ON projects;
DROP POLICY IF EXISTS "Users can delete own projects" ON projects;

DROP POLICY IF EXISTS "Users can view own ideas" ON ideas;
DROP POLICY IF EXISTS "Users can insert own ideas" ON ideas;
DROP POLICY IF EXISTS "Users can update own ideas" ON ideas;
DROP POLICY IF EXISTS "Users can delete own ideas" ON ideas;

DROP POLICY IF EXISTS "Users can view own bundles" ON bundles;
DROP POLICY IF EXISTS "Users can insert own bundles" ON bundles;
DROP POLICY IF EXISTS "Users can update own bundles" ON bundles;
DROP POLICY IF EXISTS "Users can delete own bundles" ON bundles;

DROP POLICY IF EXISTS "Users can view own assets" ON assets;
DROP POLICY IF EXISTS "Users can insert own assets" ON assets;
DROP POLICY IF EXISTS "Users can update own assets" ON assets;
DROP POLICY IF EXISTS "Users can delete own assets" ON assets;

DROP POLICY IF EXISTS "Users can view own packs" ON packs;
DROP POLICY IF EXISTS "Users can insert own packs" ON packs;
DROP POLICY IF EXISTS "Users can update own packs" ON packs;
DROP POLICY IF EXISTS "Users can delete own packs" ON packs;

DROP POLICY IF EXISTS "Users can view own metrics" ON metrics_daily;
DROP POLICY IF EXISTS "Users can insert own metrics" ON metrics_daily;
DROP POLICY IF EXISTS "Users can update own metrics" ON metrics_daily;
DROP POLICY IF EXISTS "Users can delete own metrics" ON metrics_daily;

DROP POLICY IF EXISTS "Users can view own platform constraints" ON platform_constraints;
DROP POLICY IF EXISTS "Users can insert own platform constraints" ON platform_constraints;
DROP POLICY IF EXISTS "Users can update own platform constraints" ON platform_constraints;
DROP POLICY IF EXISTS "Users can delete own platform constraints" ON platform_constraints;

DROP POLICY IF EXISTS "Users can view own share tokens" ON share_tokens;
DROP POLICY IF EXISTS "Users can insert own share tokens" ON share_tokens;
DROP POLICY IF EXISTS "Users can update own share tokens" ON share_tokens;
DROP POLICY IF EXISTS "Users can delete own share tokens" ON share_tokens;

-- Create new membership-based policies

-- Organizations: users can access organizations they are members of
CREATE POLICY "Users can view organizations they belong to" ON organizations
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM org_members m
      WHERE m.org_id = organizations.id
      AND m.user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can insert organizations" ON organizations
  FOR INSERT WITH CHECK (true); -- Allow creation, membership will be handled in app logic

CREATE POLICY "Owners and admins can update organizations" ON organizations
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM org_members m
      WHERE m.org_id = organizations.id
      AND m.user_id = auth.uid()::text
      AND m.role IN ('owner', 'admin')
    )
  );

-- Projects: users can access projects in organizations they belong to
CREATE POLICY "Users can view projects in their organizations" ON projects
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM org_members m
      WHERE m.org_id = projects.org_id
      AND m.user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can insert projects in their organizations" ON projects
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM org_members m
      WHERE m.org_id = projects.org_id
      AND m.user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can update projects in their organizations" ON projects
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM org_members m
      WHERE m.org_id = projects.org_id
      AND m.user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can delete projects in their organizations" ON projects
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM org_members m
      WHERE m.org_id = projects.org_id
      AND m.user_id = auth.uid()::text
      AND m.role IN ('owner', 'admin')
    )
  );

-- Ideas: users can access ideas in organizations they belong to
CREATE POLICY "Users can view ideas in their organizations" ON ideas
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM org_members m
      JOIN projects p ON p.org_id = m.org_id
      WHERE p.id = ideas.project_id
      AND m.user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can insert ideas in their organizations" ON ideas
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM org_members m
      JOIN projects p ON p.org_id = m.org_id
      WHERE p.id = ideas.project_id
      AND m.user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can update ideas in their organizations" ON ideas
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM org_members m
      JOIN projects p ON p.org_id = m.org_id
      WHERE p.id = ideas.project_id
      AND m.user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can delete ideas in their organizations" ON ideas
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM org_members m
      JOIN projects p ON p.org_id = m.org_id
      WHERE p.id = ideas.project_id
      AND m.user_id = auth.uid()::text
    )
  );

-- Bundles: users can access bundles in organizations they belong to
CREATE POLICY "Users can view bundles in their organizations" ON bundles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM org_members m
      WHERE m.org_id = bundles.org_id
      AND m.user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can insert bundles in their organizations" ON bundles
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM org_members m
      WHERE m.org_id = bundles.org_id
      AND m.user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can update bundles in their organizations" ON bundles
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM org_members m
      WHERE m.org_id = bundles.org_id
      AND m.user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can delete bundles in their organizations" ON bundles
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM org_members m
      WHERE m.org_id = bundles.org_id
      AND m.user_id = auth.uid()::text
    )
  );

-- Assets: users can access assets in organizations they belong to
CREATE POLICY "Users can view assets in their organizations" ON assets
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM org_members m
      WHERE m.org_id = assets.org_id
      AND m.user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can insert assets in their organizations" ON assets
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM org_members m
      WHERE m.org_id = assets.org_id
      AND m.user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can update assets in their organizations" ON assets
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM org_members m
      WHERE m.org_id = assets.org_id
      AND m.user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can delete assets in their organizations" ON assets
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM org_members m
      WHERE m.org_id = assets.org_id
      AND m.user_id = auth.uid()::text
    )
  );

-- Packs: users can access packs in organizations they belong to
CREATE POLICY "Users can view packs in their organizations" ON packs
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM org_members m
      WHERE m.org_id = packs.org_id
      AND m.user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can insert packs in their organizations" ON packs
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM org_members m
      WHERE m.org_id = packs.org_id
      AND m.user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can update packs in their organizations" ON packs
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM org_members m
      WHERE m.org_id = packs.org_id
      AND m.user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can delete packs in their organizations" ON packs
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM org_members m
      WHERE m.org_id = packs.org_id
      AND m.user_id = auth.uid()::text
    )
  );

-- Metrics: users can access metrics in organizations they belong to
CREATE POLICY "Users can view metrics in their organizations" ON metrics_daily
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM org_members m
      WHERE m.org_id = metrics_daily.org_id
      AND m.user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can insert metrics in their organizations" ON metrics_daily
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM org_members m
      WHERE m.org_id = metrics_daily.org_id
      AND m.user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can update metrics in their organizations" ON metrics_daily
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM org_members m
      WHERE m.org_id = metrics_daily.org_id
      AND m.user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can delete metrics in their organizations" ON metrics_daily
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM org_members m
      WHERE m.org_id = metrics_daily.org_id
      AND m.user_id = auth.uid()::text
    )
  );

-- Platform constraints: allow all authenticated users to read, only service role to modify
CREATE POLICY "All users can view platform constraints" ON platform_constraints
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Only service role can modify platform constraints" ON platform_constraints
  FOR ALL USING (auth.role() = 'service_role');

-- Share tokens: users can access share tokens in organizations they belong to
CREATE POLICY "Users can view share tokens in their organizations" ON share_tokens
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM org_members m
      JOIN packs p ON p.org_id = m.org_id
      WHERE p.id = share_tokens.pack_id
      AND m.user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can insert share tokens in their organizations" ON share_tokens
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM org_members m
      JOIN packs p ON p.org_id = m.org_id
      WHERE p.id = share_tokens.pack_id
      AND m.user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can update share tokens in their organizations" ON share_tokens
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM org_members m
      JOIN packs p ON p.org_id = m.org_id
      WHERE p.id = share_tokens.pack_id
      AND m.user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can delete share tokens in their organizations" ON share_tokens
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM org_members m
      JOIN packs p ON p.org_id = m.org_id
      WHERE p.id = share_tokens.pack_id
      AND m.user_id = auth.uid()::text
    )
  );