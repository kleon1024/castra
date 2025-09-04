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
    const { pack_id, event_name, event_data } = await request.json()

    if (!pack_id || !event_name) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // 获取用户的组织ID
    const { data: userOrg, error: orgError } = await supabase
      .from('organizations')
      .select('id, ga4_measurement_id, ga4_api_secret')
      .eq('owner_user_id', session.user.id)
      .single()

    if (orgError || !userOrg) {
      return NextResponse.json({ error: 'Organization not found' }, { status: 404 })
    }

    // Verify pack belongs to user's organization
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
      .eq('id', pack_id)
      .single()

    if (packError || !pack || pack.bundle.project.org_id !== userOrg.id) {
      return NextResponse.json({ error: 'Pack not found or access denied' }, { status: 404 })
    }

    const today = new Date().toISOString().split('T')[0]

    // Handle different event types
    let updateData: any = {}
    
    switch (event_name) {
      case 'page_view':
      case 'session_start':
        // Increment GA4 sessions
        const { data: currentMetric } = await supabase
          .from('metrics_daily')
          .select('ga4_sessions')
          .eq('pack_id', pack_id)
          .eq('date', today)
          .single()

        updateData.ga4_sessions = (currentMetric?.ga4_sessions || 0) + 1
        break

      case 'cta_click':
      case 'conversion':
        // Increment conversions
        const { data: currentConversions } = await supabase
          .from('metrics_daily')
          .select('conversions')
          .eq('pack_id', pack_id)
          .eq('date', today)
          .single()

        updateData.conversions = (currentConversions?.conversions || 0) + 1
        break

      default:
        return NextResponse.json({ error: 'Unsupported event type' }, { status: 400 })
    }

    // Check if metrics already exist for today
    const { data: existingMetric } = await supabase
      .from('metrics_daily')
      .select('id')
      .eq('pack_id', pack_id)
      .eq('date', today)
      .single()

    if (existingMetric) {
      // Update existing metric
      const { error: updateError } = await supabase
        .from('metrics_daily')
        .update({
          ...updateData,
          updated_at: new Date().toISOString()
        })
        .eq('id', existingMetric.id)

      if (updateError) {
        console.error('Error updating metric:', updateError)
        return NextResponse.json({ error: 'Failed to update metrics' }, { status: 500 })
      }
    } else {
      // Create new metric
      const { error: insertError } = await supabase
        .from('metrics_daily')
        .insert({
          pack_id,
          date: today,
          bitly_clicks: 0,
          impressions: 0,
          likes: 0,
          comments: 0,
          shares: 0,
          saves: 0,
          follows: 0,
          ga4_sessions: 0,
          conversions: 0,
          ...updateData
        })

      if (insertError) {
        console.error('Error inserting metric:', insertError)
        return NextResponse.json({ error: 'Failed to create metrics' }, { status: 500 })
      }
    }

    // If GA4 API Secret is available, also send to GA4 Measurement Protocol
    if (userOrg.ga4_measurement_id && userOrg.ga4_api_secret) {
      try {
        const ga4Payload = {
          client_id: `pack_${pack_id}`,
          events: [{
            name: event_name,
            params: {
              pack_id,
              ...event_data
            }
          }]
        }

        await fetch(
          `https://www.google-analytics.com/mp/collect?measurement_id=${userOrg.ga4_measurement_id}&api_secret=${userOrg.ga4_api_secret}`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(ga4Payload)
          }
        )
      } catch (ga4Error) {
        console.error('GA4 Measurement Protocol error:', ga4Error)
        // Don't fail the request if GA4 fails
      }
    }

    return NextResponse.json({
      message: 'Event collected successfully',
      event_name,
      pack_id
    })
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}