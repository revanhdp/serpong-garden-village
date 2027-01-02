import type { PortableTextProps } from '@portabletext/astro/types'
import type { Media } from './content'

type Photo = Extract<Media, { _type: 'contentImage' }>

type Article = {
  title: string; slug: string; excerpt?: string; coverImage?: Photo; publishedAt: string
  author?: string; category?: string; body?: PortableTextProps['value']
  seo?: { metaTitle?: string; metaDescription?: string; ogImage?: Photo }
}

export const articles: Article[] = []
