import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { collection, exhibitLink, findExhibit, licenseLink } from '../src/data/collection.js'
import { resolveRoute } from '../src/routes.js'
import { exportNotes, readNotes, writeNotes } from '../src/services/notes.js'
import { localGuide } from '../src/services/guide.js'

test('every exhibit and detail round-trips through a shareable route', () => {
  for (const item of collection) {
    for (const spot of item.spots) {
      const route = resolveRoute(exhibitLink(item.id, spot.id))
      assert.equal(route.exhibit, item)
      assert.equal(route.spot, spot)
      assert.equal(spot.point.length, 3)
      assert.ok(Math.abs(Math.hypot(...spot.normal) - 1) < 0.002)
    }
  }
  assert.equal(resolveRoute('#/dynasty').page, 'collection')
  assert.equal(resolveRoute('#/main?model=opera').exhibit.id, 'opera')
  assert.equal(resolveRoute('#/exhibit/unknown').page, 'missing')
})

test('GLBs contain local geometry, images, creator and licence information', () => {
  for (const item of collection) {
    const file = readFileSync(new URL('../public/models/' + item.id + '.glb', import.meta.url))
    assert.equal(file.toString('ascii', 0, 4), 'glTF')
    assert.equal(file.readUInt32LE(8), file.length)
    const meta = JSON.parse(file.toString('utf8', 20, 20 + file.readUInt32LE(12)))
    assert.equal(meta.asset.extras.source, item.source)
    assert.ok(meta.asset.extras.author.includes(item.author))
    assert.ok(meta.asset.extras.license.includes(new URL(licenseLink(item)).pathname))
    assert.ok(meta.images.every(img => !img.uri && Number.isInteger(img.bufferView)))
    assert.ok(meta.buffers.every(buffer => !buffer.uri))
  }
})

test('the local guide answers a matching detail and signals its coverage', () => {
  const item = findExhibit('cathedral')
  assert.equal(localGuide(item, item.spots[0], 'Where is the façade?'), item.spots[1].text)
  assert.equal(localGuide(item, item.spots[0], 'Where is the cathedral located?'), item.location + '. ' + item.overview)
  assert.equal(localGuide(item, item.spots[0], 'Describe the façade'), item.spots[1].text)
  assert.equal(localGuide(item, item.spots[2], 'When was it built?'), item.history)
  assert.equal(localGuide(item, item.spots[2], 'Explain this detail'), item.spots[2].text)
  assert.match(localGuide(item, item.spots[0], 'Ticket price?'), /museum reference/)
})

test('old notebook entries survive a save and export with the exhibit context', () => {
  const data = new Map([['florence-field-notes', JSON.stringify([{ id: 'a', model: 'Florence Cathedral', text: 'Eight ribs.' }])]])
  const storage = { getItem: id => data.get(id) ?? null, setItem: (id, val) => data.set(id, val) }
  const notes = readNotes(storage)
  assert.equal(notes[0].exhibit, 'cathedral')
  notes.unshift({ id: 'b', exhibit: 'opera', spot: 'mouth', text: 'A deep opening.' })
  writeNotes(storage, notes)
  assert.deepEqual(readNotes(storage), notes)
  assert.match(exportNotes(notes), /Opera del Duomo study \/ The open mouth\n\nA deep opening/)
  writeNotes(storage, [])
  assert.deepEqual(readNotes(storage), [])
})
