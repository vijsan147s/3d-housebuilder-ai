'use client'

import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { useEditorStore } from '@/lib/stores/editor-store'
import { nanoid } from 'nanoid'
import {
    Armchair,
    Bed,
    Lamp,
    Sofa,
    Tv,
    Utensils,
    Flower2,
    DoorOpen,
    AppWindow,
    Library,
    Box,
    Monitor,
    Refrigerator,
    ChefHat
} from 'lucide-react'

const FURNITURE_CATEGORIES = [
    {
        id: 'living',
        name: 'Living Room',
        icon: Sofa,
        items: [
            { name: 'Modern Sofa', type: 'furniture', scale: [2.5, 1, 1], color: '#3b82f6', price: 0 },
            { name: 'Leather Sofa', type: 'furniture', scale: [2.4, 1, 1], color: '#78350f', price: 0 },
            { name: 'Coffee Table', type: 'furniture', scale: [1.2, 0.5, 0.8], color: '#a16207', price: 0 },
            { name: 'Glass Table', type: 'furniture', scale: [1.0, 0.4, 1.0], color: '#94a3b8', price: 0 },
            { name: 'TV Stand', type: 'furniture', scale: [2, 0.6, 0.5], color: '#1f2937', price: 0 },
            { name: 'Wall TV', type: 'furniture', scale: [1.8, 1.0, 0.1], color: '#000000', price: 0 },
            { name: 'Armchair', type: 'furniture', scale: [1, 1, 1], color: '#ef4444', price: 0 },
            { name: 'Bookshelf', type: 'furniture', scale: [1.2, 2.2, 0.4], color: '#7c2d12', price: 0 },
        ]
    },
    {
        id: 'bedroom',
        name: 'Bedroom',
        icon: Bed,
        items: [
            { name: 'King Bed', type: 'furniture', scale: [2, 0.6, 2.2], color: '#ffffff', price: 0 },
            { name: 'Queen Bed', type: 'furniture', scale: [1.6, 0.6, 2.1], color: '#f3f4f6', price: 0 },
            { name: 'Single Bed', type: 'furniture', scale: [1.0, 0.6, 2.0], color: '#e5e7eb', price: 0 },
            { name: 'Nightstand', type: 'furniture', scale: [0.5, 0.6, 0.5], color: '#a16207', price: 0 },
            { name: 'Wardrobe', type: 'furniture', scale: [1.5, 2.2, 0.6], color: '#4b5563', price: 0 },
            { name: 'Dresser', type: 'furniture', scale: [1.4, 0.9, 0.5], color: '#9ca3af', price: 0 },
        ]
    },
    {
        id: 'kitchen',
        name: 'Kitchen',
        icon: Utensils,
        items: [
            { name: 'Dining Table', type: 'furniture', scale: [2, 0.8, 1], color: '#a16207', price: 0 },
            { name: 'Round Table', type: 'furniture', scale: [1.2, 0.8, 1.2], color: '#d97706', price: 0 },
            { name: 'Chair', type: 'furniture', scale: [0.5, 1, 0.5], color: '#3b82f6', price: 0 },
            { name: 'Stool', type: 'furniture', scale: [0.4, 0.7, 0.4], color: '#4b5563', price: 0 },
            { name: 'Cabinet', type: 'furniture', scale: [0.6, 2, 0.6], color: '#e5e7eb', price: 0 },
            { name: 'Fridge', type: 'furniture', scale: [0.9, 1.8, 0.8], color: '#94a3b8', price: 0 },
            { name: 'Stove', type: 'furniture', scale: [0.8, 0.9, 0.7], color: '#1f2937', price: 0 },
        ]
    },
    {
        id: 'office',
        name: 'Office',
        icon: Monitor,
        items: [
            { name: 'Office Desk', type: 'furniture', scale: [1.6, 0.75, 0.8], color: '#f59e0b', price: 0 },
            { name: 'Office Chair', type: 'furniture', scale: [0.7, 1.2, 0.7], color: '#1e293b', price: 0 },
            { name: 'Filing Cabinet', type: 'furniture', scale: [0.5, 1.2, 0.6], color: '#64748b', price: 0 },
            { name: 'Whiteboard', type: 'furniture', scale: [1.5, 1.0, 0.1], color: '#ffffff', price: 0 },
        ]
    },
    {
        id: 'decor',
        name: 'Decor',
        icon: Flower2,
        items: [
            { name: 'Floor Lamp', type: 'furniture', scale: [0.4, 1.8, 0.4], color: '#f59e0b', price: 0 },
            { name: 'Table Lamp', type: 'furniture', scale: [0.3, 0.5, 0.3], color: '#fcd34d', price: 0 },
            { name: 'Large Plant', type: 'furniture', scale: [0.6, 1.5, 0.6], color: '#22c55e', price: 0 },
            { name: 'Small Plant', type: 'furniture', scale: [0.3, 0.4, 0.3], color: '#4ade80', price: 0 },
            { name: 'Rug', type: 'furniture', scale: [2, 0.02, 3], color: '#fca5a5', price: 0 },
            { name: 'Mirror', type: 'furniture', scale: [0.8, 1.2, 0.05], color: '#bae6fd', price: 0 },
        ]
    },
    {
        id: 'structure',
        name: 'Structure',
        icon: DoorOpen,
        items: [
            { name: 'Standard Door', type: 'door', scale: [1, 2.2, 0.2], color: '#7c2d12', price: 0 },
            { name: 'Glass Door', type: 'door', scale: [1, 2.2, 0.1], color: '#60a5fa', price: 0 },
            { name: 'Window', type: 'window', scale: [1.2, 1.2, 0.2], color: '#93c5fd', price: 0 },
            { name: 'Large Window', type: 'window', scale: [2.0, 1.5, 0.2], color: '#bfdbfe', price: 0 },
        ]
    }
] as const

type FurnitureItem = typeof FURNITURE_CATEGORIES[number]['items'][number]

export function FurnitureLibrary() {
    const addObject = useEditorStore((state) => state.addObject)

    const handleAddItem = (item: FurnitureItem) => {
        addObject({
            id: nanoid(),
            type: item.type,
            position: [0, item.scale[1] / 2, 0], // Place on floor
            rotation: [0, 0, 0],
            scale: [...item.scale] as [number, number, number],
            color: item.color,
            metadata: {
                name: item.name,
                category: 'furniture'
            }
        })
    }

    const handleDragStart = (e: React.DragEvent, item: FurnitureItem) => {
        e.dataTransfer.setData('application/json', JSON.stringify(item))
        e.dataTransfer.effectAllowed = 'copy'

        // Create a drag image
        const dragIcon = document.createElement('div')
        dragIcon.style.width = '50px'
        dragIcon.style.height = '50px'
        dragIcon.style.backgroundColor = item.color
        dragIcon.style.borderRadius = '4px'
        dragIcon.style.position = 'absolute'
        dragIcon.style.top = '-1000px'
        document.body.appendChild(dragIcon)
        e.dataTransfer.setDragImage(dragIcon, 25, 25)
        setTimeout(() => document.body.removeChild(dragIcon), 0)
    }

    return (
        <div className="h-full flex flex-col w-full">
            <div className="p-4 border-b border-border">
                <h3 className="font-semibold">Asset Library</h3>
                <p className="text-xs text-muted-foreground">Drag and drop items to scene</p>
            </div>

            <Tabs defaultValue="living" className="flex-1 flex flex-col overflow-hidden">
                <div className="px-4 pt-2">
                    <TabsList className="w-full justify-start overflow-x-auto no-scrollbar h-auto py-2 gap-2 bg-transparent">
                        {FURNITURE_CATEGORIES.map((cat) => {
                            const Icon = cat.icon
                            return (
                                <TabsTrigger
                                    key={cat.id}
                                    value={cat.id}
                                    className="flex gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                                >
                                    <Icon className="w-4 h-4" />
                                    {cat.name}
                                </TabsTrigger>
                            )
                        })}
                    </TabsList>
                </div>

                {FURNITURE_CATEGORIES.map((cat) => (
                    <TabsContent key={cat.id} value={cat.id} className="flex-1 p-0 m-0 overflow-hidden">
                        <ScrollArea className="h-full">
                            <div className="grid grid-cols-2 gap-3 p-4">
                                {cat.items.map((item, i) => (
                                    <div
                                        key={i}
                                        draggable
                                        onDragStart={(e) => handleDragStart(e, item)}
                                        onClick={() => handleAddItem(item)}
                                        className="group relative flex flex-col gap-2 p-3 rounded-lg border border-border bg-card hover:border-primary hover:bg-primary/5 cursor-grab active:cursor-grabbing transition-all"
                                    >
                                        <div
                                            className="w-full aspect-square rounded-md shadow-sm flex items-center justify-center text-white/50"
                                            style={{ backgroundColor: item.color }}
                                        >
                                            {/* Placeholder for 3D preview thumbnail */}
                                            <Box className="w-8 h-8 opacity-50" />
                                        </div>
                                        <div className="text-center">
                                            <div className="text-xs font-medium truncate w-full">{item.name}</div>
                                            <div className="text-[10px] text-muted-foreground">Free</div>
                                        </div>

                                        {/* Hover indicator */}
                                        <div className="absolute inset-0 border-2 border-primary rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity" />
                                    </div>
                                ))}
                            </div>
                        </ScrollArea>
                    </TabsContent>
                ))}
            </Tabs>
        </div>
    )
}
