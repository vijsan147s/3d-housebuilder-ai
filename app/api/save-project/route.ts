import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: Request) {
    try {
        const { title, metadata, previewUrl, modelUrl } = await request.json()

        // Get authenticated user
        const supabase = await createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return NextResponse.json(
                { error: 'Authentication required' },
                { status: 401 }
            )
        }

        // Ensure user profile exists
        await supabase
            .from('users')
            .upsert({
                id: user.id,
                email: user.email,
                updated_at: new Date().toISOString()
            }, { onConflict: 'id' })

        // Create project
        const { data: project, error: projectError } = await supabase
            .from('projects')
            .insert({
                user_id: user.id,
                title: title || 'Untitled Project',
                preview_url: previewUrl,
                model_url: modelUrl,
                metadata: metadata || {},
                is_public: false,
            })
            .select()
            .single()

        if (projectError) {
            console.error('Project creation error:', projectError)
            return NextResponse.json(
                { error: 'Failed to save project' },
                { status: 500 }
            )
        }

        return NextResponse.json({
            success: true,
            projectId: project.id,
            project,
        })
    } catch (error: unknown) {
        console.error('Save project error:', error)
        return NextResponse.json(
            { error: error instanceof Error ? error.message : 'Failed to save project' },
            { status: 500 }
        )
    }
}
