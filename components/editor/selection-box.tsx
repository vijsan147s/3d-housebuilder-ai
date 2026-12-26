'use client'

import { useState, useEffect, useRef } from 'react'
import { useThree } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { useEditorStore } from '@/lib/stores/editor-store'

export function SelectionBox() {
    const { gl, camera, scene } = useThree()
    const [isSelecting, setIsSelecting] = useState(false)
    const [startPoint, setStartPoint] = useState<{ x: number, y: number } | null>(null)
    const [endPoint, setEndPoint] = useState<{ x: number, y: number } | null>(null)
    const selectMultiple = useEditorStore((state) => state.selectMultiple)
    const currentTool = useEditorStore((state) => state.currentTool)

    // Use refs to access latest state in event handlers without triggering re-renders of the effect
    const stateRef = useRef({
        isSelecting: false,
        startPoint: null as { x: number, y: number } | null,
        endPoint: null as { x: number, y: number } | null
    })

    // Update refs when state changes
    useEffect(() => {
        stateRef.current.isSelecting = isSelecting
        stateRef.current.startPoint = startPoint
        stateRef.current.endPoint = endPoint
    }, [isSelecting, startPoint, endPoint])

    useEffect(() => {
        const handleMouseDown = (e: MouseEvent) => {
            // Only start selection if tool is 'select' and Shift is held
            // OR if we want to make it default behavior for select tool (let's use Shift for now to avoid conflict with OrbitControls)
            if (currentTool !== 'select' || !e.shiftKey) return

            // Ignore if clicking on UI elements
            if ((e.target as HTMLElement).closest('.glass-panel')) return

            setIsSelecting(true)
            setStartPoint({ x: e.clientX, y: e.clientY })
            setEndPoint({ x: e.clientX, y: e.clientY })
        }

        const handleMouseMove = (e: MouseEvent) => {
            if (!stateRef.current.isSelecting) return
            setEndPoint({ x: e.clientX, y: e.clientY })
        }

        const handleMouseUp = (e: MouseEvent) => {
            if (!stateRef.current.isSelecting || !stateRef.current.startPoint || !stateRef.current.endPoint) return

            setIsSelecting(false)

            // Calculate selection
            const rect = gl.domElement.getBoundingClientRect()

            // Convert screen coordinates to NDC (-1 to +1)
            const startX = ((stateRef.current.startPoint.x - rect.left) / rect.width) * 2 - 1
            const startY = -((stateRef.current.startPoint.y - rect.top) / rect.height) * 2 + 1
            const endX = ((stateRef.current.endPoint.x - rect.left) / rect.width) * 2 - 1
            const endY = -((stateRef.current.endPoint.y - rect.top) / rect.height) * 2 + 1

            const minX = Math.min(startX, endX)
            const maxX = Math.max(startX, endX)
            const minY = Math.min(startY, endY)
            const maxY = Math.max(startY, endY)

            // Create frustum
            const frustum = new THREE.Frustum()
            const matrix = new THREE.Matrix4().copy(camera.projectionMatrix).multiply(camera.matrixWorldInverse)
            frustum.setFromProjectionMatrix(matrix)

            // We need to check if objects are within the 2D selection rectangle
            const selectedIds: string[] = []

            scene.traverse((child) => {
                if (child.userData.isEditorObject) {
                    const position = new THREE.Vector3()
                    child.getWorldPosition(position)
                    position.project(camera)

                    if (
                        position.x >= minX &&
                        position.x <= maxX &&
                        position.y >= minY &&
                        position.y <= maxY
                    ) {
                        selectedIds.push(child.userData.id)
                    }
                }
            })

            if (selectedIds.length > 0) {
                selectMultiple(selectedIds)
            }

            setStartPoint(null)
            setEndPoint(null)
        }

        window.addEventListener('mousedown', handleMouseDown)
        window.addEventListener('mousemove', handleMouseMove)
        window.addEventListener('mouseup', handleMouseUp)

        return () => {
            window.removeEventListener('mousedown', handleMouseDown)
            window.removeEventListener('mousemove', handleMouseMove)
            window.removeEventListener('mouseup', handleMouseUp)
        }
    }, [gl, camera, scene, currentTool, selectMultiple]) // Removed state dependencies

    if (!isSelecting || !startPoint || !endPoint) return null

    // Calculate box dimensions for rendering
    const left = Math.min(startPoint.x, endPoint.x)
    const top = Math.min(startPoint.y, endPoint.y)
    const width = Math.abs(endPoint.x - startPoint.x)
    const height = Math.abs(endPoint.y - startPoint.y)

    return (
        <Html fullscreen style={{ pointerEvents: 'none' }}>
            <div
                style={{
                    position: 'absolute',
                    left: left,
                    top: top,
                    width: width,
                    height: height,
                    border: '1px solid #3b82f6',
                    backgroundColor: 'rgba(59, 130, 246, 0.2)',
                    pointerEvents: 'none',
                    zIndex: 100
                }}
            />
        </Html>
    )
}
