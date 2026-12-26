'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { Camera, Box, Download, Loader2, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'
import { RESOLUTION_PRESETS, ResolutionPreset, exportScreenshot } from '@/lib/export/screenshot'
import { exportToGLB, formatBytes, estimateSceneSize } from '@/lib/export/gltf-exporter'
import type * as THREE from 'three'

interface ExportDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    canvas: HTMLCanvasElement | null
    scene: THREE.Scene | null
    userTier?: 'free' | 'pro' | 'enterprise'
}

export function ExportDialog({ open, onOpenChange, canvas, scene, userTier = 'free' }: ExportDialogProps) {
    const [isExporting, setIsExporting] = useState(false)
    const [selectedResolution, setSelectedResolution] = useState<ResolutionPreset>('FHD')
    const [estimatedSize, setEstimatedSize] = useState<number>(0)

    const handleScreenshotExport = async () => {
        if (!canvas) {
            toast.error('Canvas not available')
            return
        }

        setIsExporting(true)
        try {
            const preset = RESOLUTION_PRESETS[selectedResolution]
            const shouldWatermark = userTier === 'free'

            await exportScreenshot(canvas, {
                width: preset.width,
                height: preset.height,
                filename: `house-design-${Date.now()}.png`,
                addWatermark: shouldWatermark,
            })

            toast.success('Screenshot exported successfully!')
            onOpenChange(false)
        } catch (error) {
            toast.error('Failed to export screenshot')
            console.error(error)
        } finally {
            setIsExporting(false)
        }
    }

    const handleGLBExport = async () => {
        if (!scene) {
            toast.error('Scene not available')
            return
        }

        setIsExporting(true)
        try {
            await exportToGLB(scene, {
                filename: `house-model-${Date.now()}.glb`,
                binary: true,
                embedImages: true,
            })

            toast.success('3D model exported successfully!')
            onOpenChange(false)
        } catch (error) {
            toast.error('Failed to export 3D model')
            console.error(error)
        } finally {
            setIsExporting(false)
        }
    }

    // Estimate GLB file size when scene changes
    const handleEstimateSize = () => {
        if (scene) {
            const size = estimateSceneSize(scene)
            setEstimatedSize(size)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>Export Design</DialogTitle>
                    <DialogDescription>
                        Download your 3D house design as an image or 3D model
                    </DialogDescription>
                </DialogHeader>

                <Tabs defaultValue="screenshot" className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="screenshot">
                            <Camera className="w-4 h-4 mr-2" />
                            Screenshot
                        </TabsTrigger>
                        <TabsTrigger value="model">
                            <Box className="w-4 h-4 mr-2" />
                            3D Model
                        </TabsTrigger>
                    </TabsList>

                    {/* Screenshot Tab */}
                    <TabsContent value="screenshot" className="space-y-4">
                        <div className="space-y-2">
                            <Label>Resolution</Label>
                            <Select value={selectedResolution} onValueChange={(v) => setSelectedResolution(v as ResolutionPreset)}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="HD">{RESOLUTION_PRESETS.HD.label}</SelectItem>
                                    <SelectItem value="FHD">{RESOLUTION_PRESETS.FHD.label}</SelectItem>
                                    <SelectItem value="4K">{RESOLUTION_PRESETS['4K'].label}</SelectItem>
                                    {userTier === 'enterprise' && (
                                        <SelectItem value="6K">{RESOLUTION_PRESETS['6K'].label}</SelectItem>
                                    )}
                                </SelectContent>
                            </Select>
                        </div>

                        <Separator />

                        <div className="space-y-2">
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground">Format</span>
                                <span className="font-medium">PNG</span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground">Dimensions</span>
                                <span className="font-medium">
                                    {RESOLUTION_PRESETS[selectedResolution].width} x {RESOLUTION_PRESETS[selectedResolution].height}
                                </span>
                            </div>
                        </div>

                        {userTier === 'free' && (
                            <div className="flex items-start gap-2 p-3 bg-muted/50 rounded-md">
                                <AlertCircle className="w-4 h-4 text-muted-foreground mt-0.5" />
                                <div className="text-sm text-muted-foreground">
                                    <strong>Free Tier:</strong> Exports will include a watermark. Upgrade to Pro for watermark-free exports.
                                </div>
                            </div>
                        )}

                        <Button onClick={handleScreenshotExport} disabled={isExporting || !canvas} className="w-full">
                            {isExporting ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Exporting...
                                </>
                            ) : (
                                <>
                                    <Download className="w-4 h-4 mr-2" />
                                    Export Screenshot
                                </>
                            )}
                        </Button>
                    </TabsContent>

                    {/* 3D Model Tab */}
                    <TabsContent value="model" className="space-y-4">
                        <div className="space-y-2">
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground">Format</span>
                                <Badge variant="secondary">GLB (Binary)</Badge>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground">Estimated Size</span>
                                <span className="font-medium">
                                    {estimatedSize > 0 ? formatBytes(estimatedSize) : 'Calculating...'}
                                </span>
                            </div>
                        </div>

                        <Separator />

                        <div className="space-y-2">
                            <Label>Export Options</Label>
                            <ul className="text-sm space-y-1 text-muted-foreground">
                                <li>✓ All geometry and materials</li>
                                <li>✓ Embedded textures</li>
                                <li>✓ Optimized for web viewers</li>
                                <li>✓ Compatible with Blender, Sketchup</li>
                            </ul>
                        </div>

                        {scene && estimatedSize === 0 && (
                            <Button variant="outline" onClick={handleEstimateSize} className="w-full">
                                Estimate File Size
                            </Button>
                        )}

                        <Button onClick={handleGLBExport} disabled={isExporting || !scene} className="w-full">
                            {isExporting ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Exporting...
                                </>
                            ) : (
                                <>
                                    <Download className="w-4 h-4 mr-2" />
                                    Export 3D Model
                                </>
                            )}
                        </Button>
                    </TabsContent>
                </Tabs>
            </DialogContent>
        </Dialog>
    )
}
