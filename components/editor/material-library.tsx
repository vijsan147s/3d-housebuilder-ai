'use client'

import { useEditorStore } from '@/lib/stores/editor-store'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'
import { Palette } from 'lucide-react'

const materials = [
    { name: 'White Wall', color: '#e5e7eb', type: 'color' },
    { name: 'Grey Concrete', color: '#9ca3af', type: 'color' },
    { name: 'Dark Concrete', color: '#4b5563', type: 'color' },
    { name: 'Wood Floor', color: '#d97706', type: 'color' },
    { name: 'Dark Wood', color: '#78350f', type: 'color' },
    { name: 'Blue Paint', color: '#3b82f6', type: 'color' },
    { name: 'Green Paint', color: '#10b981', type: 'color' },
    { name: 'Red Paint', color: '#ef4444', type: 'color' },
    { name: 'Glass', color: '#93c5fd', type: 'transparent' },
] as const

type Material = typeof materials[number]

export function MaterialLibrary() {
    const selectedObjectId = useEditorStore((state) => state.selectedObjectId)
    const updateObject = useEditorStore((state) => state.updateObject)

    const applyMaterial = (material: Material) => {
        if (selectedObjectId) {
            updateObject(selectedObjectId, { color: material.color })
        }
    }

    return (
        <div className="h-full flex flex-col">
            <div className="p-4 border-b border-border">
                <h2 className="font-semibold flex items-center gap-2">
                    <Palette className="w-4 h-4" />
                    Materials
                </h2>
                <p className="text-xs text-muted-foreground mt-1">
                    Select an object and click a material to apply.
                </p>
            </div>
            <ScrollArea className="flex-1 p-4">
                <div className="grid grid-cols-2 gap-3">
                    {materials.map((material) => (
                        <Button
                            key={material.name}
                            variant="outline"
                            className="h-24 flex flex-col gap-2 p-2 hover:border-primary"
                            onClick={() => applyMaterial(material)}
                            disabled={!selectedObjectId}
                        >
                            <div
                                className="w-full flex-1 rounded-md border border-border"
                                style={{ backgroundColor: material.color, opacity: material.type === 'transparent' ? 0.5 : 1 }}
                            />
                            <span className="text-xs w-full truncate text-center">
                                {material.name}
                            </span>
                        </Button>
                    ))}
                </div>
            </ScrollArea>
        </div>
    )
}
