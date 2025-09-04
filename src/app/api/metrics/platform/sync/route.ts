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
    const { pack_ids, platform } = await request.json()

    // 获取用户的组织ID
    const { data: userOrg, error: orgError } = await supabase
      .from('organizations')
      .select('id, reddit_client_id, reddit_client_secret, twitter_bearer_token')
      .eq('owner_user_id', session.user.id)
      .single()

    if (orgError || !userOrg) {
      return NextResponse.json({ error: 'Organization not found' }, { status: 404 })
    }

    // Fetch published packs with post URLs
    const packsQuery = supabase
      .from('packs')
      .select(`
        id,
        platform_code,
        post_url,
        bundle:bundles(
          project:projects(
            org_id
          )
        )
      `)
      .eq('status', 'published')
      .not('post_url', 'is', null)
      .eq('bundle.project.org_id', userOrg.id)

    if (pack_ids && Array.isArray(pack_ids)) {
      packsQuery.in('id', pack_ids)
    }

    if (platform) {
      packsQuery.eq('platform_code', platform)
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
        let metrics = {
          impressions: 0,
          likes: 0,
          comments: 0,
          shares: 0,
          saves: 0,
          follows: 0
        }

        // Platform-specific metric collection
        switch (pack.platform_code) {
          case 'reddit':
            metrics = await fetchRedditMetrics(pack.post_url, userOrg)
            break
          case 'twitter':
            if (userOrg.twitter_bearer_token) {
              metrics = await fetchTwitterMetrics(pack.post_url, userOrg.twitter_bearer_token)
            }
            break
          case 'pinterest':
            // Pinterest API requires approval - skip for now
            console.log('Pinterest metrics not available - API approval required')
            continue
          default:
            console.log(`Unsupported platform: ${pack.platform_code}`)
            continue
        }

        // Check if metrics already exist for today
        const { data: existingMetric } = await supabase
          .from('metrics_daily')
          .select('id')
          .eq('pack_id', pack.id)
          .eq('date', today)
          .single()

        if (existingMetric) {
          // Update existing metric
          const { error: updateError } = await supabase
            .from('metrics_daily')
            .update({
              ...metrics,
              updated_at: new Date().toISOString()
            })
            .eq('id', existingMetric.id)

          if (updateError) {
            console.error('Error updating metric:', updateError)
          } else {
            results.push({
              pack_id: pack.id,
              platform: pack.platform_code,
              action: 'updated',
              metrics
            })
          }
        } else {
          // Create new metric
          const { error: insertError } = await supabase
            .from('metrics_daily')
            .insert({
              pack_id: pack.id,
              date: today,
              bitly_clicks: 0,
              ga4_sessions: 0,
              conversions: 0,
              ...metrics
            })

          if (insertError) {
            console.error('Error inserting metric:', insertError)
          } else {
            results.push({
              pack_id: pack.id,
              platform: pack.platform_code,
              action: 'created',
              metrics
            })
          }
        }
      } catch (error) {
        console.error(`Error processing pack ${pack.id}:`, error)
      }
    }

    return NextResponse.json({
      message: 'Platform metrics sync completed',
      results,
      processed_count: results.length
    })
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// Reddit metrics fetcher
async function fetchRedditMetrics(postUrl: string, org: any) {
  try {
    // Extract post ID from Reddit URL
    const urlMatch = postUrl.match(/\/comments\/([a-zA-Z0-9]+)\//)
    if (!urlMatch) {
      throw new Error('Invalid Reddit URL format')
    }

    const postId = urlMatch[1]
    
    // Reddit API doesn't require authentication for public posts
    const response = await fetch(
      `https://www.reddit.com/comments/${postId}.json`,
      {
        headers: {
          'User-Agent': 'AI-Content-Pipeline/1.0'
        }
      }
    )

    if (!response.ok) {
      throw new Error(`Reddit API error: ${response.statusText}`)
    }

    const data = await response.json()
    const post = data[0]?.data?.children?.[0]?.data

    if (!post) {
      throw new Error('Post not found')
    }

    return {
      impressions: 0, // Reddit doesn't provide impression data
      likes: post.ups || 0,
      comments: post.num_comments || 0,
      shares: 0, // Reddit doesn't track shares directly
      saves: 0, // Not available in public API
      follows: 0 // Not applicable
    }
  } catch (error) {
    console.error('Reddit metrics error:', error)
    return {
      impressions: 0,
      likes: 0,
      comments: 0,
      shares: 0,
      saves: 0,
      follows: 0
    }
  }
}

// Twitter metrics fetcher (requires paid API)
async function fetchTwitterMetrics(postUrl: string, bearerToken: string) {
  try {
    // Extract tweet ID from Twitter URL
    const urlMatch = postUrl.match(/\/status\/([0-9]+)/)
    if (!urlMatch) {
      throw new Error('Invalid Twitter URL format')
    }

    const tweetId = urlMatch[1]
    
    // Twitter API v2 requires paid access for metrics
    const response = await fetch(
      `https://api.twitter.com/2/tweets/${tweetId}?tweet.fields=public_metrics`,
      {
        headers: {
          'Authorization': `Bearer ${bearerToken}`,
          'Content-Type': 'application/json'
        }
      }
    )

    if (!response.ok) {
      throw new Error(`Twitter API error: ${response.statusText}`)
    }

    const data = await response.json()
    const metrics = data.data?.public_metrics

    if (!metrics) {
      throw new Error('Metrics not available')
    }

    return {
      impressions: metrics.impression_count || 0,
      likes: metrics.like_count || 0,
      comments: metrics.reply_count || 0,
      shares: metrics.retweet_count || 0,
      saves: metrics.bookmark_count || 0,
      follows: 0 // Not available in tweet metrics
    }
  } catch (error) {
    console.error('Twitter metrics error:', error)
    return {
      impressions: 0,
      likes: 0,
      comments: 0,
      shares: 0,
      saves: 0,
      follows: 0
    }
  }
}