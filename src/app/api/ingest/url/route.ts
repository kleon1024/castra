import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { createServiceClient } from '@/lib/supabase/server'
import { extractDomain, validateUrl } from '@/lib/utils'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  try {
    // Get user session
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const supabase = createServiceClient()

    const body = await request.json()
    const { url, project_id } = body

    // Validate inputs
    if (!url || !project_id) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    if (!validateUrl(url)) {
      return NextResponse.json({ error: 'Invalid URL format' }, { status: 400 })
    }

    // Get user's organization ID
    const { data: userOrg, error: orgError } = await supabase
      .from('organizations')
      .select('id')
      .eq('owner_user_id', session.user.id)
      .single()

    if (orgError || !userOrg) {
      return NextResponse.json({ error: 'Organization not found' }, { status: 404 })
    }

    // Verify project ownership
    const { data: project, error: projectError } = await supabase
      .from('projects')
      .select('id, org_id')
      .eq('id', project_id)
      .eq('org_id', userOrg.id)
      .single()

    if (projectError || !project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    // Extract metadata from URL (oEmbed/OpenGraph only; no LLM)
    const metadata = await extractUrlMetadata(url)
    
    // Create idea record
    const { data: idea, error } = await supabase
      .from('ideas')
      .insert({
        project_id,
        org_id: project.org_id,
        source_url: url,
        title: metadata.title || extractDomain(url),
        meta_json: metadata,
        status: 'new'
      })
      .select(`
        id,
        title,
        source_url,
        meta_json,
        status,
        created_at,
        project:projects(
          id,
          name
        )
      `)
      .single()

    if (error) {
      console.error('Error creating idea:', error)
      return NextResponse.json({ error: 'Failed to create idea' }, { status: 500 })
    }

    return NextResponse.json({ idea }, { status: 201 })
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// Extract metadata from URL using oEmbed or OpenGraph (no LLM)
async function extractUrlMetadata(url: string) {
  try {
    // Try oEmbed first
    const oembedUrl = `https://noembed.com/embed?url=${encodeURIComponent(url)}`
    const oembedResponse = await fetch(oembedUrl)
    
    if (oembedResponse.ok) {
      const oembedData = await oembedResponse.json()
      if (oembedData.title) {
        return {
          title: oembedData.title,
          description: oembedData.description,
          image: oembedData.thumbnail_url,
          author: oembedData.author_name,
          provider: oembedData.provider_name,
          type: oembedData.type
        }
      }
    }

    // Fallback to basic fetch for OpenGraph
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'PRTRD-Bot/1.0'
      }
    })
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    const html = await response.text()
    
    // Extract basic OpenGraph data
    const titleMatch = html.match(/<meta property="og:title" content="([^"]*)"/)
    const descMatch = html.match(/<meta property="og:description" content="([^"]*)"/)
    const imageMatch = html.match(/<meta property="og:image" content="([^"]*)"/)
    const titleFallback = html.match(/<title>([^<]*)<\/title>/)
    
    const title = titleMatch?.[1] || titleFallback?.[1] || extractDomain(url)
    const description = descMatch?.[1] || null
    const image = imageMatch?.[1] || null

    return {
      title,
      description,
      image,
      type: 'website'
    }
  } catch (error) {
    console.error('Error extracting metadata:', error)
    return {
      title: extractDomain(url),
      description: null,
      image: null,
      type: 'website'
    }
  }
}

// no summarize function; ingest is metadata-only
