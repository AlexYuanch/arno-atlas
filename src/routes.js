import { collection, findExhibit, findSpot } from './data/collection.js'

export function resolveRoute(hash) {
  const [path, query] = hash.replace(/^#\/?/, '').split('?')
  const [view, id, spot] = path.split('/')
  if (view === 'collection' || view === 'dynasty') return { page: 'collection' }
  if (view === 'notes' || view === 'credits') return { page: view }
  if (view === 'main' || view === 'exhibit') {
    const item = findExhibit(id || new URLSearchParams(query).get('model'))
    if (!item && view === 'exhibit') return { page: 'missing' }
    const exhibit = item || collection[0]
    return { page: 'exhibit', exhibit, spot: findSpot(exhibit, spot) }
  }
  return { page: !view || view === 'index' ? 'home' : 'missing' }
}
