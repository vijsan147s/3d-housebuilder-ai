'use client'

import { useState, useEffect, useRef } from 'react'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useEditorStore } from '@/lib/stores/editor-store'
import { nanoid } from 'nanoid'
import { getRaycastIntersection } from '@/lib/utils/raycast'

export function WallBuilder() {
    const { camera, gl, scene } = useThree()
    const [startPoint, setStartPoint] = useState<THREE.Vector3 | null>(null)
    const [endPoint, setEndPoint] = useState<THREE.Vector3 | null>(null)
    const [isDragging, setIsDragging] = useState(false)

    const currentTool = useEditorStore((state) => state.currentTool)
    const addObject = useEditorStore((state) => state.addObject)
    const gridSize = useEditorStore((state) => state.gridSize)
    const snapToGrid = useEditorStore((state) => state.snapToGrid)

    const getIntersection = (e: MouseEvent) => {
        return getRaycastIntersection(e.clientX, e.clientY, camera, gl, snapToGrid, gridSize)
    }

    // Use refs to access latest state in event handlers without triggering re-renders of the effect
    const stateRef = useRef({
        isDragging: false,
        startPoint: null as THREE.Vector3 | null,
        endPoint: null as THREE.Vector3 | null
    })

    // Update refs when state changes
    useEffect(() => {
        stateRef.current.isDragging = isDragging
        stateRef.current.startPoint = startPoint
        stateRef.current.endPoint = endPoint
    }, [isDragging, startPoint, endPoint])

    useEffect(() => {
        if (currentTool !== 'wall') return

        const handleMouseDown = (e: MouseEvent) => {
            if (e.button !== 0) return // Only left click
            if ((e.target as HTMLElement).closest('.glass-panel')) return

            const point = getIntersection(e)
            if (point) {
                setIsDragging(true)
                setStartPoint(point)
                setEndPoint(point)
            }
        }

        const handleMouseMove = (e: MouseEvent) => {
            if (!stateRef.current.isDragging || !stateRef.current.startPoint) return

            const point = getIntersection(e)
            if (point) {
                setEndPoint(point)
            }
        }

        const handleMouseUp = (e: MouseEvent) => {
            if (!stateRef.current.isDragging || !stateRef.current.startPoint || !stateRef.current.endPoint) return

            // Create wall
            const center = new THREE.Vector3()
                .addVectors(stateRef.current.startPoint, stateRef.current.endPoint)
                .multiplyScalar(0.5)

            const length = stateRef.current.startPoint.distanceTo(stateRef.current.endPoint)

            if (length > 0.1) { // Minimum length
                const angle = Math.atan2(stateRef.current.endPoint.x - stateRef.current.startPoint.x, stateRef.current.endPoint.z - stateRef.current.startPoint.z)

                addObject({
                    id: nanoid(),
                    type: 'wall',
                    position: [center.x, 1.5, center.z], // Height 3m, so center y is 1.5
                    rotation: [0, angle, 0],
                    scale: [0.2, 3, length], // Thickness 0.2m, Height 3m
                    color: '#e5e7eb',
                    metadata: {
                        name: 'Wall',
                        category: 'structure'
                    }
                })
            }

            setIsDragging(false)
            setStartPoint(null)
            setEndPoint(null)
        }

        const canvas = gl.domElement
        canvas.addEventListener('mousedown', handleMouseDown)
        window.addEventListener('mousemove', handleMouseMove)
        window.addEventListener('mouseup', handleMouseUp)

        return () => {
            canvas.removeEventListener('mousedown', handleMouseDown)
            window.removeEventListener('mousemove', handleMouseMove)
            window.removeEventListener('mouseup', handleMouseUp)
        }
    }, [currentTool, camera, gl, addObject, snapToGrid, gridSize]) // Removed state dependencies

    if (!isDragging || !startPoint || !endPoint) return null

    // Render preview wall
    const center = new THREE.Vector3()
        .addVectors(startPoint, endPoint)
        .multiplyScalar(0.5)

    const length = startPoint.distanceTo(endPoint)
    const angle = Math.atan2(endPoint.x - startPoint.x, endPoint.z - startPoint.z)

    return (
        <group>
            {/* Start Point Indicator */}
            <mesh position={[startPoint.x, 0.05, startPoint.z]}>
                <cylinderGeometry args={[0.1, 0.1, 0.1, 16]} />
                <meshStandardMaterial color="#3b82f6" />
            </mesh>

            {/* Preview Wall */}
            <mesh position={[center.x, 1.5, center.z]} rotation={[0, angle, 0]}>
                <boxGeometry args={[0.2, 3, length]} />
                <meshStandardMaterial color="#60a5fa" transparent opacity={0.5} />
            </mesh>

            {/* Length Label (simplified as a 3D box for now) */}
            <mesh position={[center.x, 3.2, center.z]}>
                <boxGeometry args={[0.5, 0.2, 0.1]} />
                <meshStandardMaterial color="#1e293b" />
            </mesh>
        </group>
    )
}
