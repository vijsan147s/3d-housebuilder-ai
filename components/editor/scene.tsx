'use client'

import { Suspense, useEffect } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { OrbitControls, Grid, PerspectiveCamera, Sky, Environment, Stats } from '@react-three/drei'
import { useEditorStore, EditorObject } from '@/lib/stores/editor-store'
import { SceneObject } from './scene-object'
import { SelectionBox } from './selection-box'
import { WallBuilder } from './wall-builder'
import { RoomBuilder } from './room-builder'
import { Loading } from './loading'
import * as THREE from 'three'
import { nanoid } from 'nanoid'
import { getRaycastIntersection } from '@/lib/utils/raycast'

function DropHandler() {
    const { gl, camera } = useThree()
    const addObject = useEditorStore((state) => state.addObject)

    useEffect(() => {
        const handleDragOver = (e: DragEvent) => {
            e.preventDefault() // Necessary to allow dropping
            e.dataTransfer!.dropEffect = 'copy'
        }

        const handleDrop = (e: DragEvent) => {
            e.preventDefault()
            const data = e.dataTransfer?.getData('application/json')
            if (!data) return

            try {
                const item = JSON.parse(data)
                const target = getRaycastIntersection(e.clientX, e.clientY, camera, gl, true, 0.5)

                if (target) {
                    addObject({
                        id: nanoid(),
                        type: item.type,
                        position: [target.x, item.scale[1] / 2, target.z],
                        rotation: [0, 0, 0],
                        scale: item.scale,
                        color: item.color,
                        metadata: {
                            name: item.name,
                            category: 'furniture'
                        }
                    })
                }
            } catch (err) {
                console.error('Failed to parse drop data', err)
            }
        }

        const canvas = gl.domElement
        canvas.addEventListener('dragover', handleDragOver)
        canvas.addEventListener('drop', handleDrop)

        return () => {
            canvas.removeEventListener('dragover', handleDragOver)
            canvas.removeEventListener('drop', handleDrop)
        }
    }, [gl, camera, addObject])

    return null
}

export function EditorScene() {
    const objects = useEditorStore((state) => state.objects)
    const gridSize = useEditorStore((state) => state.gridSize)
    const selectedObjectId = useEditorStore((state) => state.selectedObjectId)
    const selectedObjectIds = useEditorStore((state) => state.selectedObjectIds)
    const selectObject = useEditorStore((state) => state.selectObject)

    return (
        <Canvas
            shadows
            className="w-full h-full"
            onPointerMissed={() => selectObject(null)}
        >
            <Suspense fallback={<Loading />}>
                <SelectionBox />
                <WallBuilder />
                <RoomBuilder />
                <DropHandler />

                {/* Camera */}
                <PerspectiveCamera makeDefault position={[15, 15, 15]} fov={50} />

                {/* Controls */}
                <OrbitControls
                    enableDamping
                    dampingFactor={0.05}
                    minDistance={5}
                    maxDistance={100}
                    maxPolarAngle={Math.PI / 2 - 0.1}
                    makeDefault
                />

                {/* Lighting */}
                <ambientLight intensity={0.4} />
                <directionalLight
                    position={[10, 20, 10]}
                    intensity={1.2}
                    castShadow
                    shadow-mapSize-width={2048}
                    shadow-mapSize-height={2048}
                    shadow-bias={-0.0001}
                />
                <Environment preset="city" />

                {/* Sky */}
                <Sky
                    distance={450000}
                    sunPosition={[10, 5, 10]}
                    inclination={0.6}
                    azimuth={0.25}
                />

                {/* Grid */}
                {gridSize > 0 && (
                    <Grid
                        args={[100, 100]}
                        cellSize={gridSize}
                        cellThickness={0.5}
                        cellColor="#6b7280"
                        sectionSize={5}
                        sectionThickness={1}
                        sectionColor="#9ca3af"
                        fadeDistance={50}
                        fadeStrength={1}
                        followCamera={false}
                        infiniteGrid
                    />
                )}

                {/* Ground Plane */}
                <mesh
                    rotation={[-Math.PI / 2, 0, 0]}
                    position={[0, -0.01, 0]}
                    receiveShadow
                >
                    <planeGeometry args={[100, 100]} />
                    <shadowMaterial transparent opacity={0.3} />
                </mesh>

                {/* Scene Objects */}
                {objects.map((object) => (
                    <SceneObject
                        key={object.id}
                        object={object}
                        isSelected={selectedObjectIds.includes(object.id) || object.id === selectedObjectId}
                    />
                ))}
            </Suspense>

            {/* Performance Stats (Dev only or toggleable) */}
            {process.env.NODE_ENV === 'development' && <Stats />}
        </Canvas>
    )
}
