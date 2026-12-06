<script setup>
import { computed, ref, watch } from 'vue'
import { collection, exhibitLink, licenseLink } from '../data/collection.js'
import ModelViewer from './ModelViewer.vue'
import Guide from './Guide.vue'

const props = defineProps({ exhibit: Object, spot: Object, storageNotice: String })
const emit = defineEmits(['save'])
const drafts = ref({})
const saved = ref(false)
const noteKey = computed(() => props.exhibit.id + '/' + props.spot.id)
const note = computed({
  get: () => drafts.value[noteKey.value] || '',
  set(value) { drafts.value[noteKey.value] = value; saved.value = false },
})
watch(noteKey, () => { saved.value = false })
function openExhibit(event) {
  window.location.hash = exhibitLink(event.target.value)
}
function save() {
  const text = note.value.trim()
  if (!text) return
  emit('save', props.exhibit.id, props.spot.id, text)
  note.value = ''
  saved.value = true
}
</script>

<template>
  <article class="wrap exhibit-page">
    <div class="exhibit-nav"><a class="text-link" href="#/collection">← Collection</a>
      <label>Switch exhibit <select :value="exhibit.id" @change="openExhibit">
        <option v-for="item in collection" :key="item.id" :value="item.id">{{ item.shortTitle }}</option>
      </select></label></div>
    <p class="overline"><span class="small-rule"></span> {{ exhibit.era }}</p>
    <h1>{{ exhibit.title }}</h1>
    <div class="study-layout">
      <ModelViewer :exhibit="exhibit" :spot="spot" />
      <section class="reading-panel">
        <p class="caption">{{ exhibit.location }}</p>
        <p class="exhibit-intro">{{ exhibit.overview }}</p>
        <h2>Look closer</h2>
        <ol class="stop-list"><li v-for="(point, i) in exhibit.spots" :key="point.id">
          <a :href="exhibitLink(exhibit.id, point.id)" :aria-current="spot.id === point.id ? 'step' : undefined">
            <span class="stop-number">{{ i + 1 }}</span><span>{{ point.title }}</span><span class="stop-arrow" aria-hidden="true">↗</span>
          </a>
        </li></ol>
        <div class="detail" aria-live="polite"><h3>{{ spot.title }}</h3><p>{{ spot.text }}</p></div>
        <details class="provenance"><summary>History and sources</summary><p>{{ exhibit.history }}</p><p><a :href="exhibit.reference">{{ exhibit.referenceTitle }} ↗</a></p>
          <p>Model by <a :href="exhibit.source">{{ exhibit.author }}</a> · <a :href="licenseLink(exhibit)">{{ exhibit.license }}</a></p></details>
      </section>
    </div>
    <div class="study-bottom">
      <Guide :exhibit="exhibit" :spot="spot" />
      <section class="notepad">
        <h2>Field notebook</h2><label for="observation">Your observation on {{ spot.title.toLowerCase() }}</label>
        <textarea id="observation" v-model="note" rows="3" maxlength="4000" placeholder="What changes when you rotate the model?"></textarea>
        <div class="actions"><button class="button" :disabled="!note.trim()" @click="save">Save observation</button><a class="text-link" href="#/notes">Open notebook ↗</a></div>
        <p v-if="storageNotice || saved" role="status" class="inline-message">{{ storageNotice || 'Observation saved on this device.' }}</p>
      </section>
    </div>
  </article>
</template>
