import {defineArrayMember, defineField, defineType} from 'sanity'
import {PinIcon} from '@sanity/icons/Pin'
import {parseCoordinates} from '../../shared/siteInputs'
import {galleryMembers} from './objects'
import {editableFields} from './editableFields'

const schema = defineType({
  name: 'project',
  title: 'Lokasi kawasan',
  type: 'document',
  icon: PinIcon,
  fields: [
    defineField({
      name: 'title',
      title: 'Nama proyek',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      type: 'slug',
      options: {source: 'title', maxLength: 96},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'description',
      type: 'text',
      rows: 5,
      validation: (rule) => rule.required(),
    }),
    defineField({name: 'coverImage', type: 'contentImage', validation: (rule) => rule.required()}),
    defineField({
      name: 'marketingStatus',
      title: 'Status pemasaran',
      type: 'string',
      initialValue: 'comingSoon',
      options: {
        list: [
          {title: 'Segera hadir', value: 'comingSoon'},
          {title: 'Dipasarkan', value: 'selling'},
          {title: 'Terjual habis', value: 'soldOut'},
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'address',
      title: 'Alamat',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'city',
      title: 'Kota / kabupaten',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({name: 'province', title: 'Provinsi', type: 'string'}),
    defineField({name: 'location', title: 'Koordinat lokasi', type: 'geopoint'}),
    defineField({
      name: 'coordinates',
      title: 'Koordinat Google Maps',
      type: 'string',
      description:
        'Klik kanan pada titik di Google Maps, klik angka koordinat untuk menyalinnya, lalu tempel di sini. Contoh: -6.3587665, 106.5565657.',
      validation: (rule) =>
        rule.custom(
          (value) =>
            !value ||
            !!parseCoordinates(value) ||
            'Masukkan latitude dan longitude yang dipisahkan koma.',
        ),
    }),
    defineField({
      name: 'mapUrl',
      title: 'Tautan Google Maps',
      type: 'url',
      description: 'Tautan yang dibuka saat pengunjung menekan tombol Buka di Google Maps.',
      validation: (rule) => rule.uri({scheme: ['https']}),
    }),
    defineField({
      name: 'mapEmbedUrl',
      title: 'Peta interaktif Google Maps',
      type: 'url',
      description:
        'Di Google Maps, pilih Bagikan → Sematkan peta, lalu salin hanya URL dari atribut src.',
      validation: (rule) =>
        rule
          .uri({scheme: ['https']})
          .custom(
            (value) =>
              !value ||
              /^https:\/\/www\.google\.com\/maps\/embed(?:\/v1\/[a-z]+)?\?/.test(value) ||
              'Gunakan URL sematan dari Google Maps.',
          ),
    }),
    defineField({
      name: 'amenities',
      title: 'Fasilitas kawasan',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'nearbyPlaces',
      title: 'Lokasi sekitar',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'nearbyPlace',
          type: 'object',
          icon: PinIcon,
          fields: [
            defineField({
              name: 'name',
              title: 'Nama tempat',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'distanceKm',
              title: 'Jarak (km)',
              type: 'number',
              validation: (rule) => rule.min(0),
            }),
            defineField({
              name: 'travelTimeMinutes',
              title: 'Estimasi perjalanan (menit)',
              type: 'number',
              validation: (rule) => rule.integer().positive(),
            }),
          ],
          preview: {select: {title: 'name'}},
        }),
      ],
    }),
    defineField({
      name: 'gallery',
      title: 'Galeri / progres pembangunan',
      type: 'array',
      of: galleryMembers,
    }),
    defineField({name: 'sitePlan', title: 'Denah kawasan', type: 'contentImage'}),
    defineField({
      name: 'brochure',
      title: 'Brosur PDF',
      type: 'file',
      options: {accept: 'application/pdf'},
    }),
    defineField({
      name: 'faqs',
      title: 'FAQ proyek',
      type: 'array',
      of: [defineArrayMember({type: 'faq'})],
    }),
    defineField({name: 'callToAction', type: 'callToAction'}),
    defineField({name: 'seo', type: 'seo'}),
  ],
  preview: {select: {title: 'title', subtitle: 'city', media: 'coverImage'}},
})

export default {
  ...schema,
  fields: editableFields(schema.fields, ['coordinates']),
}
