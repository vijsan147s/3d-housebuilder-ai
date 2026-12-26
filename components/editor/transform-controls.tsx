import { useEffect } from 'react'
import { TransformControls as DreiTransformControls } from '@react-three/drei'
import { useEditorStore } from '@/lib/stores/editor-store'
import { Object3D } from 'three'

/**
 * TransformControls component that syncs gizmo actions with Zustand store.
 * It supports move, rotate, and scale modes based on `currentTool`.
 */
export function TransformControls() {
    const currentTool = useEditorStore((s) => s.currentTool)
    const selectedIds = useEditorStore((s) =>
        s.selectedObjectIds.length > 0 ? s.selectedObjectIds : s.selectedObjectId ? [s.selectedObjectId] : []
    )
    const objects = useEditorStore((s) => s.objects)
    const updateObject = useEditorStore((s) => s.updateObject)
    const setTool = useEditorStore((s) => s.setTool)

    // Find the first selected object to attach the gizmo.
    const targetObject = objects.find((obj) => selectedIds.includes(obj.id))

    // Convert our EditorObject to a Three.js Object3D for the gizmo.
    // We'll use a dummy Object3D that mirrors the object's transform.
    const dummy = new Object3D()
    if (targetObject) {
        dummy.position.set(...targetObject.position)
        dummy.rotation.set(...targetObject.rotation)
        dummy.scale.set(...targetObject.scale)
    }

    // Sync changes back to store when gizmo moves.
    const onObjectChange = () => {
        if (!targetObject) return
        const { position, rotation, scale } = dummy
        updateObject(targetObject.id, {
            position: [position.x, position.y, position.z],
            rotation: [rotation.x, rotation.y, rotation.z],
            scale: [scale.x, scale.y, scale.z],
        })
    }

    // When the tool changes, reset to appropriate mode.
    const mode =
        currentTool === 'move'
            ? 'translate'
            : currentTool === 'rotate'
                ? 'rotate'
                : currentTool === 'scale'
                    ? 'scale'
                    : null

    // Effect to set mode on the Drei control.
    useEffect(() => {
        // No gizmo needed for non-transform tools.
        if (!mode) return
        // The Drei component will handle mode internally via prop.
    }, [mode])

    if (!targetObject || !mode) return null

    return (
        <DreiTransformControls
            object={dummy}
            mode={mode as 'translate' | 'rotate' | 'scale'}
            onMouseUp={onObjectChange}
        // Optional: enable snapping based on store settings.
        // snap={[gridSize, gridSize, gridSize]}
        />
    )
}
