const visionUrl = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs'
const wasmUrl = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
const taskUrl = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'

export async function startHands(video, signal, move, failed) {
  let stream, detector, frame, previous
  let lastVideoTime = -1
  function release() {
    cancelAnimationFrame(frame)
    stream?.getTracks().forEach(track => track.stop())
    if (video.srcObject === stream) video.srcObject = null
    detector?.close()
    detector = null
  }
  const check = () => { if (signal.aborted) throw new DOMException('Stopped', 'AbortError') }
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
  const pinch = hand => distance(hand[4], hand[8]) < 0.075
  function sample() {
    if (signal.aborted) return
    try {
      if (video.readyState >= 2 && video.currentTime !== lastVideoTime) {
        lastVideoTime = video.currentTime
        const hands = detector.detectForVideo(video, performance.now()).landmarks
        let current
        if (hands.length >= 2 && hands.slice(0, 2).every(pinch)) {
          current = { type: 'zoom', distance: distance(hands[0][8], hands[1][8]) }
        } else if (hands[0]) {
          const hand = hands[0]
          const open = [8, 12, 16, 20].filter(i => distance(hand[i], hand[0]) > distance(hand[i - 3], hand[0]) * 1.55).length >= 3
          if (pinch(hand) || open) current = { type: pinch(hand) ? 'rotate' : 'pan', x: hand[9].x, y: hand[9].y }
        }
        if (current && current.type === previous?.type) move(current, previous)
        previous = current
      }
      frame = requestAnimationFrame(sample)
    } catch { release(); failed() }
  }
  signal.addEventListener('abort', release, { once: true })
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 640, height: 480 }, audio: false })
    check()
    video.srcObject = stream
    await video.play()
    check()
    const vision = await import(/* @vite-ignore */ visionUrl)
    const files = await vision.FilesetResolver.forVisionTasks(wasmUrl)
    check()
    detector = await vision.HandLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetPath: taskUrl }, runningMode: 'VIDEO', numHands: 2,
    })
    check()
    frame = requestAnimationFrame(sample)
  } catch (error) {
    release()
    throw error
  }
}
