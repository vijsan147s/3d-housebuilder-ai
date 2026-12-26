'use client'

import { useEffect, useState, useRef } from 'react'
import { useParams } from 'next/navigation'
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels'
import { EditorScene } from '@/components/editor/scene'
import { ToolsPanel } from '@/components/editor/tools-panel'
import { PropertiesPanel } from '@/components/editor/properties-panel'
import { EditorTopBar } from '@/components/editor/top-bar'
import { FurnitureLibrary } from '@/components/editor/furniture-library'
import { MaterialLibrary } from '@/components/editor/material-library'
import { AIAssistPanel } from '@/components/editor/ai-assist-panel'
import { ExportDialog } from '@/components/editor/export-dialog'
import { useEditorStore, type EditorObject } from '@/lib/stores/editor-store'
import { Loader2, GripVertical } from 'lucide-react'
import { toast } from 'sonner'
import type * as THREE from 'three'

export default function EditorPage() {
    const params = useParams()
    const projectId = params.projectId as string
    const [isLoading, setIsLoading] = useState(true)
    const [exportDialogOpen, setExportDialogOpen] = useState(false)
    const canvasRef = useRef<HTMLCanvasElement | null>(null)
    const sceneRef = useRef<THREE.Scene | null>(null)
    const loadProject = useEditorStore((state) => state.loadProject)
    const activeSidePanel = useEditorStore((state) => state.activeSidePanel)
    const theme = useEditorStore((state) => state.theme)

    useEffect(() => {
        async function fetchProject() {
            if (!projectId || projectId === 'new') {
                // New project
                loadProject([], 'new', 'New Project')
                setIsLoading(false)
                return
            }

            // MOCK FOR TESTING without Supabase
            if (projectId === 'demo-project') {
                console.log('Loading demo project mock data')
                // Add some sample objects
                const mockObjects: EditorObject[] = [
                    {
                        id: 'wall-1',
                        type: 'wall',
                        position: [0, 1.5, 0],
                        rotation: [0, 0, 0],
                        scale: [0.2, 3, 5],
                        color: '#e5e7eb',
                        metadata: { name: 'Wall 1', category: 'structure' }
                    }
                ]
                loadProject(mockObjects, 'demo-project', 'Demo Project')
                setIsLoading(false)
                return
            }

            try {
                const response = await fetch(`/api/projects/${projectId}`)
                if (!response.ok) throw new Error('Failed to load project')

                const data = await response.json()

                // Load project data into store
                const objects = data.project.metadata?.sceneState || []
                loadProject(objects, projectId, data.project.title)

                toast.success('Project loaded')
            } catch (error) {
                console.error('Load project error:', error)
                toast.error('Failed to load project')
                loadProject([], 'new', 'New Project')
            } finally {
                setIsLoading(false)
            }
        }

        fetchProject()
    }, [projectId, loadProject])

    // Listen for export dialog events
    useEffect(() => {
        const handleExportDialog = () => {
            // Get canvas from R3F
            const canvas = document.querySelector('canvas')
            if (canvas) {
                canvasRef.current = canvas
            }
            setExportDialogOpen(true)
        }

        window.addEventListener('open-export-dialog', handleExportDialog)
        return () => window.removeEventListener('open-export-dialog', handleExportDialog)
    }, [])

    // Listen for keyboard shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Ignore if in an input or textarea
            if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
                return
            }

            const undo = useEditorStore.getState().undo
            const redo = useEditorStore.getState().redo
            const deleteSelected = useEditorStore.getState().deleteSelected
            const canUndo = useEditorStore.getState().historyIndex > 0
            const canRedo = useEditorStore.getState().historyIndex < useEditorStore.getState().history.length - 1

            // Ctrl/Cmd + Z (Undo)
            if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
                e.preventDefault()
                if (canUndo) {
                    undo()
                    toast.info('Undo')
                }
            }

            // Ctrl/Cmd + Y or Ctrl/Cmd + Shift + Z (Redo)
            if (((e.ctrlKey || e.metaKey) && e.key === 'y') || ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'z')) {
                e.preventDefault()
                if (canRedo) {
                    redo()
                    toast.info('Redo')
                }
            }

            // Delete or Backspace
            if (e.key === 'Delete' || e.key === 'Backspace') {
                // Only delete if backspace is not being used in an input (already checked above)
                deleteSelected()
            }

            // Ctrl/Cmd + S (Save)
            if ((e.ctrlKey || e.metaKey) && e.key === 's') {
                e.preventDefault()
                // Dispatch event to top-bar which handles saving
                window.dispatchEvent(new CustomEvent('save-project'))
            }

            // Tool Shortcuts
            const setTool = useEditorStore.getState().setTool
            if (e.key.toLowerCase() === 'v') setTool('select')
            if (e.key.toLowerCase() === 'g') setTool('move')
            if (e.key.toLowerCase() === 'r') setTool('rotate')
            if (e.key.toLowerCase() === 's' && !e.ctrlKey && !e.metaKey) setTool('scale')
            if (e.key.toLowerCase() === 'w') setTool('wall')
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [])

    // Apply theme to document
    useEffect(() => {
        document.documentElement.classList.toggle('dark', theme === 'dark')
    }, [theme])

    if (isLoading) {
        return (
            <div className="h-screen flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
                    <p className="text-muted-foreground">Loading project...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="h-screen flex flex-col overflow-hidden bg-background">
            {/* Top Bar */}
            <EditorTopBar />

            {/* Main Editor Area with Resizable Panels */}
            <div className="flex-1 flex overflow-hidden">
                <PanelGroup direction="horizontal" className="h-full">
                    {/* Left: Tools & Side Panels */}
                    <Panel defaultSize={20} minSize={15} maxSize={35} className="relative">
                        <div className="flex h-full glass-panel">
                            <ToolsPanel />

                            {/* Side Panels */}
                            {activeSidePanel === 'library' && (
                                <div className="border-r border-border h-full animate-in slide-in-from-left-5 duration-200 bg-card/50 backdrop-blur-sm">
                                    <FurnitureLibrary />
                                </div>
                            )}
                            {activeSidePanel === 'ai-assist' && (
                                <div className="border-r border-border h-full animate-in slide-in-from-left-5 duration-200 bg-card/50 backdrop-blur-sm">
                                    <AIAssistPanel />
                                </div>
                            )}
                            {activeSidePanel === 'materials' && (
                                <div className="border-r border-border h-full animate-in slide-in-from-left-5 duration-200 bg-card/50 backdrop-blur-sm">
                                    <MaterialLibrary />
                                </div>
                            )}
                        </div>
                    </Panel>

                    {/* Resize Handle */}
                    <PanelResizeHandle className="w-1 bg-border hover:bg-primary transition-colors relative group">
                        <div className="absolute inset-y-0 -left-1 -right-1 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <GripVertical className="w-4 h-4 text-muted-foreground" />
                        </div>
                    </PanelResizeHandle>

                    {/* Center: 3D Viewport */}
                    <Panel defaultSize={60} minSize={40}>
                        <div className="h-full relative bg-gradient-to-br from-background to-muted/20">
                            <EditorScene />
                        </div>
                    </Panel>

                    {/* Resize Handle */}
                    <PanelResizeHandle className="w-1 bg-border hover:bg-primary transition-colors relative group">
                        <div className="absolute inset-y-0 -left-1 -right-1 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <GripVertical className="w-4 h-4 text-muted-foreground" />
                        </div>
                    </PanelResizeHandle>

                    {/* Right: Properties Panel */}
                    <Panel defaultSize={20} minSize={15} maxSize={35}>
                        <div className="h-full glass-panel">
                            <PropertiesPanel />
                        </div>
                    </Panel>
                </PanelGroup>
            </div>

            {/* Export Dialog */}
            <ExportDialog
                open={exportDialogOpen}
                onOpenChange={setExportDialogOpen}
                canvas={canvasRef.current}
                scene={sceneRef.current}
                userTier="free"
            />
        </div>
    )
}
