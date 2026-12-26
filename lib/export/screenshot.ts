/**
 * Screenshot Export Utility
 * Captures the 3D canvas and downloads as PNG
 */

export interface ScreenshotOptions {
    width?: number
    height?: number
    quality?: number
    filename?: string
    addWatermark?: boolean
}

/**
 * Capture screenshot from Three.js canvas
 */
export async function captureScreenshot(
    canvas: HTMLCanvasElement,
    options: ScreenshotOptions = {}
): Promise<Blob> {
    const {
        width = canvas.width,
        height = canvas.height,
        quality = 0.95,
    } = options

    // Create a new canvas at desired resolution
    const exportCanvas = document.createElement('canvas')
    exportCanvas.width = width
    exportCanvas.height = height
    const ctx = exportCanvas.getContext('2d')

    if (!ctx) {
        throw new Error('Failed to get canvas context')
    }

    // Draw the original canvas scaled to new size
    ctx.drawImage(canvas, 0, 0, width, height)

    // Convert to blob
    return new Promise((resolve, reject) => {
        exportCanvas.toBlob(
            (blob) => {
                if (blob) {
                    resolve(blob)
                } else {
                    reject(new Error('Failed to create blob'))
                }
            },
            'image/png',
            quality
        )
    })
}

/**
 * Add watermark to canvas
 */
export function addWatermark(
    canvas: HTMLCanvasElement,
    text: string = 'Created with 3D HouseBuilder AI'
): void {
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Save current context
    ctx.save()

    // Configure watermark style
    const fontSize = Math.max(canvas.width / 40, 16)
    ctx.font = `${fontSize}px Inter, sans-serif`
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)'
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)'
    ctx.lineWidth = 2
    ctx.textAlign = 'center'
    ctx.textBaseline = 'bottom'

    // Position at bottom center
    const x = canvas.width / 2
    const y = canvas.height - 20

    // Draw watermark with stroke and fill
    ctx.strokeText(text, x, y)
    ctx.fillText(text, x, y)

    // Restore context
    ctx.restore()
}

/**
 * Download blob as file
 */
export function downloadBlob(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
}

/**
 * Main screenshot export function
 */
export async function exportScreenshot(
    canvas: HTMLCanvasElement,
    options: ScreenshotOptions = {}
): Promise<void> {
    const {
        filename = `housebuilder-${Date.now()}.png`,
        addWatermark: shouldWatermark = false,
    } = options

    try {
        // Create a copy of canvas for watermarking
        const exportCanvas = document.createElement('canvas')
        exportCanvas.width = options.width || canvas.width
        exportCanvas.height = options.height || canvas.height
        const ctx = exportCanvas.getContext('2d')

        if (!ctx) {
            throw new Error('Failed to get canvas context')
        }

        // Draw original canvas
        ctx.drawImage(canvas, 0, 0, exportCanvas.width, exportCanvas.height)

        // Add watermark if needed
        if (shouldWatermark) {
            addWatermark(exportCanvas)
        }

        // Convert to blob and download
        const blob = await new Promise<Blob>((resolve, reject) => {
            exportCanvas.toBlob(
                (blob) => {
                    if (blob) resolve(blob)
                    else reject(new Error('Failed to create blob'))
                },
                'image/png',
                options.quality || 0.95
            )
        })

        downloadBlob(blob, filename)
    } catch (error) {
        console.error('Screenshot export error:', error)
        throw error
    }
}

/**
 * Predefined resolution presets
 */
export const RESOLUTION_PRESETS = {
    HD: { width: 1280, height: 720, label: 'HD (720p)' },
    FHD: { width: 1920, height: 1080, label: 'Full HD (1080p)' },
    '4K': { width: 3840, height: 2160, label: '4K (2160p)' },
    '6K': { width: 6144, height: 3160, label: '6K (Enterprise)' },
} as const

export type ResolutionPreset = keyof typeof RESOLUTION_PRESETS
