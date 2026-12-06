import { collection, findExhibit, findSpot } from '../data/collection.js'

const key = 'arno-atlas.notes.v1'
const legacyTitles = ['Baptistery', 'Florence Cathedral', 'Opera del Duomo', 'Brunelleschi Mask']
export function readNotes(storage) {
  const saved = storage.getItem(key)
  const raw = JSON.parse(saved ?? storage.getItem('florence-field-notes') ?? '[]')
  if (!Array.isArray(raw)) return []
  return raw.flatMap((row, index) => {
    if (typeof row?.text !== 'string' || !row.text.trim()) return []
    const item = findExhibit(row.exhibit) || collection[legacyTitles.indexOf(row.model)]
    if (!item) return []
    return [{
      id: typeof row.id === 'string' ? row.id : 'imported-' + index,
      exhibit: item.id, spot: row.spot ? findSpot(item, row.spot).id : '',
      text: row.text,
    }]
  })
}
export function writeNotes(storage, notes) {
  storage.setItem(key, JSON.stringify(notes))
}
export function exportNotes(notes) {
  return ['# Arno Atlas field notes', ...notes.map(note => {
    const exhibit = findExhibit(note.exhibit)
    const title = note.spot ? exhibit.title + ' / ' + findSpot(exhibit, note.spot).title : exhibit.title
    return '## ' + title + '\n\n' + note.text
  })].join('\n\n') + '\n'
}
