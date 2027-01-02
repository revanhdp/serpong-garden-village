import { getTikTokShortLink, getVideoEmbed } from '../../shared/siteInputs'

function videoPage(value: string) {
  const embed = getVideoEmbed(value)
  if (!embed?.url.startsWith('https://www.tiktok.com/player/v1/')) return undefined
  const { pathname } = new URL(value)
  return { embedUrl: embed.url, source: `https://www.tiktok.com${pathname}` }
}

function coverUrl(value?: string) {
  if (!value) return undefined
  try {
    const url = new URL(value)
    if (url.protocol === 'https:' && !url.port && !url.username && !url.password &&
        /(^|\.)tiktokcdn(?:-us|-eu)?\.com$/.test(url.hostname)) return url.href
  } catch {
    return undefined
  }
}

export async function resolveTikTokPreview(value?: string, hasCover = false) {
  if (!value) return undefined
  const shortLink = getTikTokShortLink(value)
  if (!shortLink && !videoPage(value)) return undefined

  const signal = AbortSignal.timeout(4500)
  let page = videoPage(value)
  if (shortLink) {
    try {
      const response = await fetch(shortLink, { redirect: 'manual', signal })
      const location = response.headers.get('location')
      await response.body?.cancel()
      if (response.status >= 300 && response.status < 400 && location) {
        page = videoPage(new URL(location, shortLink).href)
      }
    } catch {
      // The original short link remains usable.
    }
  }
  if (!page || hasCover) return { embedUrl: page?.embedUrl }

  try {
    const response = await fetch(page.source, { redirect: 'error', signal })
    if (!response.ok) return { embedUrl: page.embedUrl }
    const html = await response.text()
    const json = html.match(/<script[^>]+id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>([\s\S]*?)<\/script>/)?.[1]
    const item = json && JSON.parse(json)?.__DEFAULT_SCOPE__?.['webapp.video-detail']?.itemInfo?.itemStruct
    const expectedId = new URL(page.embedUrl).pathname.split('/').at(-1)
    const cover = item?.id === expectedId
      ? coverUrl(item.video?.originCover) ?? coverUrl(item.video?.cover)
      : undefined
    return { embedUrl: page.embedUrl, cover }
  } catch {
    return { embedUrl: page.embedUrl }
  }
}
