-- Create org_members table for multi-user organization support
CREATE TABLE IF NOT EXISTS org_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'admin', 'member')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(org_id, user_id)
);

-- Enable RLS on org_members
ALTER TABLE org_members ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for org_members
CREATE POLICY "Users can view org members they belong to" ON org_members
  FOR SELECT USING (
    user_id = auth.uid()::text OR
    EXISTS (
      SELECT 1 FROM org_members om
      WHERE om.org_id = org_members.org_id
      AND om.user_id = auth.uid()::text
      AND om.role IN ('owner', 'admin')
    )
  );

CREATE POLICY "Owners and admins can insert org members" ON org_members
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM org_members om
      WHERE om.org_id = org_members.org_id
      AND om.user_id = auth.uid()::text
      AND om.role IN ('owner', 'admin')
    )
  );

CREATE POLICY "Owners and admins can update org members" ON org_members
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM org_members om
      WHERE om.org_id = org_members.org_id
      AND om.user_id = auth.uid()::text
      AND om.role IN ('owner', 'admin')
    )
  );

CREATE POLICY "Owners and admins can delete org members" ON org_members
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM org_members om
      WHERE om.org_id = org_members.org_id
      AND om.user_id = auth.uid()::text
      AND om.role IN ('owner', 'admin')
    )
  );

-- Add trigger for updated_at
CREATE TRIGGER update_org_members_updated_at 
  BEFORE UPDATE ON org_members 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Migrate existing organizations to org_members
-- For each organization with owner_user_id, create an owner record in org_members
INSERT INTO org_members (org_id, user_id, role)
SELECT id, owner_user_id, 'owner'
FROM organizations
WHERE owner_user_id IS NOT NULL
ON CONFLICT (org_id, user_id) DO NOTHING;

-- Grant permissions
GRANT ALL ON org_members TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;