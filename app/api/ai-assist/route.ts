import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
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

        const body = await request.json()
        const { prompt, type, currentObjects } = body

        // Log input for debugging
        console.log(`Processing AI request: ${type} for ${currentObjects?.length || 0} objects`, { prompt })

        // TODO: Integrate with actual AI service (OpenAI/Gemini)
        // For now, return mock suggestions based on type

        let suggestions: Array<{ action: string; object?: Record<string, unknown>; updates?: Record<string, unknown> }> = []

        if (type === 'decorate') {
            suggestions = [
                {
                    action: 'add',
                    object: {
                        type: 'furniture',
                        name: 'Modern Sofa',
                        position: [0, 0, 0],
                        rotation: [0, 0, 0],
                        scale: [1, 1, 1],
                        color: '#555555'
                    }
                }
            ]
        } else if (type === 'style') {
            suggestions = [
                {
                    action: 'update',
                    updates: {
                        color: '#e5e5e5' // Light gray walls
                    }
                }
            ]
        } else if (type === 'help') {
            // Contextual help responses
            const lowerPrompt = prompt.toLowerCase()
            let helpMessage = "I'm your AI HouseBuilder Assistant. I can help you generate 3D models from text, edit them in the editor, and apply decorations. What would you like to build today?"

            if (lowerPrompt.includes('generate') || lowerPrompt.includes('start')) {
                helpMessage = "To start a new project, go to the Generate tab and describe your dream house. I'll create a 3D model for you!"
            } else if (lowerPrompt.includes('edit') || lowerPrompt.includes('move')) {
                helpMessage = "In the editor, you can click on any object to select it. You'll see controls to move, rotate, and scale your furniture or walls."
            } else if (lowerPrompt.includes('export') || lowerPrompt.includes('save')) {
                helpMessage = "You can save your progress anytime using the Save button. When you're ready, you can export your model to various 3D formats."
            }

            return NextResponse.json({
                success: true,
                message: helpMessage,
                suggestions: []
            })
        }

        // Simulate AI processing delay
        await new Promise(resolve => setTimeout(resolve, 1500))

        return NextResponse.json({
            success: true,
            suggestions,
            message: 'AI suggestions generated successfully'
        })

    } catch (error) {
        console.error('AI Assist error:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}
