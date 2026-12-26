import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
    try {
        const cookieStore = await cookies()
        const supabase = createServerClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
            {
                cookies: {
                    get(name: string) {
                        return cookieStore.get(name)?.value
                    },
                },
            }
        )

        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            )
        }

        const { data, error } = await supabase
            .from('projects')
            .select('*')
            .eq('user_id', user.id)
            .order('updated_at', { ascending: false })

        if (error) {
            console.error('Supabase error:', error)
            return NextResponse.json(
                { error: 'Failed to fetch projects' },
                { status: 500 }
            )
        }

        return NextResponse.json({ projects: data })

    } catch (error) {
        console.error('List projects error:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json()
        const { title, sceneState, previewUrl, isPublic } = body

        // Check availability of Supabase keys or explicit mock header
        const hasSupabase = process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
        const forceMock = request.headers.get('x-mock-save') === 'true'

        // REBUILD TRIGGER

        if (forceMock || !hasSupabase || process.env.NEXT_PUBLIC_SUPABASE_URL === '') {
            console.log('MOCK MODE: Saving project without Supabase')
            // Mock delay
            await new Promise(resolve => setTimeout(resolve, 800))

            return NextResponse.json({
                project: {
                    id: `mock-project-${Date.now()}`,
                    user_id: 'mock-user-123',
                    title: title || 'Untitled Project',
                    metadata: { sceneState },
                    preview_url: previewUrl,
                    is_public: isPublic || false,
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                }
            })
        }

        const cookieStore = await cookies()
        const supabase = createServerClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
            {
                cookies: {
                    get(name: string) {
                        return cookieStore.get(name)?.value
                    },
                },
            }
        )

        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            )
        }

        // Ensure user profile exists (JIT Sync)
        await supabase
            .from('users')
            .upsert({ id: user.id, email: user.email }, { onConflict: 'id' })

        // Create new project
        const { data, error } = await supabase
            .from('projects')
            .insert({
                user_id: user.id,
                title: title || 'Untitled Project',
                metadata: { sceneState },
                preview_url: previewUrl,
                is_public: isPublic || false
            })
            .select()
            .single()

        if (error) {
            console.error('Supabase error:', error)
            return NextResponse.json(
                { error: 'Failed to create project' },
                { status: 500 }
            )
        }

        return NextResponse.json({ project: data })

    } catch (error) {
        console.error('Create project error:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}
