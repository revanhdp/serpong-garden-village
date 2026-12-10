import type { Media, Unit } from './content'

export const demoHero = '/media/rumah-utama.webp'

export const demoUnits: Unit[] = [
  { _id: 'cattleya', slug: 'cattleya', title: 'Cattleya', startingPrice: 300_000_000, landArea: 60, buildingArea: 30, bedrooms: 2, bathrooms: 1, carports: 1, coverImage: { _type: 'contentImage', src: demoHero, alt: 'Ilustrasi fasad Cattleya' } },
  { _id: 'alexandra', slug: 'alexandra', title: 'Alexandra', startingPrice: 400_000_000, landArea: 60, buildingArea: 30, coverImage: { _type: 'contentImage', src: '/media/alexandra.webp', alt: 'Ilustrasi fasad Alexandra' } },
  { _id: 'laurent', slug: 'laurent', title: 'Laurent', startingPrice: 500_000_000, landArea: 72, buildingArea: 36, coverImage: { _type: 'contentImage', src: '/media/fasad.webp', alt: 'Ilustrasi fasad Laurent' } },
  { _id: 'daisy', slug: 'daisy', title: 'Daisy', startingPrice: 300_000_000, landArea: 60, buildingArea: 30, coverImage: { _type: 'contentImage', src: '/media/daisy.webp', alt: 'Ilustrasi fasad Daisy' } },
]

export const demoGallery: Media[] = [
  { _type: 'contentImage', src: '/media/interior.webp', alt: 'Interior dengan lantai kayu dan cahaya alami', caption: 'Ruang untuk berkumpul' },
  { _type: 'contentImage', src: '/media/ruang-keluarga.webp', alt: 'Interior terbuka dengan palet warna hangat', caption: 'Interior bernuansa hangat' },
  { _type: 'contentImage', src: '/media/fasad.webp', alt: 'Fasad rumah dengan vegetasi di sekelilingnya', caption: 'Arsitektur dan ruang hijau' },
]
