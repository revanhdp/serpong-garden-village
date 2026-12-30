import { embedUrl, type Media } from './content'
import { demoGallery } from './demo'

export function selectGallery(homeGallery?: Media[], projectGallery?: Media[], featuredVideo?: Extract<Media, { _type: 'video' }>) {
  const items = homeGallery?.length ? homeGallery : projectGallery?.length ? projectGallery : demoGallery
  const featuredEmbed = featuredVideo && embedUrl(featuredVideo.url)
  const alreadyIncluded = featuredVideo && items.some((item) => item._type === 'video' && (
    (featuredVideo.fileUrl && item.fileUrl === featuredVideo.fileUrl) ||
    (featuredVideo.url && item.url === featuredVideo.url) ||
    (featuredEmbed && embedUrl(item.url) === featuredEmbed)
  ))

  return { items, featured: alreadyIncluded ? undefined : featuredVideo, illustrative: items === demoGallery }
}
