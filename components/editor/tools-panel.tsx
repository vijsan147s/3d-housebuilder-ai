'use client'

import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { useEditorStore } from '@/lib/stores/editor-store'
import {
    MousePointer2,
    Move3D,
    RotateCw,
    Maximize2,
    Trash2,
    Square,
    Home,
    BoxSelect,
    DoorClosed,
    Armchair,
    Ruler,
    Plus,
    Sparkles,
    Palette
} from 'lucide-react'
import { nanoid } from 'nanoid'

export function ToolsPanel() {
    const currentTool = useEditorStore((state) => state.currentTool)
    const setTool = useEditorStore((state) => state.setTool)
    const activeSidePanel = useEditorStore((state) => state.activeSidePanel)
    const setActiveSidePanel = useEditorStore((state) => state.setActiveSidePanel)
    const addObject = useEditorStore((state) => state.addObject)
    const deleteSelected = useEditorStore((state) => state.deleteSelected)

    const tools = [
        {
            id: 'select',
            name: 'Select',
            icon: MousePointer2,
            shortcut: 'V',
            tool: 'select' as const,
        },
        {
            id: 'move',
            name: 'Move',
            icon: Move3D,
            shortcut: 'G',
            tool: 'move' as const,
        },
        {
            id: 'rotate',
            name: 'Rotate',
            icon: RotateCw,
            shortcut: 'R',
            tool: 'rotate' as const,
        },
        {
            id: 'scale',
            name: 'Scale',
            icon: Maximize2,
            shortcut: 'S',
            tool: 'scale' as const,
        },
        {
            id: 'delete',
            name: 'Delete',
            icon: Trash2,
            shortcut: 'Del',
            tool: 'delete' as const,
        },
    ]

    const buildingTools = [
        {
            id: 'wall',
            name: 'Wall',
            icon: Square,
            shortcut: 'W',
            tool: 'wall' as const,
        },
        {
            id: 'room',
            name: 'Room',
            icon: Home,
            shortcut: 'Shift+R',
            tool: 'room' as const,
        },
        {
            id: 'window',
            name: 'Window',
            icon: BoxSelect,
            shortcut: 'Shift+W',
            tool: 'window' as const,
        },
        {
            id: 'door',
            name: 'Door',
            icon: DoorClosed,
            shortcut: 'D',
            tool: 'door' as const,
        },
        {
            id: 'measure',
            name: 'Measure',
            icon: Ruler,
            shortcut: 'T',
            tool: 'measure' as const,
        },
    ]

    const handleFurnitureClick = () => {
        if (activeSidePanel === 'library') {
            setActiveSidePanel('none')
        } else {
            setActiveSidePanel('library')
            setTool('select') // Switch to select tool when opening library
        }
    }

    const handleAddQuick = (type: 'wall' | 'room' | 'furniture' | 'window' | 'door') => {
        // Quick add object at origin
        const newObject = {
            id: nanoid(),
            type,
            position: [0, type === 'room' ? 0 : 1.5, 0] as [number, number, number],
            rotation: [0, 0, 0] as [number, number, number],
            scale: [
                type === 'wall' ? 0.2 : type === 'room' ? 4 : 1,
                type === 'wall' ? 3 : type === 'room' ? 0.1 : 1,
                type === 'wall' ? 4 : type === 'room' ? 4 : 1,
            ] as [number, number, number],
        }
        addObject(newObject)
    }

    return (
        <div className="w-16 bg-card border-r border-border flex flex-col items-center py-4 gap-2 z-20">
            <div className="text-[10px] font-semibold text-muted-foreground mb-2 px-1 text-center">
                TOOLS
            </div>

            {tools.map((tool) => {
                const Icon = tool.icon
                const isActive = currentTool === tool.tool

                return (
                    <div key={tool.id} className="relative group">
                        <Button
                            variant={isActive ? 'default' : 'ghost'}
                            size="icon"
                            onClick={() => {
                                if (tool.tool === 'delete') {
                                    deleteSelected()
                                } else {
                                    setTool(tool.tool)
                                }
                            }}
                            className={isActive ? 'bg-primary text-primary-foreground' : ''}
                            title={`${tool.name} (${tool.shortcut})`}
                        >
                            <Icon className="w-5 h-5" />
                        </Button>

                        {/* Tooltip */}
                        <div className="absolute left-full ml-2 px-2 py-1 bg-popover text-popover-foreground text-xs rounded-md shadow-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                            {tool.name}
                            <span className="text-muted-foreground ml-2">{tool.shortcut}</span>
                        </div>
                    </div>
                )
            })}

            <Separator className="my-2 w-8" />

            {/* Building Tools */}
            <div className="text-[10px] font-semibold text-muted-foreground mb-2 px-1 text-center">
                BUILD
            </div>

            {buildingTools.map((tool) => {
                const Icon = tool.icon
                const isActive = currentTool === tool.tool

                return (
                    <div key={tool.id} className="relative group">
                        <Button
                            variant={isActive ? 'default' : 'ghost'}
                            size="icon"
                            onClick={() => setTool(tool.tool)}
                            className={isActive ? 'bg-primary text-primary-foreground' : ''}
                            title={`${tool.name} (${tool.shortcut})`}
                        >
                            <Icon className="w-5 h-5" />
                        </Button>

                        {/* Tooltip */}
                        <div className="absolute left-full ml-2 px-2 py-1 bg-popover text-popover-foreground text-xs rounded-md shadow-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                            {tool.name}
                            <span className="text-muted-foreground ml-2">{tool.shortcut}</span>
                        </div>
                    </div>
                )
            })}

            <Separator className="my-2 w-8" />

            {/* Furniture Library Toggle */}
            <div className="relative group">
                <Button
                    variant={activeSidePanel === 'library' ? 'default' : 'ghost'}
                    size="icon"
                    onClick={handleFurnitureClick}
                    className={activeSidePanel === 'library' ? 'bg-primary text-primary-foreground' : ''}
                    title="Furniture Library (F)"
                >
                    <Armchair className="w-5 h-5" />
                </Button>
                <div className="absolute left-full ml-2 px-2 py-1 bg-popover text-popover-foreground text-xs rounded-md shadow-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                    Furniture Library
                    <span className="text-muted-foreground ml-2">F</span>
                </div>
            </div>

            {/* Material Library Toggle */}
            <div className="relative group">
                <Button
                    variant={activeSidePanel === 'materials' ? 'default' : 'ghost'}
                    size="icon"
                    onClick={() => setActiveSidePanel(activeSidePanel === 'materials' ? 'none' : 'materials')}
                    className={activeSidePanel === 'materials' ? 'bg-primary text-primary-foreground' : ''}
                    title="Material Library (M)"
                >
                    <Palette className="w-5 h-5" />
                </Button>
                <div className="absolute left-full ml-2 px-2 py-1 bg-popover text-popover-foreground text-xs rounded-md shadow-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                    Material Library
                    <span className="text-muted-foreground ml-2">M</span>
                </div>
            </div>

            {/* AI Assist Toggle */}
            <div className="relative group">
                <Button
                    variant={activeSidePanel === 'ai-assist' ? 'default' : 'ghost'}
                    size="icon"
                    onClick={() => setActiveSidePanel(activeSidePanel === 'ai-assist' ? 'none' : 'ai-assist')}
                    className={activeSidePanel === 'ai-assist' ? 'bg-primary text-primary-foreground' : ''}
                    title="AI Assistant"
                >
                    <Sparkles className="w-5 h-5" />
                </Button>
                <div className="absolute left-full ml-2 px-2 py-1 bg-popover text-popover-foreground text-xs rounded-md shadow-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                    AI Assistant
                </div>
            </div>

            <Separator className="my-2 w-8" />

            {/* Quick Add Buttons */}
            <div className="text-[10px] font-semibold text-muted-foreground mb-2 px-1 text-center">
                QUICK
            </div>

            <div className="relative group">
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleAddQuick('wall')}
                    title="Add Wall"
                >
                    <Plus className="w-4 h-4" />
                </Button>
                <div className="absolute left-full ml-2 px-2 py-1 bg-popover text-popover-foreground text-xs rounded-md shadow-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                    Add Wall
                </div>
            </div>

            <div className="relative group">
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleAddQuick('room')}
                    title="Add Room"
                >
                    <Home className="w-4 h-4" />
                </Button>
                <div className="absolute left-full ml-2 px-2 py-1 bg-popover text-popover-foreground text-xs rounded-md shadow-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                    Add Room
                </div>
            </div>
        </div>
    )
}
