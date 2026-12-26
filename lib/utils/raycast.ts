import * as THREE from 'three'

export function getRaycastIntersection(
    clientX: number,
    clientY: number,
    camera: THREE.Camera,
    gl: THREE.WebGLRenderer,
    snapToGrid: boolean = false,
    gridSize: number = 1
): THREE.Vector3 | null {
    const rect = gl.domElement.getBoundingClientRect()
    const x = ((clientX - rect.left) / rect.width) * 2 - 1
    const y = -((clientY - rect.top) / rect.height) * 2 + 1

    const raycaster = new THREE.Raycaster()
    raycaster.setFromCamera(new THREE.Vector2(x, y), camera)

    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
    const target = new THREE.Vector3()
    raycaster.ray.intersectPlane(plane, target)

    if (target) {
        if (snapToGrid && gridSize > 0) {
            target.x = Math.round(target.x / gridSize) * gridSize
            target.z = Math.round(target.z / gridSize) * gridSize
        }
        return target
    }

    return null
}
