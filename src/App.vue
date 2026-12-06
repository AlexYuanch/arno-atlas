<script setup>
import { computed, defineAsyncComponent, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { resolveRoute } from './routes.js'
import { collection, exhibitLink, findExhibit, findSpot, licenseLink, posterPath } from './data/collection.js'
import { exportNotes, readNotes, writeNotes } from './services/notes.js'
import Gallery from './components/Gallery.vue'

const Exhibit = defineAsyncComponent(() => import('./components/Exhibit.vue'))
const route = ref(resolveRoute(location.hash))
const notes = ref([])
const storageNotice = ref('')
const main = ref(null)
const page = computed(() => route.value.page)
function titleForRoute() {
  const name = route.value.exhibit?.title || ({ collection: 'Collection', notes: 'Field notebook', credits: 'Sources and credits' }[page.value] || 'Florence in 3D')
  document.title = name + ' · Arno Atlas'
}
function navigate() {
  const before = route.value
  route.value = resolveRoute(location.hash)
  titleForRoute()
  if (before.page !== page.value || before.exhibit?.id !== route.value.exhibit?.id) {
    nextTick(() => {
      window.scrollTo(0, 0)
      main.value?.focus({ preventScroll: true })
    })
  }
}
function refreshNotes() {
  try { notes.value = readNotes(localStorage) }
  catch { storageNotice.value = 'Browser storage is unavailable. You can still export notes from this visit.' }
}
function changeNotes(updated) {
  notes.value = updated
  try {
    writeNotes(localStorage, updated)
    storageNotice.value = ''
  } catch {
    storageNotice.value = 'This browser could not save your changes. Export your notes before closing this page.'
  }
}
function addNote(exhibit, spot, text) {
  changeNotes([{ id: crypto.randomUUID(), exhibit, spot, text }, ...notes.value])
}
function downloadNotes() {
  const url = URL.createObjectURL(new Blob([exportNotes(notes.value)], { type: 'text/markdown;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'arno-atlas-field-notes.md'
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
function syncNotes(event) {
  if (event.key === 'arno-atlas.notes.v1' || event.key === null) refreshNotes()
}
onMounted(() => {
  refreshNotes()
  titleForRoute()
  window.addEventListener('hashchange', navigate)
  window.addEventListener('storage', syncNotes)
})
onUnmounted(() => {
  window.removeEventListener('hashchange', navigate)
  window.removeEventListener('storage', syncNotes)
})
</script>

<template>
  <a class="skip-link" href="#main-content" @click.prevent="main?.focus()">Skip to content</a>
  <header class="masthead">
    <div class="wrap mast-inner">
      <a class="brand" href="#/" aria-label="Arno Atlas home"><img :src="'./favicon.svg'" width="35" height="35" alt="">Arno Atlas</a>
      <nav aria-label="Primary navigation">
        <a href="#/collection" :aria-current="['collection','exhibit'].includes(page) ? 'page' : undefined">Collection</a>
        <a href="#/notes" :aria-current="page === 'notes' ? 'page' : undefined">Notebook<span v-if="notes.length" class="note-count">{{ notes.length }}</span></a>
        <a href="#/credits" :aria-current="page === 'credits' ? 'page' : undefined">Credits</a>
      </nav>
    </div>
  </header>

  <main id="main-content" ref="main" tabindex="-1">
    <template v-if="page === 'home'">
      <section class="hero">
        <div class="hero-inner wrap">
          <div class="hero-copy">
            <p class="overline"><span class="small-rule"></span> A field guide to Firenze</p>
            <h1>Florence,<br><em>in detail.</em></h1>
            <p class="lead">Explore Florence in 3D with <strong>camera gestures</strong>. Pinch and move one hand to rotate, move an open palm to pan, or spread two pinched hands apart to zoom in.</p>
            <div class="actions"><a class="button gesture-action" href="#/exhibit/cathedral/dome">Try camera gestures <span aria-hidden="true">→</span></a><a class="text-link" href="#/collection">Browse all four exhibits</a></div>
          </div>
          <figure class="hero-figure">
            <div class="figure-grid"></div>
            <img class="hero-model" :src="posterPath('cathedral-cover')" fetchpriority="high" alt="Three-quarter view of Santa Maria del Fiore, with the cathedral nave leading back to its red dome">
            <figcaption><span>Santa Maria del Fiore</span><span>Florence, Italy</span></figcaption>
          </figure>
        </div>
      </section>
      <Gallery />
    </template>
    <Gallery v-else-if="page === 'collection'" standalone />
    <Exhibit v-else-if="page === 'exhibit'" :exhibit="route.exhibit" :spot="route.spot" :storage-notice="storageNotice" @save="addNote" />

    <section v-else-if="page === 'notes'" class="wrap text-page">
      <p class="overline"><span class="small-rule"></span> Field notebook</p>
      <h1>Your observations</h1>
      <p class="intro">Save a thought beside any exhibit hotspot. Your notebook stays in this browser until you export it.</p>
      <p v-if="storageNotice" role="status">{{ storageNotice }}</p>
      <a v-if="!notes.length" class="button" href="#/collection">Find an exhibit <span>→</span></a>
      <template v-else>
        <button class="button" @click="downloadNotes">Export Markdown <span aria-hidden="true">↓</span></button>
        <div class="notebook-list">
          <article v-for="note in notes" :key="note.id">
            <a :href="exhibitLink(note.exhibit, note.spot)">{{ findExhibit(note.exhibit).shortTitle }}<span v-if="note.spot"> / {{ findSpot(findExhibit(note.exhibit), note.spot).title }}</span> ↗</a>
            <p>{{ note.text }}</p>
            <button class="quiet-button" @click="changeNotes(notes.filter(row => row.id !== note.id))">Remove note</button>
          </article>
        </div>
      </template>
    </section>
    <section v-else-if="page === 'credits'" class="wrap text-page">
      <p class="overline"><span class="small-rule"></span> Sources</p>
      <h1>Model credits</h1>
      <p class="intro">These four artists made the models in the atlas. Each file bundles the original geometry with resized textures. The exhibit previews are renders of those models and carry the same licences.</p>
      <article v-for="item in collection" :key="item.id" class="credit-row">
        <img :src="posterPath(item.id)" alt="" loading="lazy">
        <div><h2>{{ item.modelTitle }}</h2><p>By <a :href="item.authorUrl">{{ item.author }}</a> · <a :href="licenseLink(item)">{{ item.license }}</a></p>
          <a :href="item.source">Original model ↗</a><span class="sep"> / </span><a :href="item.reference">Museum reference ↗</a>
        </div>
      </article>
    </section>
    <section v-else class="wrap text-page"><h1>Exhibit not found</h1><p class="intro">Choose one of the four pieces in the collection.</p><a class="button" href="#/collection">Open collection →</a></section>
  </main>
  <footer class="foot"><div class="wrap"><a class="brand" href="#/">Arno Atlas</a><a href="#/credits">Sources and model licences ↗</a></div></footer>
</template>
