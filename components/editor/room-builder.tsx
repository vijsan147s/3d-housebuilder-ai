'use client'

import { useState, useEffect, useRef } from 'react'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useEditorStore } from '@/lib/stores/editor-store'
import { nanoid } from 'nanoid'
import { Html } from '@react-three/drei'
import { getRaycastIntersection } from '@/lib/utils/raycast'

export function RoomBuilder() {
    const { camera, gl } = useThree()
    const [points, setPoints] = useState<THREE.Vector3[]>([])
    const [mousePos, setMousePos] = useState<THREE.Vector3 | null>(null)

    const currentTool = useEditorStore((state) => state.currentTool)
    const addObject = useEditorStore((state) => state.addObject)
    const gridSize = useEditorStore((state) => state.gridSize)
    const snapToGrid = useEditorStore((state) => state.snapToGrid)
    const setTool = useEditorStore((state) => state.setTool)

    const getIntersection = (e: MouseEvent) => {
        return getRaycastIntersection(e.clientX, e.clientY, camera, gl, snapToGrid, gridSize)
    }

    // Use ref for points to avoid effect re-renders
    const pointsRef = useRef<THREE.Vector3[]>([])

    // Sync ref with state
    useEffect(() => {
        pointsRef.current = points
    }, [points])

    useEffect(() => {
        if (currentTool !== 'room') {
            return
        }

        const handleClick = (e: MouseEvent) => {
            if (e.button !== 0) return
            if ((e.target as HTMLElement).closest('.glass-panel')) return

            const point = getIntersection(e)
            if (point) {
                setPoints((prev) => [...prev, point])
                // Update ref immediately for next click checks if needed, though state update will sync it
            }
        }

        const handleMouseMove = (e: MouseEvent) => {
            const point = getIntersection(e)
            if (point) {
                setMousePos(point)
            }
        }

        const handleDoubleClick = (e: MouseEvent) => {
            const currentPoints = pointsRef.current
            if (currentPoints.length < 3) return

            // Create room
            // Calculate center for position
            const center = new THREE.Vector3()
            currentPoints.forEach((p: THREE.Vector3) => center.add(p))
            center.divideScalar(currentPoints.length)

            // Adjust points relative to center
            const relativePoints = currentPoints.map((p: THREE.Vector3) => ({
                x: p.x - center.x,
                z: p.z - center.z
            }))

            addObject({
                id: nanoid(),
                type: 'room',
                position: [center.x, 0, center.z],
                rotation: [0, 0, 0],
                scale: [1, 1, 1],
                color: '#f3f4f6',
                metadata: {
                    name: 'Room',
                    category: 'structure',
                    points: relativePoints
                }
            })

            setPoints([])
            setTool('select')
        }

        const canvas = gl.domElement
        canvas.addEventListener('click', handleClick)
        canvas.addEventListener('dblclick', handleDoubleClick)
        window.addEventListener('mousemove', handleMouseMove)

        return () => {
            canvas.removeEventListener('click', handleClick)
            canvas.removeEventListener('dblclick', handleDoubleClick)
            window.removeEventListener('mousemove', handleMouseMove)
        }
    }, [currentTool, camera, gl, addObject, snapToGrid, gridSize, setTool]) // Removed points dependency

    if (currentTool !== 'room') return null

    return (
        <group>
            {/* Points */}
            {points.map((p, i) => (
                <mesh key={i} position={[p.x, 0.1, p.z]}>
                    <sphereGeometry args={[0.2]} />
                    <meshBasicMaterial color="#ef4444" />
                </mesh>
            ))}

            {/* Lines */}
            {points.length > 0 && mousePos && (
                <line>
                    <bufferGeometry>
                        <bufferAttribute
                            attach="attributes-position"
                            args={[new Float32Array([
                                ...points.flatMap(p => [p.x, 0.1, p.z]),
                                mousePos.x, 0.1, mousePos.z
                            ]), 3]}
                        />
                    </bufferGeometry>
                    <lineBasicMaterial color="#ef4444" linewidth={2} />
                </line>
            )}

            {/* Instructions */}
            <Html position={[0, 5, 0]} center pointerEvents="none">
                <div className="bg-background/80 backdrop-blur px-3 py-1 rounded-full border border-border text-xs">
                    Click to add points • Double-click to finish
                </div>
            </Html>
        </group>
    )
}
