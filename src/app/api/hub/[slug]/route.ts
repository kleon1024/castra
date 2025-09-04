import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '../../../../lib/supabase/server'

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const supabase = createServiceClient()
    const slug = params.slug

    // Fetch project by linkhub_slug
    const { data: project, error: projectError } = await supabase
      .from('projects')
      .select(`
        id,
        name,
        persona_json,
        landing_mode,
        landing_base_url,
        linkhub_slug,
        analytics_mode,
        ga4_measurement_id,
        ga4_api_secret,
        created_at
      `)
      .eq('linkhub_slug', slug)
      .eq('landing_mode', 'linkhub')
      .single()

    if (projectError || !project) {
      return NextResponse.json({ error: 'Hub not found' }, { status: 404 })
    }

    // Generate links based on project persona and recent content
    const persona = project.persona_json || {}
    
    // Default links structure - can be customized based on project needs
    const links = [
      {
        title: 'Latest Content',
        url: persona.website_url || '#',
        description: 'Check out our latest posts and updates'
      },
      {
        title: 'About Us',
        url: persona.about_url || '#',
        description: 'Learn more about what we do'
      }
    ]

    // Add custom links from persona if available
    if (persona.custom_links && Array.isArray(persona.custom_links)) {
      links.push(...persona.custom_links)
    }

    // Social links from persona
    const social_links = []
    if (persona.twitter_url) {
      social_links.push({ platform: 'twitter', url: persona.twitter_url })
    }
    if (persona.instagram_url) {
      social_links.push({ platform: 'instagram', url: persona.instagram_url })
    }
    if (persona.linkedin_url) {
      social_links.push({ platform: 'linkedin', url: persona.linkedin_url })
    }

    const hubData = {
      project,
      links: links.filter(link => link.url !== '#'), // Filter out placeholder links
      social_links
    }

    return NextResponse.json(hubData)
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}