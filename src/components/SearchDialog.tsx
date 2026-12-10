import { useEffect, useState } from 'react'
import { Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog'

type SearchLink = { url: string; title: string }
type Result = { url: string; meta: { title?: string }; sub_results?: SearchLink[] }
type Pagefind = { search(term: string): Promise<{ results: { data(): Promise<Result> }[] }> }
let pagefind: Promise<Pagefind> | undefined

function getPagefind() {
  const path = '/pagefind/pagefind.js'
  pagefind ??= import(/* @vite-ignore */ path).catch((error: unknown) => {
    pagefind = undefined
    throw error
  })
  return pagefind
}

export default function SearchDialog() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchLink[]>([])
  const [status, setStatus] = useState('')

  useEffect(() => {
    const term = query.trim()
    if (!open || term.length < 2) return
    let stale = false
    const timer = window.setTimeout(async () => {
      try {
        const index = await getPagefind()
        const { results } = await index.search(term)
        const entries = await Promise.all(results.slice(0, 7).map((result) => result.data()))
        if (stale) return
        const links = entries.flatMap((entry) => entry.sub_results?.length
          ? entry.sub_results.map((result) => ({ url: result.url, title: result.title || entry.meta.title || entry.url }))
          : [{ url: entry.url, title: entry.meta.title || entry.url }])
        const unique = [...new Map(links.map((link) => [link.url, link])).values()].slice(0, 7)
        setResults(unique)
        setStatus(unique.length ? `${unique.length} hasil` : 'Tidak ada hasil.')
      } catch {
        if (!stale) setStatus('Indeks belum tersedia. Pencarian aktif pada hasil build.')
      }
    }, 180)
    return () => { stale = true; window.clearTimeout(timer) }
  }, [open, query])

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" className="size-11 px-0" aria-label="Cari di situs">
          <Search aria-hidden="true" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle className="mb-2 font-display text-4xl">Cari di situs</DialogTitle>
        <DialogDescription className="mb-4 text-sm text-muted-foreground">Cari tipe rumah, lokasi, atau artikel.</DialogDescription>
        <input
          type="search"
          aria-label="Kata kunci"
          className="w-full border border-border bg-white px-3 py-3 text-base focus-visible:outline-2 focus-visible:outline-ring"
          placeholder="Misalnya Cattleya"
          value={query}
          onChange={(event) => {
            const value = event.target.value
            setQuery(value)
            setResults([])
            setStatus(value.trim().length >= 2 ? 'Mencari…' : '')
          }}
        />
        <p className="mt-4 text-sm text-muted-foreground" role="status">{status}</p>
        <ul className="mt-2 divide-y divide-border">
          {results.map((result) => (
            <li key={result.url}>
              <a className="block py-3 hover:underline" href={result.url} onClick={() => setOpen(false)}>
                {result.title}
              </a>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  )
}
