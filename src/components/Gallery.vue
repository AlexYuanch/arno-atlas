<script setup>
import { computed, ref } from 'vue'
import { collection, exhibitLink, posterPath } from '../data/collection.js'

defineProps({ standalone: Boolean })
const filter = ref('All exhibits')
const filtered = computed(() => collection.filter(item => filter.value === 'All exhibits' || filter.value === item.kind))
</script>

<template>
  <section class="wrap gallery" aria-label="Exhibit collection">
    <p v-if="standalone" class="overline"><span class="small-rule"></span> Florence, Italy</p>
    <div class="gallery-head"><component :is="standalone ? 'h1' : 'h2'">The collection</component>
      <div class="filters" aria-label="Filter exhibits"><button v-for="kind in ['All exhibits','Architecture','Sculpture']" :key="kind" :aria-pressed="filter === kind" @click="filter = kind">{{ kind }}</button></div>
    </div>
    <div class="gallery-grid">
      <a v-for="item in filtered" :key="item.id" class="exhibit-card" :href="exhibitLink(item.id)">
        <div class="object-photo" :class="'tone-' + item.id"><img :src="posterPath(item.id)" :alt="item.title" width="650" height="480" loading="lazy"></div>
        <div class="card-line"><small>{{ item.era }}</small><span aria-hidden="true">↗</span></div>
        <h3>{{ item.title }}</h3>
      </a>
    </div>
  </section>
</template>
