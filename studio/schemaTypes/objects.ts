import {defineArrayMember, defineField, defineType} from 'sanity'
import {getTikTokShortLink, getVideoEmbed} from '../../shared/siteInputs'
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

function hasVideoUpload(file: unknown) {
  if (!file || typeof file !== 'object' || !('asset' in file)) return false
  const asset = file.asset
  return !!(asset && typeof asset === 'object' && '_ref' in asset && asset._ref)
}

export const video = defineType({
  name: 'video',
  title: 'Video',
  type: 'object',
  icon: PlayIcon,
  validation: (rule) =>
    rule.custom((value) => {
      if (!value) return true
      return hasVideoUpload(value.file) || !!value.url || 'Unggah file video atau isi tautan video.'
    }),
  fields: [
    defineField({name: 'title', type: 'string', validation: (rule) => rule.required()}),
    defineField({
      name: 'file',
      title: 'Unggah file video',
      type: 'file',
      options: {accept: 'video/mp4,video/webm'},
      description: 'Gunakan MP4 dengan codec H.264 atau WebM. File unggahan dipakai jika kedua sumber diisi.',
    }),
    defineField({
      name: 'url',
      title: 'Tautan video (opsional untuk unggahan)',
      type: 'url',
      description:
        'Boleh dikosongkan jika sudah unggah file. Video TikTok tampil sebagai kartu yang bisa diklik untuk diputar.',
      validation: (rule) =>
        rule
          .uri({scheme: ['https']})
          .custom(
            (value) =>
              !value ||
              !!getVideoEmbed(value) ||
              !!getTikTokShortLink(value) ||
              'Masukkan tautan langsung ke video dari salah satu platform yang didukung.',
          ),
    }),
    defineField({
      name: 'featured',
      title: 'Tampilkan di beranda',
      type: 'boolean',
      hidden: ({document}) => document?._type !== 'homePage',
    }),
    defineField({
      name: 'poster',
      title: 'Gambar sampul',
      type: 'contentImage',
      hidden: ({parent}) => {
        const embed = getVideoEmbed(parent?.url)
        return Boolean(embed && !embed.url.startsWith('https://www.tiktok.com/')) && !hasVideoUpload(parent?.file)
      },
    }),
    defineField({name: 'caption', type: 'text', rows: 2}),
  ],
  preview: {
    select: {title: 'title', url: 'url', media: 'poster', featured: 'featured', file: 'file.asset._ref'},
    prepare: ({title, url, media, featured, file}) => ({
      title,
      subtitle: featured ? 'Tampil di beranda' : file ? 'File unggahan' : url,
      media,
    }),
  },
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
      validation: (rule, context) => context?.hidden ? rule.skip() : rule.required(),
    }),
    defineField({
      name: 'endsAt',
      title: 'Berakhir',
      type: 'datetime',
      validation: (rule, context) =>
        context?.hidden ? rule.skip() : rule.required().min(rule.valueOfField('startsAt')),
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
