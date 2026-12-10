import {defineType, defineField} from 'sanity'
import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {imageFields} from './objects'

export default defineType({
  name: 'seo',
  title: 'SEO Settings',
  type: 'object',
  icon: DocumentTextIcon,

  fields: [
    defineField({
      name: 'metaTitle',
      type: 'string',
      validation: (Rule) => Rule.max(60).warning(),
    }),

    defineField({
      name: 'metaDescription',
      type: 'text',
      rows: 3,
      validation: (Rule) => Rule.max(160).warning(),
    }),

    defineField({
      name: 'ogImage',
      type: 'image',
      options: {hotspot: true},
      fields: imageFields,
    }),
  ],
})
