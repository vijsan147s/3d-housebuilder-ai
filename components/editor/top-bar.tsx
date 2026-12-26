'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useEditorStore } from '@/lib/stores/editor-store'
import { useRouter } from 'next/navigation'
import {
    Save,
    Undo2,
    Redo2,
    Download,
    Grid3x3,
    Home,
    Loader2,
    Check,
    Sun,
    Moon
} from 'lucide-react'
import { toast } from 'sonner'
import Link from 'next/link'

export function EditorTopBar() {
    const router = useRouter()
    const projectId = useEditorStore((state) => state.projectId)
    const projectTitle = useEditorStore((state) => state.projectTitle)
    const objects = useEditorStore((state) => state.objects)
    const undo = useEditorStore((state) => state.undo)
    const redo = useEditorStore((state) => state.redo)
    const historyIndex = useEditorStore((state) => state.historyIndex)
    const history = useEditorStore((state) => state.history)
    const toggleGrid = useEditorStore((state) => state.toggleGrid)
    const gridSize = useEditorStore((state) => state.gridSize)
    const loadProject = useEditorStore((state) => state.loadProject)
    const theme = useEditorStore((state) => state.theme)
    const toggleTheme = useEditorStore((state) => state.toggleTheme)

    const [title, setTitle] = useState(projectTitle)
    const [isSaving, setIsSaving] = useState(false)
    const [lastSaved, setLastSaved] = useState<Date | null>(null)

    useEffect(() => {
        setTitle(projectTitle)
    }, [projectTitle])

    // Auto-save every 30 seconds
    useEffect(() => {
        const interval = setInterval(() => {
            if (objects.length > 0 && projectId !== 'new') {
                handleSave(true)
            }
        }, 30000)

        return () => clearInterval(interval)
    }, [objects, projectId, title])

    // Listen for save events
    useEffect(() => {
        const handleSaveEvent = () => handleSave(false)
        window.addEventListener('save-project', handleSaveEvent)
        return () => window.removeEventListener('save-project', handleSaveEvent)
    }, [objects, title, projectId])

    const handleSave = async (isAutoSave = false) => {
        setIsSaving(true)

        try {
            let url = '/api/projects'
            let method = 'POST'

            if (projectId && projectId !== 'new') {
                url = `/api/projects/${projectId}`
                method = 'PUT'
            }

            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title,
                    sceneState: objects,
                    previewUrl: null,
                    isPublic: false
                }),
            })

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}))
                throw new Error(errorData.error || 'Failed to save')
            }

            const data = await response.json()
            setLastSaved(new Date())

            if (!isAutoSave) {
                toast.success('Project saved!')
            }

            // If it was a new project, update store and redirect
            if (projectId === 'new' && data.project?.id) {
                loadProject(objects, data.project.id, data.project.title)
                router.push(`/editor/${data.project.id}`)
            }
        } catch (error) {
            if (!isAutoSave) {
                toast.error('Failed to save project')
            }
            console.error('Save error:', error)
        } finally {
            setIsSaving(false)
        }
    }

    const canUndo = historyIndex > 0
    const canRedo = historyIndex < history.length - 1

    return (
        <div className="h-14 bg-card border-b border-border flex items-center justify-between px-4">
            {/* Left: Project Title */}
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" asChild>
                    <Link href="/projects">
                        <Home className="w-5 h-5" />
                    </Link>
                </Button>

                <div className="flex items-center gap-2">
                    <Input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="w-64 h-8"
                        placeholder="Project Title"
                    />
                    {lastSaved && (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Check className="w-3 h-3" />
                            Saved {lastSaved.toLocaleTimeString()}
                        </div>
                    )}
                </div>
            </div>

            {/* Center: Editor Controls */}
            <div className="flex items-center gap-2">
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={undo}
                    disabled={!canUndo}
                    title="Undo (Ctrl+Z)"
                >
                    <Undo2 className="w-5 h-5" />
                </Button>

                <Button
                    variant="ghost"
                    size="icon"
                    onClick={redo}
                    disabled={!canRedo}
                    title="Redo (Ctrl+Y)"
                >
                    <Redo2 className="w-5 h-5" />
                </Button>

                <div className="w-px h-6 bg-border mx-2" />

                <Button
                    variant="ghost"
                    size="icon"
                    onClick={toggleGrid}
                    title="Toggle Grid"
                    className={gridSize > 0 ? 'bg-muted' : ''}
                >
                    <Grid3x3 className="w-5 h-5" />
                </Button>

                <div className="text-sm text-muted-foreground ml-2">
                    {objects.length} objects
                </div>

                <div className="w-px h-6 bg-border mx-2" />

                <Button
                    variant="ghost"
                    size="icon"
                    onClick={toggleTheme}
                    title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                >
                    {theme === 'dark' ? (
                        <Sun className="w-5 h-5" />
                    ) : (
                        <Moon className="w-5 h-5" />
                    )}
                </Button>
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-2">
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                        const event = new CustomEvent('open-export-dialog')
                        window.dispatchEvent(event)
                    }}
                >
                    <Download className="w-4 h-4 mr-2" />
                    Export
                </Button>

                <Button
                    onClick={() => handleSave(false)}
                    disabled={isSaving}
                    size="sm"
                    className="gradient-primary text-white"
                >
                    {isSaving ? (
                        <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Saving...
                        </>
                    ) : (
                        <>
                            <Save className="w-4 h-4 mr-2" />
                            Save
                        </>
                    )}
                </Button>
            </div>
        </div>
    )
}
