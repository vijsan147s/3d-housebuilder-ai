import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateHouseWithAI } from '@/lib/ai/generate-house'

export async function POST(request: Request) {
    try {
        const { prompt, style, resolution } = await request.json()

        // Validate input
        if (!prompt || typeof prompt !== 'string') {
            return NextResponse.json(
                { error: 'Prompt is required' },
                { status: 400 }
            )
        }

        // Get user (if authenticated)
        const supabase = await createClient()
        let user = null

        try {
            const { data: { user: authUser } } = await supabase.auth.getUser()
            user = authUser
        } catch (_error) {
            console.log('Auth check failed, continuing as guest')
        }

        // Check usage limits for free users
        if (user) {
            try {
                // Ensure profile exists and get it
                const { data: userProfile } = await supabase
                    .from('users')
                    .upsert({ id: user.id, email: user.email }, { onConflict: 'id' })
                    .select('plan, credits')
                    .single()

                if (userProfile && userProfile.plan === 'free') {
                    // Check daily generation limit (3 per day for free tier)
                    const today = new Date()
                    today.setHours(0, 0, 0, 0)

                    const { count } = await supabase
                        .from('ai_usage')
                        .select('*', { count: 'exact', head: true })
                        .eq('user_id', user.id)
                        .eq('endpoint', 'generate-house')
                        .gte('created_at', today.toISOString())

                    if (count && count >= 3) {
                        return NextResponse.json(
                            { error: 'Daily generation limit reached. Upgrade to Pro for unlimited generations.' },
                            { status: 429 }
                        )
                    }
                }
            } catch (error) {
                console.error('Error checking user limits:', error)
                // Continue anyway
            }
        }

        // Generate house using AI service (mock for now)
        const generatedHouse = await generateHouseWithAI({
            prompt,
            style: style || 'modern',
            resolution: resolution || 'standard',
        })

        // Log AI usage
        if (user) {
            try {
                await supabase.from('ai_usage').insert({
                    user_id: user.id,
                    endpoint: 'generate-house',
                    prompt_hash: hashString(prompt),
                    cost_estimate: resolution === '4k' ? 0.50 : resolution === 'hd' ? 0.25 : 0.10,
                    tokens_used: prompt.length,
                })
            } catch (_error) {
                // Continue anyway
            }
        }

        return NextResponse.json({
            success: true,
            project: generatedHouse,
        })
    } catch (error: unknown) {
        console.error('Generate house error:', error)
        return NextResponse.json(
            { error: error instanceof Error ? error.message : 'Failed to generate house' },
            { status: 500 }
        )
    }
}

// Simple hash function for prompt
function hashString(str: string): string {
    let hash = 0
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i)
        hash = (hash << 5) - hash + char
        hash = hash & hash
    }
    return Math.abs(hash).toString(36)
}
