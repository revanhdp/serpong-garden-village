export function parseCoordinates(value?: string | null) {
  const match = value?.trim().match(/^([+-]?\d+(?:\.\d+)?)\s*,\s*([+-]?\d+(?:\.\d+)?)$/)
  if (!match) return undefined
  const lat = Number(match[1])
  const lng = Number(match[2])
  if (Math.abs(lat) <= 90 && Math.abs(lng) <= 180) return {lat, lng}
}

function parseVideoUrl(value?: string | null) {
  if (!value) return undefined
  try {
    const url = new URL(value)
    if (url.protocol === 'https:' && !url.username && !url.password && !url.port) return url
  } catch {
    return undefined
  }
}

export function getTikTokShortLink(value?: string | null) {
  const url = parseVideoUrl(value)
  if (!url) return undefined
  const shortHost = ['vt.tiktok.com', 'vm.tiktok.com'].includes(url.hostname)
  const regularHost = ['www.tiktok.com', 'tiktok.com'].includes(url.hostname)
  if ((shortHost && /^\/[a-z\d]+\/?$/i.test(url.pathname)) ||
      (regularHost && /^\/t\/[a-z\d]+\/?$/i.test(url.pathname))) {
    return `${url.origin}${url.pathname.replace(/\/$/, '')}/`
  }
}

export function getVideoEmbed(value?: string | null) {
  const url = parseVideoUrl(value)
  if (!url) return undefined
  const host = url.hostname.toLowerCase().replace(/^(www\.|m\.)/, '')
  const [section, second, third] = url.pathname.split('/').filter(Boolean)
  const vertical = section === 'shorts' || section === 'reel' || section === 'reels'

  switch (host) {
    case 'youtube.com':
    case 'youtu.be':
    case 'youtube-nocookie.com': {
      const id = host === 'youtu.be' ? section : url.searchParams.get('v') || second
      if (id && /^[\w-]{11}$/.test(id)) return {url: `https://www.youtube-nocookie.com/embed/${id}`, vertical}
      break
    }
    case 'vimeo.com':
    case 'player.vimeo.com': {
      const id = url.pathname.split('/').find((segment) => /^\d+$/.test(segment))
      if (id) {
        const hash = url.searchParams.get('h') || (section === id ? second : undefined)
        const player = `https://player.vimeo.com/video/${id}`
        return {url: hash && /^[a-z\d]+$/i.test(hash) ? `${player}?h=${hash}` : player, vertical: false}
      }
      break
    }
    case 'tiktok.com':
      if (section?.startsWith('@') && second === 'video' && third && /^\d+$/.test(third)) {
        return {url: `https://www.tiktok.com/player/v1/${third}`, vertical: true}
      }
      break
    case 'instagram.com':
      if (['reel', 'p', 'tv'].includes(section) && second && /^[\w-]+$/.test(second)) {
        return {url: `https://www.instagram.com/${section}/${second}/embed/`, vertical: true}
      }
      break
    case 'facebook.com': {
      const watchPage = section === 'watch' || section === 'video.php'
      const id = watchPage ? url.searchParams.get('v') : vertical || section === 'videos' ? second : second === 'videos' ? third : undefined
      if (id && /^\d+$/.test(id)) {
        const source = new URL('https://www.facebook.com')
        source.pathname = url.pathname
        if (watchPage) source.searchParams.set('v', id)
        return {url: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(source.href)}`, vertical}
      }
      break
    }
  }
}
