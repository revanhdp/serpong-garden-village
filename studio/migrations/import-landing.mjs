import {readFile} from 'node:fs/promises'
import {getCliClient} from '@sanity/cli'
import {brand, landingDocuments, unitSlugs} from './landing-data.mjs'

const client = getCliClient({projectId: 'nw4i9fgg', dataset: 'production', apiVersion: '2026-03-01', perspective: 'raw', useCdn: false})
const baseId = (id) => id.replace(/^drafts\./, '')
const normalize = (value) => value?.trim().toLowerCase()
const files = new Map()

function image(file, alt) {
  const key = file.replace(/\.[^.]+$/, '')
  if (!files.has(file)) files.set(file, null)
  return {_key: key, _type: 'contentImage', alt, caption: alt, asset: {_type: 'reference', _ref: files.get(file)}}
}

function matchId(docs, type, slug, title, projectId) {
  const defaultId = 'sgv-' + slug
  const candidates = docs.filter(doc => doc._type === type &&
    (!projectId || !doc.project?._ref || doc.project._ref === projectId) &&
    (baseId(doc._id) === defaultId || normalize(doc.slug?.current) === slug || normalize(doc.title) === normalize(title)))
  const ids = [...new Set(candidates.map(doc => baseId(doc._id)))]
  if (ids.length > 1) throw Error('Beberapa dokumen cocok dengan ' + slug + ': ' + ids.join(', '))
  return ids[0] || defaultId
}

function missingFields(current, seed) {
  const fields = {}
  for (const [name, value] of Object.entries(seed)) {
    if (name === '_type') continue
    const old = current[name]
    if (old == null) {
      fields[name] = value
    } else if (Array.isArray(value)) {
      const extra = value.filter(item => !old.some(stored =>
        stored._key === item._key ||
        (item.asset && stored.asset?._ref === item.asset._ref) ||
        (item._ref && stored._ref === item._ref) ||
        (item.title && stored.title === item.title) ||
        (item.name && stored.name === item.name)))
      if (extra.length) fields[name] = [...old, ...extra]
    }
  }
  return fields
}

async function run() {
  const docs = await client.fetch('*[_type in ["unitType","project"] || _id in ["siteSettings","drafts.siteSettings","homePage","drafts.homePage"]][!(_id in path("versions.**"))]')
  const docsById = new Map(docs.map(doc => [doc._id, doc]))
  const ids = {homePage: 'homePage', siteSettings: 'siteSettings', project: matchId(docs, 'project', 'serpong-garden-village', brand)}
  for (const slug of unitSlugs) ids[slug] = matchId(docs, 'unitType', slug, slug, ids.project)
  if (new Set(Object.values(ids)).size !== Object.keys(ids).length) throw Error('Pemetaan ID unit tidak unik.')

  function reference(key, type) {
    const id = ids[key]
    return {_key: key, _type: 'reference', _ref: id, ...(!docsById.has(id) && {_weak: true, _strengthenOnPublish: {type}})}
  }
  const input = {image, projectRef: reference('project', 'project'), unitRefs: unitSlugs.map(key => reference(key, 'unitType'))}
  landingDocuments(input)
  const buffers = new Map()
  for (const file of files.keys()) {
    buffers.set(file, await readFile(new URL('../../public/media/landing/' + file, import.meta.url)))
  }
  console.log('Target: nw4i9fgg/production. Images:', files.size, 'Units:', unitSlugs.length)
  for (const [file, buffer] of buffers) {
    const asset = await client.assets.upload('image', buffer, {filename: file})
    files.set(file, asset._id)
  }

  const seeds = landingDocuments(input)
  const tx = client.transaction()
  const expected = []
  let mutations = 0
  for (const [key, seed] of Object.entries(seeds)) {
    const id = ids[key]
    const draftId = 'drafts.' + id
    const draft = docsById.get(draftId)
    const current = draft || docsById.get(id) || {}
    const fields = missingFields(current, seed)
    if (!Object.keys(fields).length) {
      expected.push(current._id)
      continue
    }
    if (draft) {
      tx.patch(draftId, patch => patch.ifRevisionId(draft._rev).set(fields))
    } else {
      const content = Object.fromEntries(Object.entries(current).filter(([name]) => !name.startsWith('_')))
      tx.create({...content, ...fields, _type: seed._type, _id: draftId})
    }
    mutations++
    expected.push(draftId)
  }
  if (mutations) await tx.commit({visibility: 'sync'})
  const saved = await client.getDocuments(expected)
  for (const [index, doc] of saved.entries()) {
    const seed = Object.values(seeds)[index]
    if (!doc || doc._type !== seed._type || Object.keys(missingFields(doc, seed)).length) {
      throw Error('Verifikasi gagal: ' + expected[index])
    }
  }
  console.log('Verified', saved.length, 'documents, including 4 unit types. Drafts created or updated:', mutations)
}

run().catch(error => {
  console.error('Import:', error.cause?.code || error.message)
  process.exitCode = 1
})
