<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { collection, exhibitLink, findExhibit, posterPath } from '../data/collection.js'

const cathedral = findExhibit('cathedral')
const exhibits = [cathedral, ...collection.filter(item => item !== cathedral)]
const track = ref(null)
const active = ref(0)
const current = computed(() => exhibits[active.value])
const currentLink = computed(() => exhibitLink(current.value.id, current.value.spots[0].id))
let requested = null
let trackWidth = 0
let resizeObserver

function alignAfterResize() {
  const strip = track.value
  const width = strip.clientWidth
  if (width === trackWidth) return false
  trackWidth = width
  active.value = requested ?? active.value
  requested = null
  strip.scrollTo({ left: strip.children[active.value].offsetLeft, behavior: 'instant' })
  return true
}

onMounted(() => {
  trackWidth = track.value.clientWidth
  resizeObserver = new ResizeObserver(alignAfterResize)
  resizeObserver.observe(track.value)
})
onUnmounted(() => resizeObserver?.disconnect())

function move(step) {
  const from = requested ?? active.value
  const index = Math.max(0, Math.min(exhibits.length - 1, from + step))
  if (index === from) return
  requested = index
  track.value.scrollTo({ left: track.value.children[index].offsetLeft })
}

function syncSlide() {
  if (alignAfterResize()) return
  const strip = track.value
  const index = Math.round(strip.scrollLeft / strip.getBoundingClientRect().width)
  active.value = Math.max(0, Math.min(exhibits.length - 1, index))
  if (active.value === requested) requested = null
}
</script>

<template>
  <section class="hero">
    <div class="hero-inner wrap">
      <div class="hero-copy">
        <p class="overline"><span class="small-rule"></span> A field guide to Firenze</p>
        <h1>Florence,<br><em>in detail.</em></h1>
        <p class="lead">Explore Florence in 3D with <strong>camera gestures</strong>. Pinch and move one hand to rotate, move an open palm to pan, or spread two pinched hands apart to zoom in.</p>
        <div class="actions">
          <a class="button gesture-action" :href="currentLink">Try camera gestures <span aria-hidden="true">→</span></a>
          <a class="text-link" href="#/collection">Browse all four exhibits</a>
        </div>
      </div>
      <figure class="hero-figure" aria-label="Featured exhibits" aria-roledescription="carousel"
        @keydown.left.prevent="move(-1)" @keydown.right.prevent="move(1)">
        <div class="figure-grid" aria-hidden="true"></div>
        <div ref="track" class="featured-track" tabindex="0" role="group" aria-label="Exhibit previews, use the left and right arrow keys"
          @scroll.passive="syncSlide" @wheel.passive="requested = null" @pointerdown="requested = null">
          <div v-for="(item, index) in exhibits" :key="item.id" class="featured-slide" :aria-hidden="index !== active">
            <img class="hero-model" :src="posterPath(item === cathedral ? 'cathedral-cover' : item.id)"
              :fetchpriority="index === 0 ? 'high' : 'auto'" :loading="index === 0 ? 'eager' : 'lazy'" draggable="false"
              :alt="item === cathedral ? 'Three-quarter view of Santa Maria del Fiore, with the cathedral nave leading back to its red dome' : item.title">
          </div>
        </div>
        <figcaption class="featured-caption">
          <div class="featured-detail" aria-live="polite" aria-atomic="true">
            <a class="featured-title" :href="currentLink">{{ current.title }} <span aria-hidden="true">↗</span></a>
            <p>{{ current.location }}</p>
          </div>
          <div class="featured-controls" role="group" aria-label="Choose a featured exhibit">
            <button type="button" aria-label="Previous exhibit" :aria-disabled="active === 0" @click="move(-1)">←</button>
            <span class="featured-count" aria-hidden="true">{{ active + 1 }} / {{ exhibits.length }}</span>
            <button type="button" aria-label="Next exhibit" :aria-disabled="active === exhibits.length - 1" @click="move(1)">→</button>
          </div>
        </figcaption>
      </figure>
    </div>
  </section>
</template>
