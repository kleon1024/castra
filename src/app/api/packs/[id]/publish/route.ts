import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '../../../../../lib/auth'
import { createServiceClient } from '../../../../../lib/supabase/server'

export async function POST(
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
    const packId = params.id
    const { post_url } = await request.json()

    if (!post_url || typeof post_url !== 'string') {
      return NextResponse.json({ error: 'Post URL is required' }, { status: 400 })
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

    // First verify the pack belongs to the user's organization
    const { data: pack, error: packError } = await supabase
      .from('packs')
      .select(`
        id,
        bundle:bundles(
          project:projects(
            org_id
          )
        )
      `)
      .eq('id', packId)
      .single()

    if (packError || !pack) {
      return NextResponse.json({ error: 'Pack not found' }, { status: 404 })
    }

    // Verify pack belongs to user's organization
    if (pack.bundle?.project?.org_id !== userOrg.id) {
      return NextResponse.json({ error: 'Pack not found' }, { status: 404 })
    }

    // Update pack status and post_url
    const { data: updatedPack, error: updateError } = await supabase
      .from('packs')
      .update({
        post_url: post_url.trim(),
        status: 'published',
        updated_at: new Date().toISOString()
      })
      .eq('id', packId)
      .select()
      .single()

    if (updateError) {
      console.error('Error updating pack:', updateError)
      return NextResponse.json({ error: 'Failed to update pack' }, { status: 500 })
    }

    return NextResponse.json(updatedPack)
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}