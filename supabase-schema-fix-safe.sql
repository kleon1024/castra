-- 添加缺失的 org_members 表
CREATE TABLE IF NOT EXISTS org_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'admin', 'member')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(org_id, user_id)
);

-- 为现有 organizations 创建对应的 org_members 记录
INSERT INTO org_members (org_id, user_id, role)
SELECT id, owner_user_id, 'owner'
FROM organizations
WHERE owner_user_id NOT IN (
  SELECT user_id FROM org_members WHERE org_members.org_id = organizations.id
);

-- 创建 RLS 策略
ALTER TABLE org_members ENABLE ROW LEVEL SECURITY;

-- 删除已存在的策略（如果存在）然后创建新的
DROP POLICY IF EXISTS "Users can view their own memberships" ON org_members;
CREATE POLICY "Users can view their own memberships" 
ON org_members FOR SELECT 
USING (user_id = auth.uid()::text);

-- projects 的 RLS 策略
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view projects in their organizations" ON projects;
CREATE POLICY "Users can view projects in their organizations" 
ON projects FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM org_members 
    WHERE org_members.org_id = projects.org_id 
    AND org_members.user_id = auth.uid()::text
  )
);

-- ideas 的 RLS 策略
ALTER TABLE ideas ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view ideas in their organizations" ON ideas;
CREATE POLICY "Users can view ideas in their organizations" 
ON ideas FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM org_members 
    WHERE org_members.org_id = ideas.org_id 
    AND org_members.user_id = auth.uid()::text
  )
);

-- bundles 的 RLS 策略
ALTER TABLE bundles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view bundles in their organizations" ON bundles;
CREATE POLICY "Users can view bundles in their organizations" 
ON bundles FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM org_members 
    WHERE org_members.org_id = bundles.org_id 
    AND org_members.user_id = auth.uid()::text
  )
);

-- assets 的 RLS 策略
ALTER TABLE assets ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view assets in their organizations" ON assets;
CREATE POLICY "Users can view assets in their organizations" 
ON assets FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM org_members 
    WHERE org_members.org_id = assets.org_id 
    AND org_members.user_id = auth.uid()::text
  )
);

-- packs 的 RLS 策略
ALTER TABLE packs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view packs in their organizations" ON packs;
CREATE POLICY "Users can view packs in their organizations" 
ON packs FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM org_members 
    WHERE org_members.org_id = packs.org_id 
    AND org_members.user_id = auth.uid()::text
  )
);

-- metrics_daily 的 RLS 策略
ALTER TABLE metrics_daily ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view metrics in their organizations" ON metrics_daily;
CREATE POLICY "Users can view metrics in their organizations" 
ON metrics_daily FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM packs p
    JOIN org_members om ON p.org_id = om.org_id
    WHERE p.id = metrics_daily.pack_id 
    AND om.user_id = auth.uid()::text
  )
);