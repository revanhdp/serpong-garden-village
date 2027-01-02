import {defineArrayMember, defineField, defineType} from 'sanity'
import {CogIcon} from '@sanity/icons/Cog'
import {editableFields} from './editableFields'

const schema = defineType({
  name: 'siteSettings',
  title: 'Kontak sales',
  type: 'document',
  icon: CogIcon,
  fields: [
    defineField({
      name: 'siteName',
      title: 'Nama situs / brand',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({name: 'description', type: 'text', rows: 3}),
    defineField({name: 'logo', type: 'contentImage'}),
    defineField({
      name: 'whatsappNumber',
      title: 'Nomor WhatsApp sales',
      type: 'string',
      description: 'Format internasional tanpa + atau spasi, contoh: 628123456789.',
      validation: (rule) => rule.regex(/^[1-9]\d{7,14}$/, {name: 'nomor internasional'}),
    }),
    defineField({name: 'whatsappMessage', title: 'Pesan awal WhatsApp', type: 'text', rows: 2}),
    defineField({name: 'email', type: 'string', validation: (rule) => rule.email()}),
    defineField({name: 'officeAddress', title: 'Alamat kantor pemasaran', type: 'text', rows: 3}),
    defineField({
      name: 'mapUrl',
      title: 'Tautan peta kantor',
      type: 'url',
      validation: (rule) => rule.uri({scheme: ['https']}),
    }),
    defineField({
      name: 'socialLinks',
      title: 'Media sosial',
      type: 'array',
      of: [defineArrayMember({type: 'callToAction'})],
    }),
    defineField({name: 'footerText', title: 'Teks footer', type: 'text', rows: 2}),
    defineField({name: 'seo', title: 'SEO default', type: 'seo'}),
  ],
  preview: {prepare: () => ({title: 'Kontak sales'})},
})

export default {...schema, fields: editableFields(schema.fields, ['whatsappNumber'])}
