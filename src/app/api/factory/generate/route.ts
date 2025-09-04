import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { createServiceClient } from '@/lib/supabase/server'
import OpenAI from 'openai'

export const runtime = 'nodejs'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
})

export async function POST(request: NextRequest) {
  try {
    // Get user session
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const supabase = createServiceClient()

    const body = await request.json()
    const { idea_id } = body

    // Validate inputs
    if (!idea_id) {
      return NextResponse.json({ error: 'Missing idea_id' }, { status: 400 })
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

    // Get idea details
    const { data: idea, error: ideaError } = await supabase
      .from('ideas')
      .select(`
        id,
        title,
        source_url,
        meta_json,
        project:projects(
          id,
          name,
          persona_json,
          org_id
        )
      `)
      .eq('id', idea_id)
      .single()

    if (ideaError || !idea || idea.project.org_id !== userOrg.id) {
      return NextResponse.json({ error: 'Idea not found' }, { status: 404 })
    }

    // Generate copy variations
    const defaultTone = (idea.project.persona_json as any)?.tone || '专业'
    const defaultImageSizes = (idea.project.persona_json as any)?.image_sizes || ['1080x1080', '1200x628', '735x1102']
    const defaultExtra = (idea.project.persona_json as any)?.extra_prompt || ''

    const { 
      copy_versions = (idea.project.persona_json as any)?.copy_versions || 3,
      image_sizes = defaultImageSizes,
      tone = defaultTone,
      extra_prompt = defaultExtra
    } = body as any
    const persona = idea.project?.persona_json ? JSON.stringify(idea.project.persona_json) : ''
    const copyPrompt = `
请基于以下来源内容，面向社交媒体生成 ${copy_versions} 个不同版本的中文文案：

标题：${idea.title}
摘要：${idea.meta_json?.summary || idea.meta_json?.description || '无'}
来源链接：${idea.source_url}
目标项目：${idea.project.name}
人设（JSON）：${persona}
语气/风格：${tone}
${extra_prompt ? `附加要求：${extra_prompt}` : ''}

统一要求：
1. 每个版本风格有差异（如：专业/幽默/情感/简洁等）
2. 适合社交媒体传播，避免夸张与虚假承诺
3. 给出合适 hashtags 列表
4. 主体字数控制在 250 字以内
5. 返回 JSON：{"versions": [{"text": "文案内容", "style": "风格描述", "hashtags": ["标签1","标签2"]}]}
`

    let copyResponseText: string | null = null
    if (process.env.OPENAI_API_KEY) {
      const copyResponse = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: copyPrompt }],
        temperature: 0.8
      })
      copyResponseText = copyResponse.choices?.[0]?.message?.content || null
    }

    let copyVersions = []
    try {
      const copyResult = copyResponseText ? JSON.parse(copyResponseText) : {}
      copyVersions = copyResult.versions || []
    } catch (e) {
      console.error('Error parsing copy response:', e)
      copyVersions = [{
        text: `分享一个有趣的发现：${idea.title}`,
        style: 'default',
        hashtags: ['分享', '发现']
      }]
    }

    // Generate images for each size
    const imagePrompt = `Create a modern, engaging social media image for: ${idea.title}. Style: clean, professional, eye-catching. No text overlay.`
    
    const imageAssets = []
    if (process.env.OPENAI_API_KEY) {
      for (const size of image_sizes) {
        try {
          const [width, height] = size.split('x').map(Number)
          // Map to supported sizes: '1024x1024' | '1024x1536' | '1536x1024' | 'auto'
          let mappedSize: '1024x1024' | '1024x1536' | '1536x1024' | 'auto' = '1024x1024'
          if (width > height) mappedSize = '1536x1024'
          else if (height > width) mappedSize = '1024x1536'
          else mappedSize = '1024x1024'
          const imageResponse = await openai.images.generate({
          model: 'gpt-image-1',
          prompt: imagePrompt,
          size: mappedSize
        })

          if (imageResponse.data && imageResponse.data[0]?.url) {
            imageAssets.push({
              type: 'image',
              size,
              url: imageResponse.data[0].url,
              prompt: imagePrompt
            })
          }
        } catch (error) {
          console.error(`Error generating image for size ${size}:`, error)
        }
      }
    }

    // Create bundle record
    const { data: bundle, error: bundleError } = await supabase
      .from('bundles')
      .insert({
        idea_id,
        project_id: idea.project.id,
        org_id: idea.project.org_id,
        status: 'ready'
      })
      .select()
      .single()

    if (bundleError) {
      console.error('Error creating bundle:', bundleError)
      return NextResponse.json({ error: 'Failed to create bundle' }, { status: 500 })
    }

    // Create asset records
    const assets = []
    
    // Add copy assets
    for (let i = 0; i < copyVersions.length; i++) {
      const copyAsset = {
        bundle_id: bundle.id,
        kind: 'copy' as const,
        variant_no: i + 1,
        body: copyVersions[i].text,
        meta_json: {
          style: copyVersions[i].style,
          hashtags: copyVersions[i].hashtags,
          model: process.env.OPENAI_API_KEY ? 'gpt-4o-mini' : 'fallback',
          generated_at: new Date().toISOString()
        }
      }
      assets.push(copyAsset)
    }

    // Add image assets
    for (let i = 0; i < imageAssets.length; i++) {
      assets.push({
        bundle_id: bundle.id,
        kind: 'image' as const,
        variant_no: i + 1,
        file_path: imageAssets[i].url,
        meta_json: {
          size: imageAssets[i].size,
          prompt: imageAssets[i].prompt,
          model: 'dall-e-3',
          generated_at: new Date().toISOString()
        }
      })
    }

    const { data: createdAssets, error: assetsError } = await supabase
      .from('assets')
      .insert(assets)
      .select()

    if (assetsError) {
      console.error('Error creating assets:', assetsError)
      return NextResponse.json({ error: 'Failed to create assets' }, { status: 500 })
    }

    return NextResponse.json({
      bundle,
      assets: createdAssets,
      summary: {
        copy_versions: copyVersions.length,
        image_sizes: imageAssets.length,
        total_assets: createdAssets.length
      }
    }, { status: 201 })

  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
