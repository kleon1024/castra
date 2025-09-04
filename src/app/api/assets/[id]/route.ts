import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '../../../../lib/auth'
import { createServiceClient } from '../../../../lib/supabase/server'

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Get user session
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const supabase = createServiceClient()
    const assetId = params.id
    const body = await request.json()
    const { body: newBody } = body

    if (!newBody) {
      return NextResponse.json({ error: 'Body is required' }, { status: 400 })
    }

    // 获取用户的组织ID
    const { data: userOrg, error: orgError } = await supabase
      .from('organizations')
      .select('id')
      .eq('owner_user_id', session.user.id)
      .single()

    if (orgError || !userOrg) {
      return NextResponse.json({ error: 'Organization not found' }, { status: 404 })
    }

    // Verify asset ownership through bundle -> project -> org
    const { data: asset, error: assetError } = await supabase
      .from('assets')
      .select(`
        id,
        bundle:bundles(
          id,
          project:projects(
            id,
            org_id
          )
        )
      `)
      .eq('id', assetId)
      .single()

    if (assetError || !asset || asset.bundle.project.org_id !== userOrg.id) {
      return NextResponse.json({ error: 'Asset not found' }, { status: 404 })
    }

    // Update the asset
    const { data: updatedAsset, error: updateError } = await supabase
      .from('assets')
      .update({ 
        body: newBody,
        updated_at: new Date().toISOString()
      })
      .eq('id', assetId)
      .select()
      .single()

    if (updateError) {
      console.error('Error updating asset:', updateError)
      return NextResponse.json({ error: 'Failed to update asset' }, { status: 500 })
    }

    return NextResponse.json(updatedAsset)
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}