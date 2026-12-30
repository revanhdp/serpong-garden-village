import {defineArrayMember, defineField, defineType} from 'sanity'
import {ImageIcon} from '@sanity/icons/Image'
import {PlayIcon} from '@sanity/icons/Play'
import {LinkIcon} from '@sanity/icons/Link'
import {HelpCircleIcon} from '@sanity/icons/HelpCircle'
import {StarIcon} from '@sanity/icons/Star'
import {TagIcon} from '@sanity/icons/Tag'

export const imageFields = [
  defineField({
    name: 'alt',
    title: 'Teks alternatif',
    type: 'string',
    description: 'Jelaskan isi foto untuk pembaca layar dan saat gambar tidak tampil.',
    validation: (rule) => rule.required(),
  }),
  defineField({name: 'caption', type: 'string'}),
]

export const contentImage = defineType({
  name: 'contentImage',
  title: 'Foto',
  type: 'image',
  icon: ImageIcon,
  options: {hotspot: true},
  fields: [
    ...imageFields,
    defineField({
      name: 'kind',
      title: 'Jenis foto',
      type: 'string',
      options: {
        list: [
          {title: 'Foto aktual', value: 'actual'},
          {title: 'Ilustrasi / rendering', value: 'rendering'},
          {title: 'Progres pembangunan', value: 'construction'},
          {title: 'Denah', value: 'floorPlan'},
          {title: 'Lainnya', value: 'other'},
        ],
      },
    }),
  ],
  preview: {select: {title: 'alt', subtitle: 'caption', media: 'asset'}},
})

export const video = defineType({
  name: 'video',
  title: 'Video',
  type: 'object',
  icon: PlayIcon,
  validation: (rule) => rule.custom((value) => {
    if (!value) return true
    const file = value.file
    const hasFile = Boolean(file && typeof file === 'object' && 'asset' in file && file.asset)
    return hasFile !== Boolean(value.url) || 'Isi salah satu sumber video: file atau tautan.'
  }),
  fields: [
    defineField({name: 'title', type: 'string', validation: (rule) => rule.required()}),
    defineField({
      name: 'file',
      title: 'Unggah video',
      type: 'file',
      options: {accept: 'video/mp4,video/webm'},
      description: 'Pilih file MP4 atau WebM.',
    }),
    defineField({
      name: 'url',
      title: 'Tautan video',
      type: 'url',
      description: 'Masukkan URL video YouTube atau Vimeo jika menggunakan tautan.',
      validation: (rule) =>
        rule
          .uri({scheme: ['https']})
          .custom((value) => {
            if (!value) return true
            try {
              const host = new URL(value).hostname.toLowerCase()
              return (
                [
                  'youtube.com',
                  'www.youtube.com',
                  'm.youtube.com',
                  'youtu.be',
                  'vimeo.com',
                  'www.vimeo.com',
                  'player.vimeo.com',
                ].includes(host) || 'Gunakan URL video YouTube atau Vimeo.'
              )
            } catch {
              return 'URL video tidak valid.'
            }
          }),
    }),
    defineField({name: 'poster', title: 'Gambar sampul', type: 'contentImage'}),
    defineField({name: 'caption', type: 'text', rows: 2}),
  ],
  preview: {select: {title: 'title', subtitle: 'url', media: 'poster'}},
})

export const callToAction = defineType({
  name: 'callToAction',
  title: 'Tombol / tautan',
  type: 'object',
  icon: LinkIcon,
  fields: [
    defineField({name: 'label', type: 'string', validation: (rule) => rule.required()}),
    defineField({
      name: 'href',
      title: 'Tujuan tautan',
      type: 'url',
      description: 'Contoh: /artikel, #kontak, https://wa.me/628123456789, atau tel:+628123456789.',
      validation: (rule) =>
        rule.required().uri({allowRelative: true, scheme: ['http', 'https', 'mailto', 'tel']}),
    }),
  ],
  preview: {select: {title: 'label', subtitle: 'href'}},
})

export const faq = defineType({
  name: 'faq',
  title: 'FAQ',
  type: 'object',
  icon: HelpCircleIcon,
  fields: [
    defineField({
      name: 'question',
      title: 'Pertanyaan',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'answer',
      title: 'Jawaban',
      type: 'text',
      rows: 4,
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {select: {title: 'question'}},
})

export const testimonial = defineType({
  name: 'testimonial',
  title: 'Testimoni',
  type: 'object',
  icon: StarIcon,
  fields: [
    defineField({
      name: 'name',
      title: 'Nama',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'role',
      title: 'Keterangan',
      type: 'string',
      description: 'Contoh: Penghuni tipe 60.',
    }),
    defineField({
      name: 'quote',
      title: 'Kutipan',
      type: 'text',
      rows: 4,
      validation: (rule) => rule.required(),
    }),
    defineField({name: 'photo', type: 'contentImage'}),
  ],
  preview: {select: {title: 'name', subtitle: 'quote', media: 'photo'}},
})

export const promotion = defineType({
  name: 'promotion',
  title: 'Promo',
  type: 'object',
  icon: TagIcon,
  fields: [
    defineField({name: 'title', type: 'string', validation: (rule) => rule.required()}),
    defineField({
      name: 'description',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required(),
    }),
    defineField({name: 'terms', title: 'Syarat dan ketentuan', type: 'text', rows: 3}),
    defineField({name: 'image', type: 'contentImage'}),
    defineField({
      name: 'startsAt',
      title: 'Mulai berlaku',
      type: 'datetime',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'endsAt',
      title: 'Berakhir',
      type: 'datetime',
      validation: (rule) => rule.required().min(rule.valueOfField('startsAt')),
    }),
    defineField({name: 'callToAction', type: 'callToAction'}),
  ],
  preview: {select: {title: 'title', subtitle: 'endsAt', media: 'image'}},
})

export const galleryMembers = [
  defineArrayMember({type: 'contentImage'}),
  defineArrayMember({type: 'video'}),
]
export const objectTypes = [contentImage, video, callToAction, faq, testimonial, promotion]
