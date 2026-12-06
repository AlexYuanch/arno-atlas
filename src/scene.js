import * as THREE from 'three'

export function mountObject(scene) {
  const group = new THREE.Group()
  group.add(scene)
  const box = new THREE.Box3()
  scene.updateMatrixWorld(true)
  scene.traverse((child) => {
    if (child.isMesh) box.expandByObject(child, true)
    if (child.isLine) child.visible = false
  })
  const size = box.getSize(new THREE.Vector3())
  const center = box.getCenter(new THREE.Vector3())
  const scale = 2 / Math.max(size.x, size.y, size.z)
  group.scale.setScalar(scale)
  group.position.copy(center).multiplyScalar(-scale)
  group.updateMatrixWorld(true)
  return group
}

export function lightScene(scene) {
  scene.add(new THREE.HemisphereLight(0xfff5e4, 0xc5cecb, 1.9))
  const sun = new THREE.DirectionalLight(0xfff8e9, 2.0)
  sun.position.set(-3, 6, 5)
  scene.add(sun)
}

export function frameObject(camera, group, direction, padding = 1.2) {
  const towards = new THREE.Vector3(...direction).normalize()
  const right = new THREE.Vector3().crossVectors(camera.up, towards).normalize()
  const up = new THREE.Vector3().crossVectors(towards, right)
  const tanY = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
  const tanX = tanY * camera.aspect
  const point = new THREE.Vector3()
  let distance = 0
  group.traverse((node) => {
    if (!node.isMesh) return
    const positions = node.geometry.attributes.position
    for (let i = 0; i < positions.count; i++) {
      point.fromBufferAttribute(positions, i).applyMatrix4(node.matrixWorld)
      const halfFrame = Math.max(Math.abs(point.dot(right)) / tanX, Math.abs(point.dot(up)) / tanY)
      distance = Math.max(distance, point.dot(towards) + padding * halfFrame)
    }
  })
  camera.position.copy(towards).multiplyScalar(distance)
  camera.lookAt(0, 0, 0)
  camera.updateMatrixWorld()
}

export function disposeObject(group) {
  const geometries = new Set()
  const materials = new Set()
  const textures = new Set()
  group?.traverse((node) => {
    if (!node.geometry) return
    geometries.add(node.geometry)
    for (const material of [].concat(node.material || [])) {
      materials.add(material)
      for (const value of Object.values(material)) {
        if (value?.isTexture) textures.add(value)
      }
    }
  })
  for (const texture of textures) {
    texture.dispose()
    texture.source?.data?.close?.()
  }
  for (const resource of [...materials, ...geometries]) resource.dispose()
}
