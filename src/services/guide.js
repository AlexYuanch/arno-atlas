function words(text) {
  return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[a-z]+/g) || []
}

export function localGuide(exhibit, spot, question) {
  const tokens = new Set(words(question))
  if (['when', 'date', 'century', 'history', 'period', 'who', 'architect', 'year'].some(word => tokens.has(word))) return exhibit.history
  const ranked = exhibit.spots.map(entry => ({
    entry, score: entry.keywords.filter(word => tokens.has(words(word)[0]) || tokens.has(words(word)[0] + 's')).length,
  })).sort((a, b) => b.score - a.score)
  if (ranked[0].score) return ranked[0].entry.text
  if (['where', 'located', 'location'].some(word => tokens.has(word))) return exhibit.location + '. ' + exhibit.overview
  if (['detail', 'here', 'see', 'look', 'this', 'stop'].some(word => tokens.has(word))) return spot.text
  return 'The exhibit guide covers visible details and the historical note. For this question, consult the museum reference below.'
}

export async function askLive(exhibit, spot, question, signal) {
  const response = await fetch('/api/chat', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, signal,
    body: JSON.stringify({ question, modelTitle: exhibit.title, modelPeriod: exhibit.era,
      modelContext: exhibit.overview + ' ' + exhibit.history,
      hotspot: { title: spot.title, detail: spot.text } }),
  })
  if (!response.ok) throw new Error('Guide unavailable')
  const result = await response.json()
  if (!result.text || result.mode !== 'live') throw new Error('Guide unavailable')
  return result.text
}
