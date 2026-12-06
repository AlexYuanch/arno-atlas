<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { collection, exhibitLink, posterPath } from '../data/collection.js'

const props = defineProps({ standalone: Boolean })
const filter = ref('All exhibits')
const filtered = computed(() => collection.filter(item => filter.value === 'All exhibits' || filter.value === item.kind))
const gallery = ref(null)
const entered = ref(false)
let observer

onMounted(() => {
  if (props.standalone || !('IntersectionObserver' in window)) return
  observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      entered.value = true
      observer.disconnect()
    }
  }, { rootMargin: '0px 0px 24px' })
  observer.observe(gallery.value.querySelector('.gallery-grid'))
})
onUnmounted(() => observer?.disconnect())

function selectFilter(kind) {
  if (kind === filter.value) return
  observer?.disconnect()
  entered.value = false
  // Keep departing cards in place as the grid moves the remaining exhibits.
  for (const card of gallery.value.querySelectorAll('.exhibit-card')) {
    card.style.setProperty('--exit-left', card.offsetLeft + 'px')
    card.style.setProperty('--exit-top', card.offsetTop + 'px')
    card.style.setProperty('--exit-width', card.offsetWidth + 'px')
  }
  filter.value = kind
}
</script>

<template>
  <section ref="gallery" class="wrap gallery" :class="{ 'gallery-entered': entered }" aria-label="Exhibit collection">
    <p v-if="standalone" class="overline"><span class="small-rule"></span> Florence, Italy</p>
    <div class="gallery-head"><component :is="standalone ? 'h1' : 'h2'">The collection</component>
      <div class="filters" role="group" aria-label="Filter exhibits"><button v-for="kind in ['All exhibits','Architecture','Sculpture']" :key="kind" :aria-pressed="filter === kind" @click="selectFilter(kind)">{{ kind }}</button></div>
    </div>
    <TransitionGroup tag="div" name="catalog" class="gallery-grid"
      @before-leave="card => { card.inert = true }" @before-enter="card => { card.inert = false }">
      <a v-for="(item, index) in filtered" :key="item.id" class="exhibit-card" :style="{ '--order': index }" :href="exhibitLink(item.id)">
        <div class="object-photo" :class="'tone-' + item.id"><img :src="posterPath(item.id)" alt="" width="650" height="480" loading="lazy"></div>
        <div class="card-line"><small>{{ item.era }}</small><span aria-hidden="true">↗</span></div>
        <h3>{{ item.title }}</h3>
      </a>
    </TransitionGroup>
  </section>
</template>
