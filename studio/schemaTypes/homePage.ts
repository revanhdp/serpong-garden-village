import {defineArrayMember, defineField, defineType} from 'sanity'
import {HomeIcon} from '@sanity/icons/Home'
import {StarIcon} from '@sanity/icons/Star'
import {galleryMembers} from './objects'
import {editableFields} from './editableFields'

const schema = defineType({
  name: 'homePage',
  title: 'Galeri video',
  type: 'document',
  icon: HomeIcon,
  fields: [
    defineField({name: 'headline', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'description', type: 'text', rows: 3}),
    defineField({
      name: 'heroImage',
      title: 'Foto utama',
      type: 'contentImage',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'heroVideo',
      title: 'Video tur kawasan',
      type: 'video',
      description:
        'Tampil di beranda dan halaman Galeri. Unggah file atau masukkan tautan YouTube/Vimeo.',
    }),
    defineField({
      name: 'primaryCta',
      title: 'Tombol utama',
      type: 'callToAction',
      validation: (rule) => rule.required(),
    }),
    defineField({name: 'secondaryCta', title: 'Tombol kedua', type: 'callToAction'}),
    defineField({
      name: 'highlights',
      title: 'Keunggulan',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'highlight',
          title: 'Keunggulan',
          type: 'object',
          icon: StarIcon,
          fields: [
            defineField({name: 'title', type: 'string', validation: (rule) => rule.required()}),
            defineField({name: 'description', type: 'text', rows: 2}),
            defineField({name: 'image', type: 'contentImage'}),
          ],
        }),
      ],
    }),
    defineField({
      name: 'featuredProjects',
      title: 'Proyek unggulan (sesuai urutan tampil)',
      type: 'array',
      of: [defineArrayMember({type: 'reference', to: [{type: 'project'}]})],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'featuredUnitTypes',
      title: 'Tipe unit unggulan',
      type: 'array',
      of: [defineArrayMember({type: 'reference', to: [{type: 'unitType'}]})],
      validation: (rule) => rule.unique(),
    }),
    defineField({name: 'gallery', title: 'Galeri', type: 'array', of: galleryMembers}),
    defineField({
      name: 'videos',
      title: 'Daftar video',
      type: 'array',
      description:
        'Semua video bisa dilihat di Galeri. Tandai satu video untuk beranda. Jika belum ada pilihan, video pertama akan tampil di beranda.',
      of: [defineArrayMember({type: 'video'})],
      validation: (rule) =>
        rule.custom((items) => {
          const videos = items as {featured?: boolean}[] | undefined
          return (
            !videos ||
            videos.filter(({featured}) => featured).length <= 1 ||
            'Pilih maksimal satu video untuk tampil di beranda.'
          )
        }),
    }),
    defineField({
      name: 'promotions',
      title: 'Promo',
      type: 'array',
      of: [defineArrayMember({type: 'promotion'})],
    }),
    defineField({
      name: 'testimonials',
      title: 'Testimoni',
      type: 'array',
      of: [defineArrayMember({type: 'testimonial'})],
    }),
    defineField({
      name: 'faqs',
      title: 'FAQ',
      type: 'array',
      of: [defineArrayMember({type: 'faq'})],
    }),
    defineField({
      name: 'featuredArticles',
      title: 'Artikel pilihan',
      type: 'array',
      of: [defineArrayMember({type: 'reference', to: [{type: 'article'}]})],
      validation: (rule) => rule.unique(),
    }),
    defineField({name: 'contactCta', title: 'Ajakan menghubungi sales', type: 'callToAction'}),
    defineField({name: 'seo', type: 'seo'}),
  ],
  preview: {prepare: () => ({title: 'Galeri video'})},
})

export default {...schema, fields: editableFields(schema.fields, ['videos'])}
