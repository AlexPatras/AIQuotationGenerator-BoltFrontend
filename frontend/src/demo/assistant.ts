// Demo only: stands in for the backend's assistant, so the prototype can be clicked through
// without the backend. It understands a fixed set of requests with simple patterns; in the real
// system the AI model understands the employee and the backend checks and applies the change.

import { cataloguePost, insulationPost, pirThicknesses } from './catalogue.ts'

type Quantity = number | 'area' | 'edge'
type AddedPost = { key: string; postNumber: string; quantity: Quantity }

/** The demo job: what the quotation is made from, and the changes made in the chat. */
export type JobModel = {
  area: number
  edge: number
  insulationMm: number
  anthracite: boolean
  vapourLayer: '' | 'yes' | 'no'
  outlets: number
  added: AddedPost[]
  removed: string[]
  changed: string[]
}

export type QuestionKind = 'vapourLayer' | 'thickness' | 'skylightSize'
export type Question = { kind: QuestionKind; options: string[]; values?: number[]; count?: number }

/** What the assistant does with one message: change the job, say something, maybe ask. */
export type Reply = { job?: JobModel; text: string; question?: Question; closeQuestion?: boolean; undo?: boolean }

export type Line = { key: string; postNumber: string; name: string; unit: string; quantity: number; changed: boolean }

/** The made-up job: 59 m² roof, 31 m edge, insulation 160 mm from the recording. */
export function startJob(): JobModel {
  return { area: 59, edge: 31, insulationMm: 160, anthracite: false, vapourLayer: '', outlets: 2, added: [], removed: [], changed: [] }
}

export const firstQuestion: Question = { kind: 'vapourLayer', options: ['Yes', 'No'] }

export function format(n: number) {
  return String(Math.round(n * 10) / 10)
}

/** The quotation lines in post number order. Changed: different from the similar quotation, or changed in the chat. */
export function lines(job: JobModel): Line[] {
  const result: Line[] = []
  const put = (key: string, postNumber: string, quantity: Quantity, differsFromSimilar = false) => {
    if (job.removed.includes(key)) return
    const post = cataloguePost(postNumber)
    if (!post) return
    const amount = quantity === 'area' ? job.area : quantity === 'edge' ? job.edge : quantity
    result.push({ key, postNumber, name: post.name, unit: post.unit, quantity: amount, changed: differsFromSimilar || job.changed.includes(key) })
  }
  put('general-preparation', '7000.0005.0007', 1)
  put('general-measuring', '7000.0005.0008', 1)
  put('general-transport', '7000.0005.0015', 1)
  put('general-lifting', '7000.0005.0040', 1)
  put('cleaning', '7000.0020.0015', 'area', true)
  put('trim-demolition', '7000.0025.0075', 'edge', true)
  put('plates-demolition', '7000.0025.0080', 2)
  put('edge-raising', '7000.0028.0120', 'edge', true)
  if (job.vapourLayer !== 'no') put('vapour-layer', '7000.0030.0010', 'area', true)
  put('insulation', insulationPost(job.insulationMm)!.postNumber, 'area', true)
  put('insulation-fixings', '7000.0055.0075', 'area', true)
  put('welding', '7000.0070.0900', 'area', true)
  put('top-layer', topLayerPost(job.area), 'area', true)
  put('outlets', '7000.0086.0025', job.outlets)
  put('edge-strip-40', job.anthracite ? '7000.0087.0125' : '7000.0087.0025', 10, true)
  put('edge-strip-55', job.anthracite ? '7000.0087.0140' : '7000.0087.0040', Math.max(job.edge - 10, 0), true)
  put('bitumen-connection', '7000.0089.0010', 6, true)
  put('trims', '7000.0100.0210', 'edge', true)
  for (const post of job.added) put(post.key, post.postNumber, post.quantity)
  return result.sort((a, b) => a.postNumber.localeCompare(b.postNumber))
}

function topLayerPost(area: number) {
  if (area > 500) return '7000.0071.0120'
  if (area >= 100) return '7000.0071.0115'
  return '7000.0071.0110'
}

function markChanged(job: JobModel, keys: string[]): JobModel {
  return { ...job, changed: [...job.changed, ...keys.filter((key) => !job.changed.includes(key))] }
}

const numberWords: Record<string, number> = {
  a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, another: 1, extra: 1, een: 1, twee: 2, drie: 3, vier: 4,
}

function firstNumber(text: string): number | null {
  const digits = text.match(/(\d+(?:[.,]\d+)?)/)
  if (digits) return parseFloat(digits[1].replace(',', '.'))
  const word = text.match(/\b(a|an|one|two|three|four|five|six|another|extra|een|twee|drie|vier)\b/)
  return word ? numberWords[word[1]] : null
}

export const help =
  'I can change the insulation thickness, the roof area or the edge length, add a post (for example edge protection, a skylight, a pipe penetration, ventilation, an outlet, or any post number), remove a line, or make the edges anthracite. Say "undo" to take back the last change.'

/** The answer to one of the assistant's questions. */
export function answer(question: Question, option: number, job: JobModel): Reply {
  if (question.kind === 'vapourLayer') {
    if (option === 0) {
      return { job: markChanged({ ...job, vapourLayer: 'yes' }, ['vapour-layer']), text: 'OK, the vapour layer stays in. Anything else to change? Type it or say it.', closeQuestion: true }
    }
    return { job: { ...job, vapourLayer: 'no' }, text: 'OK, I removed the vapour layer (7000.0030.0010). Anything else to change? Type it or say it.', closeQuestion: true }
  }
  const value = question.values?.[option] ?? 0
  if (question.kind === 'thickness') return { ...setInsulation(value, job), closeQuestion: true }
  return { ...addSkylight(question.count ?? 1, value, job), closeQuestion: true }
}

/** A typed answer to an open question ("yes", "120"), or null when the text is a new request. */
export function optionInText(question: Question, text: string): number | null {
  const t = text.trim().toLowerCase()
  if (question.options[0].startsWith('Yes')) {
    if (/^(yes|ja|yep|y)\b/.test(t)) return 0
    if (/^(no|nee|n)\b/.test(t) && t.replace(/[^a-z0-9]/g, '').length <= 4) return 1
  }
  const index = (question.values ?? []).findIndex((value) => new RegExp(`\\b${value}\\b`).test(t))
  return index === -1 ? null : index
}

function setInsulation(mm: number, job: JobModel): Reply {
  const post = insulationPost(mm)
  if (!post) {
    const lower = pirThicknesses.filter((t) => t < mm).pop() ?? pirThicknesses[0]
    const higher = pirThicknesses.find((t) => t > mm) ?? pirThicknesses[pirThicknesses.length - 1]
    return {
      text: `There is no insulation of ${mm} mm in the catalogue. The closest are ${lower} mm and ${higher} mm. Which one?`,
      question: { kind: 'thickness', options: [`${lower} mm`, `${higher} mm`], values: [lower, higher] },
    }
  }
  const name = cataloguePost(post.postNumber)!.name
  if (job.insulationMm === mm) return { text: `The insulation is already ${name} (${post.postNumber}).` }
  let text = `Done. The insulation is now ${name} (${post.postNumber}), ${format(job.area)} m².`
  if (post.material !== 'PIR') text += ` There is no PIR of ${mm} mm in the catalogue, so I used ${post.material}.`
  return { job: markChanged({ ...job, insulationMm: mm }, ['insulation']), text }
}

function addSkylight(count: number, size: number, job: JobModel): Reply {
  const dome = size === 120 ? '7000.0096.0110' : '7000.0096.0100'
  const upstand = size === 120 ? '7000.0095.0200' : '7000.0095.0100'
  const existing = job.added.find((post) => post.key === 'skylight')
  const total = (existing && existing.postNumber === dome && typeof existing.quantity === 'number' ? existing.quantity : 0) + count
  const others = job.added.filter((post) => post.key !== 'skylight' && post.key !== 'skylight-upstand')
  const added = [...others, { key: 'skylight', postNumber: dome, quantity: total }, { key: 'skylight-upstand', postNumber: upstand, quantity: total }]
  const what = count === 1 ? 'a skylight' : `${count} skylights`
  return {
    job: markChanged({ ...job, added }, ['skylight', 'skylight-upstand']),
    text: `Added ${what} of ${size} x ${size} cm: ${dome} ${cataloguePost(dome)!.name}, and its upstand ${upstand}. A skylight always needs an upstand, so I added both.`,
  }
}

function addPost(job: JobModel, key: string, postNumber: string, quantity: Quantity, why = ''): Reply {
  const existing = job.added.find((post) => post.key === key)
  const total = typeof quantity === 'number' && existing && typeof existing.quantity === 'number' ? existing.quantity + quantity : quantity
  const added = [...job.added.filter((post) => post.key !== key), { key, postNumber, quantity: total }]
  const post = cataloguePost(postNumber)!
  const shown = total === 'area' ? format(job.area) : total === 'edge' ? format(job.edge) : format(total)
  return {
    job: markChanged({ ...job, added, removed: job.removed.filter((k) => k !== key) }, [key]),
    text: `Added ${postNumber} ${post.name}, ${shown} ${post.unit}${why ? `, ${why}` : ''}.`,
  }
}

function removeLines(job: JobModel, keys: string[]): Reply {
  const found = lines(job).filter((line) => keys.includes(line.key))
  if (!found.length) return { text: 'That line is not in this quotation.' }
  const addedKeys = job.added.map((post) => post.key)
  return {
    job: {
      ...job,
      added: job.added.filter((post) => !keys.includes(post.key)),
      removed: [...job.removed, ...keys.filter((key) => !addedKeys.includes(key))],
    },
    text: `Removed ${found.map((line) => `${line.postNumber} ${line.name}`).join(' and ')}.`,
  }
}

const removable: { pattern: RegExp; keys: string[]; vapourLayer?: boolean }[] = [
  { pattern: /(vapou?r|pe folie|folie|damp)/, keys: [], vapourLayer: true },
  { pattern: /(plakplaten|plates)/, keys: ['plates-demolition'] },
  { pattern: /(demoli|slopen|sloop)/, keys: ['trim-demolition', 'plates-demolition'] },
  { pattern: /(raising|raise|verhogen)/, keys: ['edge-raising'] },
  { pattern: /(bitumen|neighbou?r)/, keys: ['bitumen-connection'] },
  { pattern: /(edge protection|randbeveiliging|guard ?rail|safety rail)/, keys: ['edge-protection'] },
  { pattern: /\btrims?\b/, keys: ['trims'] },
  { pattern: /(skylight|roof ?light|lichtkoepel|koepel|dome)/, keys: ['skylight', 'skylight-upstand'] },
  { pattern: /(pipe|penetration|doorvoer)/, keys: ['pipe-penetration'] },
  { pattern: /(vent|ontluchting)/, keys: ['ventilation'] },
  { pattern: /(outlet|uitloop)/, keys: ['outlets'] },
]

/** Understands one request from the employee. */
export function understand(message: string, job: JobModel): Reply {
  const t = ` ${message.toLowerCase()} `
  const has = (pattern: RegExp) => pattern.test(t)
  const removing = has(/\b(remove|delete|take out|drop|without|no longer|not needed|don'?t need|verwijder|zonder|weg)\b/) || /^\s*no\b/.test(t)
  const adding = has(/\b(add|missing|also|need|forgot|include|extra|another|more|toevoegen|voeg|erbij|mist)\b/)

  if (has(/\b(undo|ongedaan)\b/)) return { text: '', undo: true }
  if (has(/\b(help|what can you|wat kan)/)) return { text: help }

  if (has(/(anthra|antraciet)/)) {
    if (job.anthracite) return { text: 'The edge strips are already anthracite.' }
    return { job: markChanged({ ...job, anthracite: true }, ['edge-strip-40', 'edge-strip-55']), text: 'Done. Both edge strips are now anthracite: 7000.0087.0125 and 7000.0087.0140.' }
  }
  if (has(/(light ?gr[ae]y|lichtgrijs)/) && has(/(edge|rand|strip)/)) {
    if (!job.anthracite) return { text: 'The edge strips are already light grey.' }
    return { job: { ...job, anthracite: false }, text: 'Done. The edge strips are light grey again: 7000.0087.0025 and 7000.0087.0040.' }
  }

  const postNumber = t.match(/7000\.\d{4}\.\d{4}/)?.[0]
  if (postNumber) {
    if (removing) {
      const line = lines(job).find((l) => l.postNumber === postNumber)
      return line ? removeLines(job, [line.key]) : { text: `Post ${postNumber} is not in this quotation.` }
    }
    const post = cataloguePost(postNumber)
    if (!post) return { text: `I cannot find post ${postNumber} in the catalogue of this demo.` }
    const count = firstNumber(t.replace(postNumber, ''))
    const quantity: Quantity = post.unit === 'm²' ? 'area' : post.unit === 'm¹' ? 'edge' : count ?? 1
    return addPost(job, `post-${postNumber}`, postNumber, quantity)
  }

  if (has(/(insul|isolat|\bpir\b|\beps\b|\bxps\b)/)) {
    const withUnit = t.match(/(\d+(?:[.,]\d+)?)\s*(mm|cm)\b/)
    let mm: number | null = null
    if (withUnit) mm = Math.round(parseFloat(withUnit[1].replace(',', '.')) * (withUnit[2] === 'cm' ? 10 : 1))
    else {
      const n = firstNumber(t)
      if (n) mm = Math.round(n >= 30 ? n : n * 10)
    }
    if (!mm) return { text: 'How thick is the insulation? For example "the insulation is 120 mm".' }
    if (mm < 30) {
      return {
        text: `${mm} mm is very thin for roof insulation. Did you mean ${mm * 10} mm?`,
        question: { kind: 'thickness', options: [`Yes, ${mm * 10} mm`, `No, ${mm} mm`], values: [mm * 10, mm] },
      }
    }
    return setInsulation(mm, job)
  }

  if (removing) {
    const match = removable.find((item) => item.pattern.test(t))
    if (!match) return { text: 'Which line should I remove? Say the name or the post number.' }
    if (match.vapourLayer) {
      if (job.vapourLayer === 'no') return { text: 'The vapour layer is already removed.' }
      return { job: { ...job, vapourLayer: 'no' }, text: 'OK, I removed the vapour layer (7000.0030.0010).', closeQuestion: true }
    }
    return removeLines(job, match.keys)
  }

  if (has(/(edge protection|rand ?beveiliging|fall protection|guard ?rail|safety rail)/)) {
    return addPost(job, 'edge-protection', '7000.0005.0027', 'edge', 'the edge length of the roof')
  }
  if (has(/(skylight|roof ?light|lichtkoepel|koepel|dome)/)) {
    const withoutSize = t.replace(/\d+\s*(x|by|bij)\s*\d+/g, ' ').replace(/\b(100|120)\b/g, ' ')
    const count = Math.max(1, Math.round(firstNumber(withoutSize) ?? 1))
    const size = has(/\b120\b/) ? 120 : has(/\b100\b/) ? 100 : 0
    if (!size) {
      return { text: 'Which size is the skylight?', question: { kind: 'skylightSize', options: ['100 x 100 cm', '120 x 120 cm'], values: [100, 120], count } }
    }
    return addSkylight(count, size, job)
  }
  if (has(/(pipe|penetration|doorvoer|cable)/)) {
    return addPost(job, 'pipe-penetration', '7000.0086.0095', Math.max(1, Math.round(firstNumber(t) ?? 1)))
  }
  if (has(/(vent|ontluchting)/)) {
    return addPost(job, 'ventilation', '7000.0110.0120', Math.max(1, Math.round(firstNumber(t) ?? 1)))
  }
  if (has(/(outlet|uitloop|drain)/)) {
    const n = firstNumber(t)
    const more = has(/\b(add|another|extra|more|toevoegen|voeg|erbij)\b/)
    const outlets = more || !n ? job.outlets + Math.max(1, Math.round(n ?? 1)) : Math.round(n)
    return { job: markChanged({ ...job, outlets }, ['outlets']), text: `Done. The quotation now has ${outlets} outlets (7000.0086.0025).` }
  }

  const area = t.match(/(\d+(?:[.,]\d+)?)\s*(m2|m²|sq|square|vierkante)/)
  if (area) {
    const value = parseFloat(area[1].replace(',', '.'))
    const updated = markChanged({ ...job, area: value }, ['cleaning', 'vapour-layer', 'insulation', 'insulation-fixings', 'welding', 'top-layer'])
    let text = `Done. The roof area is now ${format(value)} m². I updated the cleaning, vapour layer, insulation, fixings, welding and top layer.`
    const topLayer = topLayerPost(value)
    if (topLayer !== topLayerPost(job.area)) text += ` Because of the new size, the top layer is now ${topLayer} ${cataloguePost(topLayer)!.name}.`
    return { job: updated, text }
  }
  const edge = t.match(/(\d+(?:[.,]\d+)?)\s*(m1|m¹|meters?|metres?|m)\b/)
  if (edge && has(/(edge|rand|perimeter|omtrek)/)) {
    const value = parseFloat(edge[1].replace(',', '.'))
    return {
      job: markChanged({ ...job, edge: value }, ['trim-demolition', 'edge-raising', 'edge-strip-55', 'trims', 'edge-protection']),
      text: `Done. The edge length is now ${format(value)} m. I updated the demolition of the trim, raising the edge, the 55 cm edge strip and the trims.`,
    }
  }
  if (has(/(vapou?r|pe folie|folie|damp)/)) {
    if (job.vapourLayer === 'yes') return { text: 'The vapour layer is already in.' }
    return { job: markChanged({ ...job, vapourLayer: 'yes' }, ['vapour-layer']), text: 'OK, the vapour layer stays in (7000.0030.0010).', closeQuestion: true }
  }
  if (adding) return { text: 'Which post should I add? Say the name or the post number, for example "add edge protection" or "add 7000.0110.0130".' }
  return { text: `I did not get that. ${help}` }
}
