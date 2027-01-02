import {defineArrayMember, defineField, defineType} from 'sanity'
import {HomeIcon} from '@sanity/icons/Home'
import {editableFields} from './editableFields'

const schema = defineType({
  name: 'unitType',
  title: 'Tipe unit',
  type: 'document',
  icon: HomeIcon,
  fields: [
    defineField({
      name: 'title',
      title: 'Nama tipe',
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
      name: 'project',
      title: 'Proyek / perumahan',
      type: 'reference',
      to: [{type: 'project'}],
      validation: (rule) => rule.required(),
    }),
    defineField({name: 'description', title: 'Deskripsi unit', type: 'text', rows: 4}),
    defineField({name: 'coverImage', title: 'Foto fasad', type: 'contentImage'}),
    defineField({
      name: 'availability',
      title: 'Ketersediaan',
      type: 'string',
      initialValue: 'comingSoon',
      options: {
        list: [
          {title: 'Segera hadir', value: 'comingSoon'},
          {title: 'Tersedia', value: 'available'},
          {title: 'Terbatas', value: 'limited'},
          {title: 'Terjual habis', value: 'soldOut'},
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'startingPrice',
      title: 'Harga mulai (IDR)',
      type: 'number',
      description:
        'Isi nominal rupiah, contoh: 850000000. Kosongkan jika harga harus ditanyakan ke sales.',
      validation: (rule) => rule.integer().positive(),
    }),
    defineField({
      name: 'priceNote',
      title: 'Keterangan harga',
      type: 'string',
      description: 'Contoh: Harga belum termasuk pajak; dapat berubah sewaktu-waktu.',
    }),
    defineField({
      name: 'landArea',
      title: 'Luas tanah (m²)',
      type: 'number',
      validation: (rule) => rule.required().positive(),
    }),
    defineField({
      name: 'buildingArea',
      title: 'Luas bangunan (m²)',
      type: 'number',
      validation: (rule) => rule.required().positive(),
    }),
    defineField({name: 'dimensions', title: 'Dimensi tanah (m)', type: 'string'}),
    defineField({
      name: 'bedrooms',
      title: 'Kamar tidur',
      type: 'number',
      validation: (rule) => rule.required().integer().min(0),
    }),
    defineField({
      name: 'bathrooms',
      title: 'Kamar mandi',
      type: 'number',
      validation: (rule) => rule.required().integer().min(0),
    }),
    defineField({
      name: 'floors',
      title: 'Jumlah lantai',
      type: 'number',
      validation: (rule) => rule.integer().positive(),
    }),
    defineField({
      name: 'carports',
      title: 'Kapasitas parkir mobil',
      type: 'number',
      validation: (rule) => rule.integer().min(0),
    }),
    defineField({name: 'specifications', title: 'Spesifikasi bangunan', type: 'text', rows: 6}),
    defineField({
      name: 'floorPlans',
      title: 'Denah unit',
      type: 'array',
      of: [defineArrayMember({type: 'contentImage'})],
    }),
    defineField({
      name: 'gallery',
      title: 'Galeri foto unit',
      type: 'array',
      description: 'Tambah foto show unit dan atur urutan tampilnya.',
      of: [defineArrayMember({type: 'contentImage'})],
    }),
    defineField({
      name: 'brochure',
      title: 'Brosur PDF',
      type: 'file',
      options: {accept: 'application/pdf'},
    }),
    defineField({name: 'callToAction', type: 'callToAction'}),
    defineField({name: 'seo', type: 'seo'}),
  ],
  preview: {select: {title: 'title', subtitle: 'project.title', media: 'coverImage'}},
})

export default {
  ...schema,
  fields: editableFields(schema.fields, [
    'title',
    'description',
    'startingPrice',
    'priceNote',
    'landArea',
    'buildingArea',
    'dimensions',
    'bedrooms',
    'bathrooms',
    'floors',
    'carports',
    'specifications',
    'coverImage',
    'floorPlans',
    'gallery',
  ]),
}
