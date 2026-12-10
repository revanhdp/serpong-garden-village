import {defineField, defineType} from 'sanity'
import {UserIcon} from '@sanity/icons/User'

export default defineType({
  name: 'author',
  title: 'Penulis',
  type: 'document',
  icon: UserIcon,
  fields: [
    defineField({
      name: 'name',
      title: 'Nama',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({name: 'photo', type: 'contentImage'}),
    defineField({name: 'bio', title: 'Biografi singkat', type: 'text', rows: 3}),
  ],
  preview: {select: {title: 'name', subtitle: 'bio', media: 'photo'}},
})
