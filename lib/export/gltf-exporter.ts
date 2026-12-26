/**
 * GLB/GLTF Export Utility
 * Exports Three.js scenes to GLB format
 */

import * as THREE from 'three'
import { GLTFExporter } from 'three-stdlib'
import { downloadBlob } from './screenshot'

export interface GLBExportOptions {
    filename?: string
    binary?: boolean
    onlyVisible?: boolean
    embedImages?: boolean
    maxTextureSize?: number
}

interface TextureImageData {
    width: number
    height: number
}

/**
 * Export Three.js scene to GLB format
 */
export async function exportToGLB(
    scene: THREE.Scene,
    options: GLBExportOptions = {}
): Promise<void> {
    const {
        filename = `housebuilder-model-${Date.now()}.glb`,
        binary = true,
        onlyVisible = true,
        embedImages = true,
        maxTextureSize = 2048,
    } = options

    try {
        // Create exporter
        const exporter = new GLTFExporter()

        // Clone scene to avoid modifying original
        const sceneClone = scene.clone()

        // Remove export-incompatible objects
        sceneClone.traverse((object) => {
            // Remove helpers, grids, etc
            if (
                object instanceof THREE.GridHelper ||
                object instanceof THREE.AxesHelper ||
                object.name.includes('helper')
            ) {
                object.parent?.remove(object)
            }

            // Optimize textures
            if (object instanceof THREE.Mesh && object.material) {
                const materials = Array.isArray(object.material)
                    ? object.material
                    : [object.material]

                materials.forEach((mat) => {
                    if (mat instanceof THREE.MeshStandardMaterial) {
                        // Resize textures if needed
                        if (mat.map && mat.map.image) {
                            resizeTexture(mat.map, maxTextureSize)
                        }
                    }
                })
            }
        })

        // Export scene
        const gltfData = await new Promise<ArrayBuffer | object>((resolve, reject) => {
            exporter.parse(
                sceneClone,
                (result) => resolve(result),
                (error) => reject(error),
                {
                    binary,
                    onlyVisible,
                    embedImages,
                    maxTextureSize,
                }
            )
        })

        // Convert to blob and download
        let blob: Blob
        if (binary && gltfData instanceof ArrayBuffer) {
            blob = new Blob([gltfData], { type: 'model/gltf-binary' })
        } else {
            const json = JSON.stringify(gltfData, null, 2)
            blob = new Blob([json], { type: 'application/json' })
        }

        downloadBlob(blob, filename)
    } catch (error) {
        console.error('GLB export error:', error)
        throw error
    }
}

/**
 * Resize texture if it exceeds max size
 */
function resizeTexture(texture: THREE.Texture, maxSize: number): void {
    const image = texture.image as TextureImageData & CanvasImageSource
    if (!image || !image.width || !image.height) return

    const width = image.width
    const height = image.height

    if (width <= maxSize && height <= maxSize) return

    // Calculate new dimensions maintaining aspect ratio
    let newWidth = width
    let newHeight = height

    if (width > height) {
        if (width > maxSize) {
            newWidth = maxSize
            newHeight = Math.floor((height * maxSize) / width)
        }
    } else {
        if (height > maxSize) {
            newHeight = maxSize
            newWidth = Math.floor((width * maxSize) / height)
        }
    }

    // Create resized canvas
    const canvas = document.createElement('canvas')
    canvas.width = newWidth
    canvas.height = newHeight
    const ctx = canvas.getContext('2d')

    if (ctx) {
        ctx.drawImage(image, 0, 0, newWidth, newHeight)
        texture.image = canvas
        texture.needsUpdate = true
    }
}

/**
 * Get scene file size estimate
 */
export function estimateSceneSize(scene: THREE.Scene): number {
    let totalSize = 0

    scene.traverse((object) => {
        if (object instanceof THREE.Mesh && object.geometry) {
            // Estimate geometry size
            const positions = object.geometry.attributes.position
            if (positions) {
                totalSize += positions.array.byteLength
            }

            const normals = object.geometry.attributes.normal
            if (normals) {
                totalSize += normals.array.byteLength
            }

            const uvs = object.geometry.attributes.uv
            if (uvs) {
                totalSize += uvs.array.byteLength
            }

            // Estimate texture size
            if (object.material) {
                const materials = Array.isArray(object.material)
                    ? object.material
                    : [object.material]

                materials.forEach((mat) => {
                    if (mat instanceof THREE.MeshStandardMaterial && mat.map) {
                        const img = mat.map.image as TextureImageData
                        if (img && img.width && img.height) {
                            // Rough estimate: 4 bytes per pixel (RGBA)
                            totalSize += img.width * img.height * 4
                        }
                    }
                })
            }
        }
    })

    return totalSize
}

/**
 * Format bytes for display
 */
export function formatBytes(bytes: number): string {
    if (bytes === 0) return '0 Bytes'

    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}
