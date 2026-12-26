'use client'

import { useRef, useMemo, useState } from 'react'
import { useFrame, ThreeEvent } from '@react-three/fiber'
import { TransformControls } from '@react-three/drei'
import { EditorObject, useEditorStore } from '@/lib/stores/editor-store'
import * as THREE from 'three'

interface SceneObjectProps {
    object: EditorObject
    isSelected: boolean
}

export function SceneObject({ object, isSelected }: SceneObjectProps) {
    const meshRef = useRef<THREE.Group | THREE.Mesh>(null)
    const [transformTarget, setTransformTarget] = useState<THREE.Object3D | null>(null)
    const selectObject = useEditorStore((state) => state.selectObject)
    const updateObject = useEditorStore((state) => state.updateObject)
    const currentTool = useEditorStore((state) => state.currentTool)
    const transformMode = useEditorStore((state) => state.transformMode)
    const snapToGrid = useEditorStore((state) => state.snapToGrid)
    const gridSize = useEditorStore((state) => state.gridSize)

    // Pulsing effect for selected objects (only if not using transform controls)
    useFrame((state) => {
        if (isSelected && meshRef.current && currentTool !== 'select') {
            const scale = 1 + Math.sin(state.clock.elapsedTime * 3) * 0.05
            meshRef.current.scale.setScalar(scale)
        }
    })

    const [isHovered, setIsHovered] = useState(false)

    const handleClick = (e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation()
        selectObject(object.id)
    }

    const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation()
        setIsHovered(true)
    }

    const handlePointerOut = () => {
        setIsHovered(false)
    }

    const handleTransformChange = () => {
        if (meshRef.current) {
            const { position, rotation, scale } = meshRef.current
            updateObject(object.id, {
                position: [position.x, position.y, position.z],
                rotation: [rotation.x, rotation.y, rotation.z],
                scale: [scale.x, scale.y, scale.z],
            })
        }
    }



    // Special case for room group which is returned directly from geometry memo if it's a group
    if (object.type === 'room' && object.metadata?.points) {
        return (
            <group
                ref={(node) => {
                    meshRef.current = node
                    setTransformTarget(node)
                }}
                position={object.position}
                rotation={object.rotation}
                onClick={handleClick}
                onPointerOver={handlePointerOver}
                onPointerOut={handlePointerOut}
                userData={{ isEditorObject: true, id: object.id }}
            >
                <ObjectGeometry object={object} />
            </group>
        )
    }

    const mesh = (
        <mesh
            ref={(node) => {
                meshRef.current = node
                setTransformTarget(node)
            }}
            position={object.position}
            rotation={object.rotation}
            onClick={handleClick}
            onPointerOver={handlePointerOver}
            onPointerOut={handlePointerOut}
            userData={{ isEditorObject: true, id: object.id }}
            castShadow
            receiveShadow
        >
            <ObjectGeometry object={object} />
            <ObjectMaterial object={object} isSelected={isSelected} isHovered={isHovered} currentTool={currentTool} />
        </mesh>
    )

    // Show transform controls for move/rotate/scale tools
    const showTransformControls = isSelected && (currentTool === 'move' || currentTool === 'rotate' || currentTool === 'scale')

    if (showTransformControls) {
        return (
            <TransformControls
                object={transformTarget as THREE.Object3D | undefined}
                mode={transformMode}
                onMouseUp={handleTransformChange}
                translationSnap={snapToGrid ? gridSize : undefined}
                rotationSnap={snapToGrid ? Math.PI / 4 : undefined}
                scaleSnap={snapToGrid ? 0.1 : undefined}
            >
                {mesh}
            </TransformControls>
        )
    }

    return mesh
}

function ObjectGeometry({ object }: { object: EditorObject }) {
    switch (object.type) {
        case 'wall':
            return (
                <boxGeometry args={[
                    object.scale[0] || 0.2,
                    object.scale[1] || 3,
                    object.scale[2] || 4
                ]} />
            )

        case 'room':
            if (object.metadata?.points && (object.metadata.points as Array<{ x: number; z: number }>).length > 2) {
                // Create shape from points
                const shape = new THREE.Shape()
                const points = object.metadata.points as Array<{ x: number; z: number }>
                shape.moveTo(points[0].x, points[0].z)
                for (let i = 1; i < points.length; i++) {
                    shape.lineTo(points[i].x, points[i].z)
                }
                shape.closePath()

                return (
                    <group>
                        {/* Floor */}
                        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                            <shapeGeometry args={[shape]} />
                            <meshStandardMaterial color="#e5e7eb" side={THREE.DoubleSide} />
                        </mesh>
                        {/* Walls (visual only for now, or use ExtrudeGeometry) */}
                        <mesh rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
                            <extrudeGeometry args={[shape, { depth: 3, bevelEnabled: false }]} />
                            <meshStandardMaterial color="#9ca3af" transparent opacity={0.5} side={THREE.DoubleSide} />
                        </mesh>
                    </group>
                )
            }
            return (
                <boxGeometry args={[
                    object.scale[0] || 4,
                    object.scale[1] || 0.1,
                    object.scale[2] || 4
                ]} />
            )

        case 'furniture':
            return <boxGeometry args={object.scale || [1, 1, 1]} />

        case 'window':
            return (
                <boxGeometry args={[
                    object.scale[0] || 0.1,
                    object.scale[1] || 1.5,
                    object.scale[2] || 2
                ]} />
            )

        case 'door':
            return (
                <boxGeometry args={[
                    object.scale[0] || 0.1,
                    object.scale[1] || 2.5,
                    object.scale[2] || 1
                ]} />
            )

        default:
            return <boxGeometry args={[1, 1, 1]} />
    }
}

function ObjectMaterial({ object, isSelected, isHovered, currentTool }: { object: EditorObject; isSelected: boolean; isHovered: boolean; currentTool: string }) {
    const getColor = () => {
        if (isSelected && currentTool !== 'select') return '#60a5fa' // Blue for selected (non-transform mode)
        if (object.color) return object.color

        // Default colors by type
        switch (object.type) {
            case 'wall':
                return '#e5e7eb'
            case 'room':
                return '#f3f4f6'
            case 'furniture':
                return '#8b5cf6'
            case 'window':
                return '#93c5fd'
            case 'door':
                return '#a78bfa'
            default:
                return '#9ca3af'
        }
    }

    return (
        <meshStandardMaterial
            color={getColor()}
            transparent={object.type === 'window'}
            opacity={object.type === 'window' ? 0.6 : 1}
            roughness={0.7}
            metalness={0.1}
            emissive={isSelected ? '#3b82f6' : isHovered ? '#64748b' : '#000000'}
            emissiveIntensity={isSelected ? 0.3 : isHovered ? 0.1 : 0}
        />
    )
}
