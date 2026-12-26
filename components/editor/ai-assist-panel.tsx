'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { useEditorStore } from '@/lib/stores/editor-store'
import { Sparkles, Wand2, Palette, Lightbulb, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import type { EditorObject } from '@/lib/stores/editor-store'

interface AISuggestion {
    action: 'add' | 'update' | 'remove'
    updates?: Partial<EditorObject>
}

export function AIAssistPanel() {
    const [prompt, setPrompt] = useState('')
    const [isGenerating, setIsGenerating] = useState(false)
    const [selectedFeature, setSelectedFeature] = useState<string | null>(null)

    const selectedObjectId = useEditorStore((state) => state.selectedObjectId)
    const objects = useEditorStore((state) => state.objects)
    const updateObject = useEditorStore((state) => state.updateObject)

    const handleGenerate = async () => {
        if (!prompt && !selectedFeature) return

        setIsGenerating(true)

        try {
            const response = await fetch('/api/ai-assist', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    prompt,
                    type: selectedFeature,
                    currentObjects: objects
                }),
            })

            if (!response.ok) throw new Error('Failed to generate suggestions')

            const data = await response.json()

            // Apply suggestions
            if (data.suggestions) {
                data.suggestions.forEach((suggestion: AISuggestion) => {
                    if (suggestion.action === 'add') {
                        // Add logic would go here - need to import nanoid or use a helper
                        toast.success('AI suggested an object (Mock)')
                    } else if (suggestion.action === 'update' && suggestion.updates) {
                        const updates = suggestion.updates
                        objects.forEach(obj => {
                            if (obj.type === 'wall') {
                                updateObject(obj.id, updates)
                            }
                        })
                    }
                })
                toast.success(data.message)
            }
        } catch (error) {
            toast.error('Failed to get AI suggestions')
            console.error(error)
        } finally {
            setIsGenerating(false)
            setPrompt('')
            setSelectedFeature(null)
        }
    }

    return (
        <div className="h-full flex flex-col bg-card border-r border-border w-80">
            <div className="p-4 border-b border-border">
                <div className="flex items-center gap-2 mb-1">
                    <Sparkles className="w-4 h-4 text-primary" />
                    <h3 className="font-semibold">AI Assistant</h3>
                </div>
                <p className="text-xs text-muted-foreground">Enhance your design with AI</p>
            </div>

            <ScrollArea className="flex-1 p-4">
                <div className="space-y-6">
                    {/* Quick Actions */}
                    <div className="space-y-3">
                        <h4 className="text-sm font-medium">Quick Actions</h4>
                        <div className="grid grid-cols-2 gap-2">
                            <Button
                                variant={selectedFeature === 'decorate' ? 'default' : 'outline'}
                                className="h-auto flex-col gap-2 p-3"
                                onClick={() => setSelectedFeature('decorate')}
                            >
                                <Wand2 className="w-5 h-5" />
                                <span className="text-xs">Auto Decorate</span>
                            </Button>
                            <Button
                                variant={selectedFeature === 'style' ? 'default' : 'outline'}
                                className="h-auto flex-col gap-2 p-3"
                                onClick={() => setSelectedFeature('style')}
                            >
                                <Palette className="w-5 h-5" />
                                <span className="text-xs">Change Style</span>
                            </Button>
                            <Button
                                variant={selectedFeature === 'lighting' ? 'default' : 'outline'}
                                className="h-auto flex-col gap-2 p-3"
                                onClick={() => setSelectedFeature('lighting')}
                            >
                                <Lightbulb className="w-5 h-5" />
                                <span className="text-xs">Fix Lighting</span>
                            </Button>
                        </div>
                    </div>

                    <Separator />

                    {/* Custom Prompt */}
                    <div className="space-y-3">
                        <h4 className="text-sm font-medium">Custom Request</h4>
                        <Textarea
                            placeholder="E.g., 'Make this room feel more cozy' or 'Add modern furniture'"
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            className="min-h-[100px] resize-none"
                        />
                    </div>
                </div>
            </ScrollArea>

            <div className="p-4 border-t border-border">
                <Button
                    className="w-full"
                    disabled={(!prompt && !selectedFeature) || isGenerating}
                    onClick={handleGenerate}
                >
                    {isGenerating ? (
                        <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Generating...
                        </>
                    ) : (
                        <>
                            <Sparkles className="w-4 h-4 mr-2" />
                            Generate
                        </>
                    )}
                </Button>
            </div>
        </div>
    )
}
