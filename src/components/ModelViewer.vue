<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { disposeObject, frameObject, lightScene, mountObject } from '../scene.js'
import { modelPath, posterPath, exhibitLink } from '../data/collection.js'
import { startHands } from '../services/gestures.js'

const props = defineProps({ exhibit: { type: Object, required: true }, spot: { type: Object, required: true } })
const stage = ref(null)
const canvas = ref(null)
const video = ref(null)
const state = ref('loading')
const cameraState = ref('off')
const cameraMessage = ref('')
const previewPlaying = ref(false)
const pins = new Map()
let renderer, scene, camera, controls, currentObject, observer, assetRequest, handRequest
let mounted = false
const loader = new GLTFLoader()
const world = new THREE.Vector3()
const towards = new THREE.Vector3()
const normal = new THREE.Vector3()

function draw() {
  if (!renderer || !scene || !camera) return
  renderer.render(scene, camera)
  for (const spot of props.exhibit.spots) {
    const el = pins.get(spot.id)
    if (!el) continue
    world.fromArray(spot.point)
    const facing = towards.copy(camera.position).sub(world).dot(normal.fromArray(spot.normal)) > 0
    world.project(camera)
    el.hidden = !currentObject || !facing || Math.abs(world.x) >= 1 || Math.abs(world.y) >= 1 || Math.abs(world.z) > 1
    el.style.left = (50 + world.x * 50) + '%'
    el.style.top = (50 - world.y * 50) + '%'
  }
}
function reset() {
  if (!currentObject || !controls) return
  controls.target.set(0, 0, 0)
  frameObject(camera, currentObject, props.exhibit.view, 1.30)
  controls.update()
  draw()
}
function resize() {
  const width = stage.value?.clientWidth, height = stage.value?.clientHeight
  if (!renderer || !width || !height) return
  camera.aspect = width / height
  camera.updateProjectionMatrix()
  renderer.setSize(width, height, false)
  if (currentObject) reset()
  else draw()
}
function orbit(deltaX, deltaY, zoom = 1) {
  if (!controls) return
  const polar = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target))
  polar.theta += deltaX
  polar.phi = THREE.MathUtils.clamp(polar.phi + deltaY, 0.05, Math.PI - 0.05)
  polar.radius = THREE.MathUtils.clamp(polar.radius * zoom, controls.minDistance, controls.maxDistance)
  camera.position.setFromSpherical(polar).add(controls.target)
  controls.update()
}
function handleKey(event) {
  const steps = { ArrowLeft: [-0.18, 0], ArrowRight: [0.18, 0], ArrowUp: [0, -0.15],
    ArrowDown: [0, 0.15], '+': [0, 0, 0.85], '=': [0, 0, 0.85], '-': [0, 0, 1.18] }
  if (!steps[event.key]) return
  event.preventDefault()
  orbit(...steps[event.key])
}

function stopHands() {
  handRequest?.abort()
  cameraState.value = 'off'
  cameraMessage.value = ''
  previewPlaying.value = false
}
async function toggleHands() {
  if (cameraState.value !== 'off') { stopHands(); return }
  if (!navigator.mediaDevices?.getUserMedia) {
    cameraMessage.value = 'Camera controls need a supported browser and a secure connection.'
    return
  }
  const controller = new AbortController()
  handRequest = controller
  cameraState.value = 'starting'
  cameraMessage.value = 'Starting camera controls…'
  try {
    await startHands(video.value, controller.signal, (now, before) => {
      if (now.type === 'zoom') orbit(0, 0, THREE.MathUtils.clamp(1 - (now.distance - before.distance) * 2, 0.9, 1.1))
      else if (now.type === 'rotate') orbit((before.x - now.x) * 4, (now.y - before.y) * 3)
      else {
        const delta = new THREE.Vector3((before.x - now.x) * 3, (before.y - now.y) * 3, 0).applyQuaternion(camera.quaternion)
        controls.target.add(delta)
        camera.position.add(delta)
        controls.update()
      }
    }, () => {
      stopHands()
      cameraMessage.value = 'Camera tracking stopped. Mouse, touch and keyboard controls are available.'
    })
    if (controller.signal.aborted) return
    cameraState.value = 'active'
    cameraMessage.value = 'Pinch to rotate, open a palm to pan, or pinch with both hands to zoom.'
  } catch (error) {
    if (controller.signal.aborted) return
    stopHands()
    cameraMessage.value = error.name === 'NotAllowedError' ? 'Camera access was declined. You can still drag or use the arrow keys.' : 'Camera tracking is unavailable. You can still drag or use the arrow keys.'
  }
}
function unload() {
  if (!currentObject) return
  scene.remove(currentObject)
  disposeObject(currentObject)
  currentObject = null
}
async function load() {
  assetRequest?.abort()
  stopHands()
  unload()
  if (!renderer) { state.value = 'preview'; return }
  const controller = new AbortController()
  assetRequest = controller
  state.value = 'loading'
  draw()
  try {
    const response = await fetch(modelPath(props.exhibit.id), { signal: controller.signal })
    if (!response.ok) throw new Error('Model unavailable')
    const data = await loader.parseAsync(await response.arrayBuffer(), '')
    if (controller.signal.aborted) { disposeObject(data.scene); return }
    currentObject = mountObject(data.scene)
    scene.add(currentObject)
    state.value = 'ready'
    await nextTick()
    if (!controller.signal.aborted) reset()
  } catch {
    if (!controller.signal.aborted) state.value = 'preview'
  }
}
function contextLost(event) {
  event.preventDefault()
  assetRequest?.abort()
  stopHands()
  state.value = 'preview'
}
function initialize() {
  if (!mounted) return
  try {
    if (!renderer) {
      renderer = new THREE.WebGLRenderer({ canvas: canvas.value, antialias: true, alpha: true })
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75))
      renderer.setClearColor(0x000000, 0)
      scene = new THREE.Scene()
      lightScene(scene)
      camera = new THREE.PerspectiveCamera(35, 1, 0.02, 60)
      controls = new OrbitControls(camera, canvas.value)
      controls.minDistance = 0.52
      controls.maxDistance = 12
      controls.addEventListener('change', draw)
      observer = new ResizeObserver(resize)
      observer.observe(stage.value)
    }
    if (renderer.getContext().isContextLost()) { state.value = 'preview'; return }
    resize()
    load()
  } catch { state.value = 'preview' }
}
function onVisibility() { if (document.hidden) stopHands() }
onMounted(() => {
  mounted = true
  document.addEventListener('visibilitychange', onVisibility)
  initialize()
})
watch(() => props.exhibit.id, load)
onBeforeUnmount(() => {
  mounted = false
  assetRequest?.abort()
  stopHands()
  observer?.disconnect()
  document.removeEventListener('visibilitychange', onVisibility)
  controls?.dispose()
  unload()
  renderer?.dispose()
  renderer?.forceContextLoss()
})
</script>

<template>
  <section class="viewer" :data-state="state" aria-label="3D object viewer">
    <button type="button" class="button gesture-action" :disabled="state !== 'ready'"
      :aria-pressed="cameraState !== 'off'" @click="toggleHands">
      <span class="camera-icon" aria-hidden="true"></span>
      {{ cameraState === 'off' ? 'Enable camera gestures' : 'Stop camera' }}
    </button>
    <div ref="stage" class="stage" :class="'tone-' + exhibit.id">
      <video ref="video" class="camera-preview" :class="{ playing: previewPlaying && cameraState !== 'off' }"
        autoplay muted playsinline aria-hidden="true" @playing="previewPlaying = true" @emptied="previewPlaying = false"></video>
      <img v-if="state !== 'ready'" class="stage-poster" :src="posterPath(exhibit.id)" :alt="exhibit.title">
      <canvas ref="canvas" :class="{ live: state === 'ready' }" :tabindex="state === 'ready' ? 0 : -1"
        :aria-label="'Rotate ' + exhibit.title + ' with arrow keys. Use plus and minus to zoom.'" @keydown="handleKey"
        @webglcontextlost="contextLost" @webglcontextrestored="initialize"></canvas>
      <template v-if="state === 'ready'">
        <a v-for="(point, i) in exhibit.spots" :key="exhibit.id + point.id"
          :ref="el => el ? pins.set(point.id, el) : pins.delete(point.id)" class="pin" :class="{ selected: point.id === spot.id }"
          :href="exhibitLink(exhibit.id, point.id)" :aria-label="'View ' + point.title">{{ i + 1 }}</a>
      </template>
      <p v-if="state !== 'ready'" class="scene-status" role="status">{{ state === 'loading' ? 'Loading 3D model…' : 'Still preview · Use the detail list below.' }}
        <button v-if="state === 'preview'" @click="initialize">Retry 3D</button></p>
    </div>
    <div class="viewer-tools">
      <p role="status" class="inline-message">{{ cameraMessage || 'Drag to rotate · Scroll or pinch to zoom' }}</p>
      <button class="reset-view" :disabled="state !== 'ready'" @click="reset">Reset view</button>
    </div>
  </section>
</template>
