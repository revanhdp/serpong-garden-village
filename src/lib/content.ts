import { createClient } from '@sanity/client'
import { createImageUrlBuilder, type SanityImageSource } from '@sanity/image-url'
import { getTikTokShortLink, getVideoEmbed } from '../../shared/siteInputs'

type Photo = {
  _type: 'contentImage'; _key?: string; asset?: { _ref: string }; src?: string; alt?: string; caption?: string
  kind?: 'actual' | 'rendering' | 'construction' | 'floorPlan' | 'other'
}
type Video = { _type: 'video'; _key?: string; title: string; url?: string; fileUrl?: string; poster?: Photo; caption?: string; featured?: boolean }
export type Media = Photo | Video
export type UnitContent = {
  slug: string; title?: string; description?: string; startingPrice?: number; priceNote?: string
  landArea?: number; buildingArea?: number; dimensions?: string; bedrooms?: number; bathrooms?: number
  floors?: number; carports?: number; specifications?: string
  coverImage?: Photo; floorPlans?: Photo[]; gallery?: Photo[]
}
type SiteContent = {
  settings: { whatsappNumber?: string; officeAddress?: string; mapUrl?: string } | null
  location: {
    coordinates?: string; address?: string; city?: string; mapUrl?: string; mapEmbedUrl?: string; location?: { lat: number; lng: number }
    nearbyPlaces?: { name: string; travelTimeMinutes?: number; distanceKm?: number }[]
  } | null
  units: UnitContent[]
  videos: Video[] | null
  legacyHomeVideos: Video[] | null
  legacyProjectVideos: Video[] | null
  legacyUnitVideos: Video[] | null
  tourVideo: Video | null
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

export function videoFileUrl(video: Video) {
  return video.fileUrl?.startsWith('https://cdn.sanity.io/files/') ? video.fileUrl : undefined
}

function videoSourceKey(video: Video) {
  return videoFileUrl(video) || getVideoEmbed(video.url)?.url || getTikTokShortLink(video.url)
}

function hasVideoSource(media: Media | null | undefined): media is Video {
  return media?._type === 'video' && Boolean(videoSourceKey(media))
}

const videoFileField = '"fileUrl":file.asset->url'

export async function getSiteContent() {
  if (!client) return { settings: null, location: null, units: [], videos: [], featuredVideo: undefined }

  const { settings, location, units, tourVideo, videos, legacyHomeVideos, legacyProjectVideos, legacyUnitVideos } = await client.fetch<SiteContent>(
    `{
      "settings": *[_id == "siteSettings"][0]{whatsappNumber,officeAddress,mapUrl},
      "location": *[_type == "project" && slug.current == "serpong-garden-village"] | order(_createdAt asc)[0]{
        coordinates,address,city,mapUrl,mapEmbedUrl,location,nearbyPlaces[]{name,travelTimeMinutes,distanceKm}
      },
      "units": *[_type == "unitType" && defined(slug.current)] | order(_createdAt asc){
        "slug":slug.current,title,description,startingPrice,priceNote,landArea,buildingArea,dimensions,
        bedrooms,bathrooms,floors,carports,specifications,coverImage,floorPlans,gallery[_type == "contentImage"]
      },
      "tourVideo": *[_id == "homePage"][0].heroVideo{...,${videoFileField}},
      "videos": *[_id == "homePage"][0].videos[]{...,${videoFileField}},
      "legacyHomeVideos": *[_id == "homePage"][0].gallery[_type == "video"]{...,${videoFileField}},
      "legacyProjectVideos": (*[_type == "project" && slug.current == "serpong-garden-village"]
        | order(_createdAt asc)[0]).gallery[_type == "video"]{...,${videoFileField}},
      "legacyUnitVideos": *[_type == "unitType"].gallery[][_type == "video"]{...,${videoFileField}}
    }`,
  )

  const uniqueVideos = new Map<string, Video>()
  const library = (videos ?? []).filter(hasVideoSource)
  for (const video of [...library, tourVideo, ...(legacyHomeVideos ?? []), ...(legacyProjectVideos ?? []), ...(legacyUnitVideos ?? [])]) {
    if (!video) continue
    const key = videoSourceKey(video)
    if (key && !uniqueVideos.has(key)) uniqueVideos.set(key, video)
  }
  const galleryVideos = [...uniqueVideos.values()]
  const featuredVideo = library.find((video) => video.featured) ?? library[0] ?? galleryVideos[0]
  return { settings, location, units, videos: galleryVideos, featuredVideo }
}
