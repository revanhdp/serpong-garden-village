import type { D1Database, Fetcher, Request } from '@cloudflare/workers-types'
import { leadEndpoint, leadPurposes } from './shared/lead'

interface Env {
  ASSETS: Fetcher
  LEADS_DB: D1Database
}

const maxBodySize = 2048

function reply(status: number, headers?: Record<string, string>) {
  return new Response(null, { status, headers: { 'Cache-Control': 'no-store', ...headers } })
}

async function readLead(request: Request) {
  const reader = request.body?.getReader()
  if (!reader) return undefined

  const buffer = new Uint8Array(maxBodySize)
  let offset = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      if (offset + value.length > maxBodySize) {
        await reader.cancel()
        return undefined
      }
      buffer.set(value, offset)
      offset += value.length
    }

    const raw: unknown = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(buffer.subarray(0, offset)))
    if (!raw || typeof raw !== 'object') return undefined

    const { id, name, unitSlug, unitTitle, purpose } = raw as Record<string, unknown>
    if (typeof id !== 'string' || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(id)) return undefined
    if (typeof name !== 'string' || !name.trim() || name.trim().length > 80 || /[\u0000-\u001f\u007f]/.test(name)) return undefined
    if (typeof unitSlug !== 'string' || !unitSlug.trim() || unitSlug.length > 128 || /[\s\u0000-\u001f\u007f]/.test(unitSlug)) return undefined
    if (typeof unitTitle !== 'string' || !unitTitle.trim() || unitTitle.trim().length > 200 || /[\u0000-\u001f\u007f]/.test(unitTitle)) return undefined
    const selectedPurpose = leadPurposes.find((option) => option === purpose)
    if (!selectedPurpose) return undefined

    return { id, name: name.trim(), unitSlug, unitTitle: unitTitle.trim(), purpose: selectedPurpose }
  } catch {
    return undefined
  } finally {
    reader.releaseLock()
  }
}

export default {
  async fetch(request: Request, env: Env) {
    const url = new URL(request.url)
    if (url.pathname !== leadEndpoint) return env.ASSETS.fetch(request)
    if (request.method !== 'POST') return reply(405, { Allow: 'POST' })
    if (request.headers.get('Origin') !== url.origin) return reply(403)
    if (request.headers.get('Content-Type')?.split(';')[0].trim() !== 'application/json') return reply(415)

    const lead = await readLead(request)
    if (!lead) return reply(400)

    try {
      await env.LEADS_DB.prepare(
        'INSERT INTO leads (id, name, unit_slug, unit_title, purpose) VALUES (?, ?, ?, ?, ?) ON CONFLICT(id) DO NOTHING',
      ).bind(lead.id, lead.name, lead.unitSlug, lead.unitTitle, lead.purpose).run()
      return reply(204)
    } catch {
      console.error('Lead could not be persisted.')
      return reply(503)
    }
  },
}
