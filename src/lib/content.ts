import { createClient } from '@sanity/client'
import { createImageUrlBuilder, type SanityImageSource } from '@sanity/image-url'
import type { PortableTextProps } from '@portabletext/astro/types'

type Photo = {
  _type: 'contentImage'; _key?: string; asset?: { _ref: string }; src?: string; alt?: string; caption?: string
  kind?: 'actual' | 'rendering' | 'construction' | 'floorPlan' | 'other'
}
type Video = { _type: 'video'; _key?: string; title: string; url?: string; fileUrl?: string; poster?: Photo; caption?: string }
export type Media = Photo | Video
type Cta = { label: string; href: string }
type Seo = { metaTitle?: string; metaDescription?: string; ogImage?: Photo }
type Settings = {
  siteName: string; logo?: Photo; whatsappNumber?: string; whatsappMessage?: string; email?: string
  officeAddress?: string; mapUrl?: string; socialLinks?: Cta[]; footerText?: string; seo?: Seo
}
export type Unit = {
  _id: string; title: string; slug: string; projectId?: string; description?: string; coverImage?: Photo; startingPrice?: number
  priceNote?: string; landArea?: number; buildingArea?: number; dimensions?: string; bedrooms?: number; bathrooms?: number
  carports?: number; availability?: string; specifications?: string; floorPlans?: Photo[]; gallery?: Media[]
  brochureUrl?: string; callToAction?: Cta
}
type Project = {
  _id: string; title: string; description?: string; address?: string; city?: string; mapUrl?: string; mapEmbedUrl?: string
  location?: { lat: number; lng: number }; nearbyPlaces?: { _key: string; name: string; travelTimeMinutes?: number; distanceKm?: number }[]
  amenities?: string[]; gallery?: Media[]; brochureUrl?: string; sitePlan?: Photo
}
type Article = {
  _id: string; title: string; slug: string; excerpt?: string; coverImage?: Photo; publishedAt: string
  author?: string; category?: string; seo?: Seo; body?: PortableTextProps['value']
}
type Home = {
  headline?: string; description?: string; heroImage?: Photo; heroVideo?: Video; primaryCta?: Cta; secondaryCta?: Cta
  contactCta?: Cta; highlights?: { _key: string; title: string; description?: string }[]
  featuredProjects?: Project[]; featuredUnitTypes?: Unit[]; featuredArticles?: Article[]; gallery?: Media[]
  promotions?: { _key: string; title: string; description: string; terms?: string; image?: Photo; callToAction?: Cta }[]
  faqs?: { _key: string; question: string; answer: string }[]
  testimonials?: { _key: string; name: string; quote: string; role?: string; photo?: Photo }[]
  seo?: Seo
}

const projectId = import.meta.env.SANITY_PROJECT_ID
const dataset = import.meta.env.SANITY_DATASET || 'production'
const client = projectId ? createClient({
  projectId, dataset, apiVersion: '2026-03-01', useCdn: false,
  perspective: 'published', token: import.meta.env.SANITY_READ_TOKEN,
}) : null
const imageBuilder = client ? createImageUrlBuilder(client) : null

export function photoUrl(photo: Photo | undefined, width: number, height?: number) {
  if (!photo?.asset?._ref || !imageBuilder) return photo?.src
  const builder = imageBuilder.image(photo as SanityImageSource).width(width).auto('format').quality(82)
  return (height ? builder.height(height).fit('crop') : builder).url()
}

export function safeHref(value?: string) {
  if (!value || /[\\\u0000-\u001f]/.test(value)) return undefined
  if (/^\/(?!\/)|^#|^(https?:\/\/|mailto:|tel:)/i.test(value)) return value
}

export function embedUrl(value?: string) {
  if (!value) return undefined
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:') return undefined
    const host = url.hostname.toLowerCase()
    const segments = url.pathname.split('/').filter(Boolean)
    if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be'].includes(host)) {
      const id = url.searchParams.get('v') || (host === 'youtu.be' ? segments[0] : segments[1])
      if (id && /^[\w-]{11}$/.test(id)) return `https://www.youtube-nocookie.com/embed/${id}`
    }
    if (['vimeo.com', 'www.vimeo.com', 'player.vimeo.com'].includes(host)) {
      const id = segments.find((segment) => /^\d+$/.test(segment))
      if (id) return `https://player.vimeo.com/video/${id}`
    }
  } catch { return undefined }
}

export function videoFileUrl(video: Video) {
  return video.fileUrl?.startsWith('https://cdn.sanity.io/files/') ? video.fileUrl : undefined
}

const videoFileField = '"fileUrl":file.asset->url'
const mediaFields = `...,_type == "video" => { ${videoFileField} }`
const unitFields = `_id,title,"slug":slug.current,"projectId":project._ref,description,coverImage,startingPrice,priceNote,
  landArea,buildingArea,dimensions,bedrooms,bathrooms,carports,availability,specifications,floorPlans,gallery[]{${mediaFields}},
  "brochureUrl":brochure.asset->url,callToAction`
const projectFields = `_id,title,description,address,city,mapUrl,mapEmbedUrl,location,nearbyPlaces,amenities,gallery[]{${mediaFields}},
  "brochureUrl":brochure.asset->url,sitePlan`
const articleFields = `_id,title,"slug":slug.current,excerpt,coverImage,publishedAt,
  "author":author->name,"category":category->title,seo`
const articleFilter = `defined(slug.current) && dateTime(publishedAt) <= dateTime($now)`

export async function getHome() {
  if (!client) return { settings: null, home: null, project: null, units: [] as Unit[], articles: [] as Article[] }
  return client.fetch<{ settings: Settings | null; home: Home | null; project: Project | null; units: Unit[]; articles: Article[] }>(
    `{
      "settings": *[_id == "siteSettings"][0]{siteName,logo,whatsappNumber,whatsappMessage,email,officeAddress,mapUrl,socialLinks,footerText,seo},
      "home": *[_id == "homePage"][0]{
        headline,description,heroImage,heroVideo{...,${videoFileField}},primaryCta,secondaryCta,highlights,gallery[]{${mediaFields}},faqs,testimonials,contactCta,seo,
        "promotions": promotions[dateTime(startsAt) <= dateTime($now) && dateTime(endsAt) >= dateTime($now)],
        "featuredProjects": featuredProjects[]->{${projectFields}},
        "featuredUnitTypes": featuredUnitTypes[]->{${unitFields}},
        "featuredArticles": (featuredArticles[]->)[${articleFilter}]{${articleFields}}
      },
      "project": *[_type == "project"] | order(_createdAt asc)[0]{${projectFields}},
      "units": *[_type == "unitType" && defined(slug.current)]
        | order(_createdAt asc){${unitFields}},
      "articles": *[_type == "article" && ${articleFilter}]
        | order(publishedAt desc)[0...3]{${articleFields}}
    }`, { now: new Date().toISOString() },
  )
}

export async function getArticles() {
  if (!client) return []
  return client.fetch<Article[]>(
    `*[_type == "article" && ${articleFilter}] | order(publishedAt desc){${articleFields},body[]{${mediaFields}}}`,
    { now: new Date().toISOString() },
  )
}
