'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { useEditorStore } from '@/lib/stores/editor-store'
import { Trash2, Move, RotateCw, Maximize2, Palette } from 'lucide-react'

export function PropertiesPanel() {
    const selectedObjectId = useEditorStore((state) => state.selectedObjectId)
    const objects = useEditorStore((state) => state.objects)
    const updateObject = useEditorStore((state) => state.updateObject)
    const removeObject = useEditorStore((state) => state.removeObject)

    const selectedObject = objects.find((obj) => obj.id === selectedObjectId)

    if (!selectedObject) {
        return (
            <div className="w-80 bg-card border-l border-border p-4">
                <div className="text-center text-muted-foreground pt-8">
                    <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                        <Move className="w-8 h-8" />
                    </div>
                    <p className="text-sm">No object selected</p>
                    <p className="text-xs mt-2">Click on an object to edit its properties</p>
                </div>
            </div>
        )
    }

    const handlePositionChange = (axis: number, value: string) => {
        const newPosition = [...selectedObject.position] as [number, number, number]
        newPosition[axis] = parseFloat(value) || 0
        updateObject(selectedObject.id, { position: newPosition })
    }

    const handleRotationChange = (axis: number, value: string) => {
        const newRotation = [...selectedObject.rotation] as [number, number, number]
        newRotation[axis] = (parseFloat(value) || 0) * (Math.PI / 180) // Convert to radians
        updateObject(selectedObject.id, { rotation: newRotation })
    }

    const handleScaleChange = (axis: number, value: string) => {
        const newScale = [...selectedObject.scale] as [number, number, number]
        newScale[axis] = parseFloat(value) || 0.1
        updateObject(selectedObject.id, { scale: newScale })
    }

    return (
        <div className="w-80 bg-card border-l border-border overflow-y-auto">
            <div className="p-4 sticky top-0 bg-card border-b border-border z-10">
                <h3 className="font-semibold text-lg capitalize">{selectedObject.type}</h3>
                <p className="text-xs text-muted-foreground">ID: {selectedObject.id.slice(0, 8)}</p>
            </div>

            <div className="p-4 space-y-6">
                {/* Transform Section */}
                <div>
                    <div className="flex items-center gap-2 mb-3">
                        <Move className="w-4 h-4" />
                        <Label className="font-semibold">Position</Label>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                        <div>
                            <Label htmlFor="pos-x" className="text-xs text-muted-foreground">X</Label>
                            <Input
                                id="pos-x"
                                type="number"
                                step="0.1"
                                value={selectedObject.position[0].toFixed(2)}
                                onChange={(e) => handlePositionChange(0, e.target.value)}
                                className="h-8"
                            />
                        </div>
                        <div>
                            <Label htmlFor="pos-y" className="text-xs text-muted-foreground">Y</Label>
                            <Input
                                id="pos-y"
                                type="number"
                                step="0.1"
                                value={selectedObject.position[1].toFixed(2)}
                                onChange={(e) => handlePositionChange(1, e.target.value)}
                                className="h-8"
                            />
                        </div>
                        <div>
                            <Label htmlFor="pos-z" className="text-xs text-muted-foreground">Z</Label>
                            <Input
                                id="pos-z"
                                type="number"
                                step="0.1"
                                value={selectedObject.position[2].toFixed(2)}
                                onChange={(e) => handlePositionChange(2, e.target.value)}
                                className="h-8"
                            />
                        </div>
                    </div>
                </div>

                <Separator />

                {/* Rotation Section */}
                <div>
                    <div className="flex items-center gap-2 mb-3">
                        <RotateCw className="w-4 h-4" />
                        <Label className="font-semibold">Rotation (degrees)</Label>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                        <div>
                            <Label htmlFor="rot-x" className="text-xs text-muted-foreground">X</Label>
                            <Input
                                id="rot-x"
                                type="number"
                                step="5"
                                value={(selectedObject.rotation[0] * (180 / Math.PI)).toFixed(0)}
                                onChange={(e) => handleRotationChange(0, e.target.value)}
                                className="h-8"
                            />
                        </div>
                        <div>
                            <Label htmlFor="rot-y" className="text-xs text-muted-foreground">Y</Label>
                            <Input
                                id="rot-y"
                                type="number"
                                step="5"
                                value={(selectedObject.rotation[1] * (180 / Math.PI)).toFixed(0)}
                                onChange={(e) => handleRotationChange(1, e.target.value)}
                                className="h-8"
                            />
                        </div>
                        <div>
                            <Label htmlFor="rot-z" className="text-xs text-muted-foreground">Z</Label>
                            <Input
                                id="rot-z"
                                type="number"
                                step="5"
                                value={(selectedObject.rotation[2] * (180 / Math.PI)).toFixed(0)}
                                onChange={(e) => handleRotationChange(2, e.target.value)}
                                className="h-8"
                            />
                        </div>
                    </div>
                </div>

                <Separator />

                {/* Scale Section */}
                <div>
                    <div className="flex items-center gap-2 mb-3">
                        <Maximize2 className="w-4 h-4" />
                        <Label className="font-semibold">Scale (meters)</Label>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                        <div>
                            <Label htmlFor="scale-x" className="text-xs text-muted-foreground">Width</Label>
                            <Input
                                id="scale-x"
                                type="number"
                                step="0.1"
                                min="0.1"
                                value={selectedObject.scale[0].toFixed(2)}
                                onChange={(e) => handleScaleChange(0, e.target.value)}
                                className="h-8"
                            />
                        </div>
                        <div>
                            <Label htmlFor="scale-y" className="text-xs text-muted-foreground">Height</Label>
                            <Input
                                id="scale-y"
                                type="number"
                                step="0.1"
                                min="0.1"
                                value={selectedObject.scale[1].toFixed(2)}
                                onChange={(e) => handleScaleChange(1, e.target.value)}
                                className="h-8"
                            />
                        </div>
                        <div>
                            <Label htmlFor="scale-z" className="text-xs text-muted-foreground">Depth</Label>
                            <Input
                                id="scale-z"
                                type="number"
                                step="0.1"
                                min="0.1"
                                value={selectedObject.scale[2].toFixed(2)}
                                onChange={(e) => handleScaleChange(2, e.target.value)}
                                className="h-8"
                            />
                        </div>
                    </div>
                </div>

                <Separator />

                {/* Material Section */}
                <div>
                    <div className="flex items-center gap-2 mb-3">
                        <Palette className="w-4 h-4" />
                        <Label className="font-semibold">Material</Label>
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                        <div>
                            <Label htmlFor="color" className="text-xs text-muted-foreground">Color</Label>
                            <div className="flex gap-2">
                                <Input
                                    id="color"
                                    type="color"
                                    value={selectedObject.color || '#ffffff'}
                                    onChange={(e) => updateObject(selectedObject.id, { color: e.target.value })}
                                    className="h-8 w-12 p-1 cursor-pointer"
                                />
                                <Input
                                    type="text"
                                    value={selectedObject.color || '#ffffff'}
                                    onChange={(e) => updateObject(selectedObject.id, { color: e.target.value })}
                                    className="h-8 flex-1"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <Separator />

                {/* Actions */}
                <div>
                    <Button
                        variant="destructive"
                        size="sm"
                        className="w-full"
                        onClick={() => removeObject(selectedObject.id)}
                    >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete Object
                    </Button>
                </div>
            </div>
        </div>
    )
}
