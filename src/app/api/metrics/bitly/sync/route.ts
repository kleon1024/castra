import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '../../../../../lib/auth'
import { createServiceClient } from '../../../../../lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    // Get user session
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const supabase = createServiceClient()
    const { pack_ids } = await request.json()

    // 获取用户的组织ID
    const { data: userOrg, error: orgError } = await supabase
      .from('organizations')
      .select('id, bitly_access_token')
      .eq('owner_user_id', session.user.id)
      .single()

    if (orgError || !userOrg) {
      return NextResponse.json({ error: 'Organization not found' }, { status: 404 })
    }

    if (!userOrg.bitly_access_token) {
      return NextResponse.json({ error: 'Bitly access token not configured' }, { status: 400 })
    }

    // Fetch packs with short URLs
    const packsQuery = supabase
      .from('packs')
      .select(`
        id,
        short_url,
        bundle:bundles(
          project:projects(
            org_id
          )
        )
      `)
      .not('short_url', 'is', null)
      .eq('bundle.project.org_id', userOrg.id)

    if (pack_ids && Array.isArray(pack_ids)) {
      packsQuery.in('id', pack_ids)
    }

    const { data: packs, error: packsError } = await packsQuery

    if (packsError) {
      console.error('Error fetching packs:', packsError)
      return NextResponse.json({ error: 'Failed to fetch packs' }, { status: 500 })
    }

    const results = []
    const today = new Date().toISOString().split('T')[0]

    for (const pack of packs || []) {
      try {
        // Extract Bitly short code from URL
        const shortCode = pack.short_url.split('/').pop()
        if (!shortCode) continue

        // Fetch click metrics from Bitly API
        const bitlyResponse = await fetch(
          `https://api-ssl.bitly.com/v4/bitlinks/${shortCode}/clicks/summary`,
          {
            headers: {
              'Authorization': `Bearer ${userOrg.bitly_access_token}`,
              'Content-Type': 'application/json'
            }
          }
        )

        if (!bitlyResponse.ok) {
          console.error(`Bitly API error for ${shortCode}:`, bitlyResponse.statusText)
          continue
        }

        const clickData = await bitlyResponse.json()
        const totalClicks = clickData.total_clicks || 0

        // Check if metrics already exist for today
        const { data: existingMetric } = await supabase
          .from('metrics_daily')
          .select('id, bitly_clicks')
          .eq('pack_id', pack.id)
          .eq('date', today)
          .single()

        if (existingMetric) {
          // Update existing metric
          const { error: updateError } = await supabase
            .from('metrics_daily')
            .update({
              bitly_clicks: totalClicks,
              updated_at: new Date().toISOString()
            })
            .eq('id', existingMetric.id)

          if (updateError) {
            console.error('Error updating metric:', updateError)
          } else {
            results.push({
              pack_id: pack.id,
              action: 'updated',
              bitly_clicks: totalClicks
            })
          }
        } else {
          // Create new metric
          const { error: insertError } = await supabase
            .from('metrics_daily')
            .insert({
              pack_id: pack.id,
              date: today,
              bitly_clicks: totalClicks,
              impressions: 0,
              likes: 0,
              comments: 0,
              shares: 0,
              saves: 0,
              follows: 0,
              ga4_sessions: 0,
              conversions: 0
            })

          if (insertError) {
            console.error('Error inserting metric:', insertError)
          } else {
            results.push({
              pack_id: pack.id,
              action: 'created',
              bitly_clicks: totalClicks
            })
          }
        }
      } catch (error) {
        console.error(`Error processing pack ${pack.id}:`, error)
      }
    }

    return NextResponse.json({
      message: 'Bitly metrics sync completed',
      results,
      processed_count: results.length
    })
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}