<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { askLive, localGuide } from '../services/guide.js'

const props = defineProps({ exhibit: Object, spot: Object })
const configured = import.meta.env.VITE_LIVE_GUIDE === '1'
const live = ref(false)
const question = ref('')
const answer = ref('')
const mode = ref('')
const pending = ref(false)
const listening = ref(false)
const voiceNotice = ref('')
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
const canRead = Boolean(window.speechSynthesis && window.SpeechSynthesisUtterance)
let request, recognition
const caption = computed(() => live.value ? 'Your question and the selected exhibit text go to DeepSeek.' : 'The collection guide uses the exhibit text on this device.')

function stopVoice() {
  if (recognition) {
    recognition.onresult = null
    recognition.onerror = null
    recognition.onend = null
    recognition.abort()
    recognition = null
  }
  listening.value = false
  window.speechSynthesis?.cancel()
}
function clear() {
  request?.abort()
  pending.value = false
  stopVoice()
  question.value = ''
  answer.value = ''
  mode.value = ''
  voiceNotice.value = ''
}
watch(() => [props.exhibit.id, props.spot.id, live.value], clear)
onBeforeUnmount(clear)
async function ask() {
  const text = question.value.trim()
  if (!text || pending.value) return
  stopVoice()
  if (!live.value) {
    answer.value = localGuide(props.exhibit, props.spot, text)
    mode.value = 'Collection guide'
    return
  }
  request?.abort()
  const controller = new AbortController()
  request = controller
  pending.value = true
  answer.value = ''
  mode.value = ''
  try {
    const result = await askLive(props.exhibit, props.spot, text, controller.signal)
    if (controller.signal.aborted) return
    answer.value = result
    mode.value = 'DeepSeek'
  } catch {
    if (controller.signal.aborted) return
    answer.value = localGuide(props.exhibit, props.spot, text)
    mode.value = 'Live guide unavailable · Collection guide'
  } finally {
    if (!controller.signal.aborted) pending.value = false
  }
}
function dictate() {
  if (listening.value) { recognition?.stop(); return }
  if (!Recognition) return
  recognition = new Recognition()
  recognition.lang = 'en-US'
  recognition.onresult = event => { question.value = event.results[0][0].transcript; voiceNotice.value = 'Review your question before sending.' }
  recognition.onerror = () => { voiceNotice.value = 'Dictation is unavailable. Type your question below.' }
  recognition.onend = () => { listening.value = false }
  try { recognition.start(); listening.value = true; voiceNotice.value = 'Listening…' }
  catch { listening.value = false; voiceNotice.value = 'Dictation is unavailable in this browser.' }
}
function read() {
  if (!canRead || !answer.value) return
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(answer.value)
  utterance.lang = 'en-US'
  window.speechSynthesis.speak(utterance)
}
</script>

<template>
  <section class="guide">
    <h2>Ask the guide</h2>
    <p>{{ caption }}</p>
    <label v-if="configured" class="live-choice"><input v-model="live" type="checkbox"> Use the live DeepSeek guide</label>
    <form @submit.prevent="ask">
      <label for="question">Question about this exhibit</label>
      <div class="question-row"><input id="question" v-model="question" maxlength="600" placeholder="What should I look for here?" required>
        <button class="button" :disabled="pending || !question.trim()">{{ pending ? 'Asking…' : 'Ask' }}</button></div>
    </form>
    <details v-if="Recognition" class="provenance"><summary>Voice input</summary>
      <p>Your browser’s speech service may process audio online.</p><button class="quiet-button" @click="dictate">{{ listening ? 'Stop dictation' : 'Dictate in English' }}</button>
    </details>
    <small v-if="voiceNotice" role="status">{{ voiceNotice }}</small>
    <div v-if="answer" class="answer" aria-live="polite"><strong>{{ mode }}</strong><p>{{ answer }}</p>
      <div class="actions"><a class="text-link" :href="exhibit.reference">Museum reference ↗</a><button v-if="canRead" class="quiet-button" @click="read">Read aloud</button></div>
    </div>
  </section>
</template>
