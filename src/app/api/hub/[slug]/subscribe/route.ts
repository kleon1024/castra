import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '../../../../../lib/supabase/server'

export async function POST(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const supabase = createServiceClient()
    const slug = params.slug
    const { email } = await request.json()

    if (!email || typeof email !== 'string') {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 })
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: 'Invalid email format' }, { status: 400 })
    }

    // Fetch project by linkhub_slug
    const { data: project, error: projectError } = await supabase
      .from('projects')
      .select('id, name, org_id')
      .eq('linkhub_slug', slug)
      .eq('landing_mode', 'linkhub')
      .single()

    if (projectError || !project) {
      return NextResponse.json({ error: 'Hub not found' }, { status: 404 })
    }

    // Check if email already exists for this project
    const { data: existingSubscription } = await supabase
      .from('subscriptions')
      .select('id')
      .eq('project_id', project.id)
      .eq('email', email.toLowerCase())
      .single()

    if (existingSubscription) {
      return NextResponse.json({ message: 'Already subscribed' }, { status: 200 })
    }

    // Create new subscription
    const { data: subscription, error: subscriptionError } = await supabase
      .from('subscriptions')
      .insert({
        project_id: project.id,
        email: email.toLowerCase(),
        status: 'active',
        source: 'linkhub',
        subscribed_at: new Date().toISOString()
      })
      .select()
      .single()

    if (subscriptionError) {
      console.error('Error creating subscription:', subscriptionError)
      return NextResponse.json({ error: 'Failed to subscribe' }, { status: 500 })
    }

    // Optional: Send welcome email (implement later)
    // await sendWelcomeEmail(email, project.name)

    return NextResponse.json({ 
      message: 'Successfully subscribed',
      subscription_id: subscription.id 
    })
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}