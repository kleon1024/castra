import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { createServiceClient } from '@/lib/supabase/server'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const supabase = createServiceClient()
    const body = await request.json()
    const { text, project_id, title } = body

    if (!text || !project_id) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Get user's organization via membership (owner fallback)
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
      .select('id, org_id, name')
      .eq('id', project_id)
      .eq('org_id', userOrg.id)
      .single()

    if (projectError || !project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    const summary = await summarizeText(text)
    const derivedTitle = title || (text.split('\n').find((l: string) => l.trim().length > 0)?.slice(0, 60) || '文本想法')

    const { data: idea, error } = await supabase
      .from('ideas')
      .insert({
        project_id,
        org_id: project.org_id,
        source_url: null,
        title: derivedTitle,
        meta_json: { type: 'text', summary },
        status: 'new'
      })
      .select(`
        id, title, source_url, meta_json, status, created_at,
        project:projects(id, name)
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

async function summarizeText(text: string) {
  try {
    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) return text.trim().slice(0, 400)
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: 'You are a concise summarizer.' },
          { role: 'user', content: `用80-120字中文总结以下文本:\n\n${text.slice(0, 3000)}` }
        ],
        temperature: 0.3
      })
    })
    if (!res.ok) return text.trim().slice(0, 400)
    const data = await res.json()
    return data.choices?.[0]?.message?.content || text.trim().slice(0, 400)
  } catch {
    return text.trim().slice(0, 400)
  }
}

