import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '../../../../lib/supabase/server'

// This endpoint should be called by a cron job (e.g., Vercel Cron)
// Authorization can be done via a secret token in headers
export async function POST(request: NextRequest) {
  try {
    // Verify cron authorization
    const authHeader = request.headers.get('authorization')
    const expectedToken = process.env.CRON_SECRET_TOKEN
    
    if (!expectedToken || authHeader !== `Bearer ${expectedToken}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const supabase = createServiceClient()
    const results = {
      bitly_sync: { success: 0, errors: 0 },
      platform_sync: { success: 0, errors: 0 },
      total_processed: 0
    }

    // Get all organizations with API tokens configured
    const { data: orgs, error: orgsError } = await supabase
      .from('organizations')
      .select(`
        id,
        owner_user_id,
        bitly_access_token,
        reddit_client_id,
        twitter_bearer_token
      `)
      .or('bitly_access_token.not.is.null,reddit_client_id.not.is.null,twitter_bearer_token.not.is.null')

    if (orgsError) {
      console.error('Error fetching organizations:', orgsError)
      return NextResponse.json({ error: 'Failed to fetch organizations' }, { status: 500 })
    }

    for (const org of orgs || []) {
      try {
        // Sync Bitly metrics if token is available
        if (org.bitly_access_token) {
          try {
            const bitlyResponse = await fetch(`${process.env.NEXTAUTH_URL}/api/metrics/bitly/sync`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${process.env.INTERNAL_API_SECRET}`,
                'X-User-ID': org.owner_user_id
              },
              body: JSON.stringify({})
            })

            if (bitlyResponse.ok) {
              const bitlyData = await bitlyResponse.json()
              results.bitly_sync.success += bitlyData.processed_count || 0
            } else {
              results.bitly_sync.errors += 1
              console.error(`Bitly sync failed for org ${org.id}:`, bitlyResponse.statusText)
            }
          } catch (bitlyError) {
            results.bitly_sync.errors += 1
            console.error(`Bitly sync error for org ${org.id}:`, bitlyError)
          }
        }

        // Sync platform metrics if tokens are available
        if (org.reddit_client_id || org.twitter_bearer_token) {
          try {
            const platformResponse = await fetch(`${process.env.NEXTAUTH_URL}/api/metrics/platform/sync`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${process.env.INTERNAL_API_SECRET}`,
                'X-User-ID': org.owner_user_id
              },
              body: JSON.stringify({})
            })

            if (platformResponse.ok) {
              const platformData = await platformResponse.json()
              results.platform_sync.success += platformData.processed_count || 0
            } else {
              results.platform_sync.errors += 1
              console.error(`Platform sync failed for org ${org.id}:`, platformResponse.statusText)
            }
          } catch (platformError) {
            results.platform_sync.errors += 1
            console.error(`Platform sync error for org ${org.id}:`, platformError)
          }
        }

        results.total_processed += 1
      } catch (orgError) {
        console.error(`Error processing org ${org.id}:`, orgError)
      }
    }

    // Update materialized views (if using PostgreSQL views)
    try {
      // Refresh metrics aggregation views
      await supabase.rpc('refresh_metrics_views')
    } catch (viewError) {
      console.error('Error refreshing materialized views:', viewError)
      // Don't fail the entire job for view refresh errors
    }

    return NextResponse.json({
      message: 'Metrics sync completed',
      timestamp: new Date().toISOString(),
      results
    })
  } catch (error) {
    console.error('Cron job error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// Also support GET for manual testing
export async function GET(request: NextRequest) {
  const authHeader = request.headers.get('authorization')
  const expectedToken = process.env.CRON_SECRET_TOKEN
  
  if (!expectedToken || authHeader !== `Bearer ${expectedToken}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  return NextResponse.json({
    message: 'Metrics sync cron endpoint is ready',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV
  })
}