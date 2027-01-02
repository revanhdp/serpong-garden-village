import { photoUrl, type UnitContent } from './content'

export const brand = 'Serpong Garden Village'
export const footerText = '© 2026 Serpong Garden Village · HIPILAND. Developed by PT Hakiki Persada Indah.'

export const landingMedia = '/media/landing'
const daisyImages = [
  { src: `${landingMedia}/daisy-front.jpg`, alt: 'Tampak depan Daisy' },
  { src: `${landingMedia}/daisy-garden.jpg`, alt: 'Ilustrasi taman Daisy' },
  { src: `${landingMedia}/daisy-backyard.jpg`, alt: 'Ilustrasi halaman belakang Daisy' },
]

const referenceUnits = [
  { slug: 'cattleya', title: 'Cattleya', landArea: 60, buildingArea: 30, dimensions: '6 × 10', startingPrice: 300_000_000, priceNote: 'Cicilan 2.3 jutaan/bulan' },
  { slug: 'alexandra', title: 'Alexandra', landArea: 60, buildingArea: 30, dimensions: '6 × 10', startingPrice: 400_000_000, priceNote: 'Cicilan 2.5 jutaan/bulan' },
  { slug: 'laurent', title: 'Laurent', landArea: 72, buildingArea: 36, dimensions: '6 × 12', startingPrice: 500_000_000, priceNote: 'Cicilan 2.9 jutaan/bulan' },
  { slug: 'daisy', title: 'Daisy', landArea: 60, buildingArea: 30, dimensions: '6 × 10', startingPrice: 300_000_000, priceNote: 'Cicilan 1.9 jutaan/bulan' },
]

const standardDescription = 'Rumah modern dengan 2 kamar tidur, 1 kamar mandi, dan 1 carport'
const mezzanineDescription = `${standardDescription}, plus opsi mezzanine di Serpong Garden Village.`
const referenceDescriptions: Record<string, string> = {
  cattleya: `${standardDescription} di Serpong Garden Village.`,
  alexandra: mezzanineDescription,
  laurent: mezzanineDescription,
  daisy: 'Daisy adalah rumah untuk keluarga muda di Serpong Garden Village, mulai harga terjangkau. Rumah modern dengan pilihan luas tanah beragam, desain modern, lokasi strategis, konsep rumah tumbuh, aman dan nyaman untuk kehidupan keluarga. Mulai dari versi compact, bisa tumbuh sesuai kebutuhan keluarga.',
}

const interiorImages = [
  { src: `${landingMedia}/kamar-utama.jpg`, caption: 'Kamar utama' },
  { src: `${landingMedia}/kamar-anak.jpg`, caption: 'Kamar anak' },
  { src: `${landingMedia}/ruang-keluarga.jpg`, caption: 'Ruang keluarga' },
  { src: `${landingMedia}/mezzanine.jpg`, caption: 'Area mezzanine' },
  { src: `${landingMedia}/dapur.jpg`, caption: 'Dapur' },
  { src: `${landingMedia}/ruang-tamu.jpg`, caption: 'Ruang tamu' },
  { src: `${landingMedia}/ruang-keluarga-tampak-atas.jpg`, caption: 'Ruang keluarga tampak atas' },
]

const idr = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 })
export function formatUnitPrice(price: number) {
  return price % 1_000_000 === 0 ? `Rp${price / 1_000_000} juta` : idr.format(price)
}

export function landingUnits(published: UnitContent[]) {
  const local = referenceUnits.map((unit) => ({
    ...unit, description: referenceDescriptions[unit.slug], bedrooms: 2, bathrooms: 1, carports: 1,
  }))
  const bySlug = new Map(published.map((unit) => [unit.slug, unit]))
  const catalog: UnitContent[] = published.length
    ? [...local.flatMap(({ slug }) => bySlug.get(slug) ?? []),
        ...published.filter(({ slug }) => !local.some((unit) => unit.slug === slug))]
    : local

  return catalog.map((unit) => {
    const { slug } = unit
    const reference = local.find((item) => item.slug === slug)
    const title = unit.title?.trim() || reference?.title || slug
    const facade = {
      src: photoUrl(unit.coverImage, 1200) || `${landingMedia}/${reference ? `${slug}-front` : 'hero'}.jpg`,
      alt: unit.coverImage?.alt || `Tampak depan ${title}`,
      caption: unit.coverImage?.caption || unit.coverImage?.alt || `Tampak depan ${title}`,
    }
    const plans = (unit.floorPlans ?? []).flatMap((plan) => {
      const src = photoUrl(plan, 1200)
      const alt = plan.alt || `Denah ${title}`
      return src ? [{ src, alt, caption: plan.caption || alt }] : []
    })
    const galleryPhotos = (unit.gallery ?? []).flatMap((item) => {
      const src = photoUrl(item, 1200)
      const alt = item.alt || `Foto ${title}`
      return src ? [{ src, alt, caption: item.caption || alt, kind: item.kind }] : []
    })
    const fallbackPhotos = [
      ...interiorImages.map((photo) => ({ ...photo, alt: photo.caption })),
      ...(slug === 'daisy' ? daisyImages.slice(1).map((photo) => ({ ...photo, caption: photo.alt })) : []),
    ]
    const planLabel = `Denah ${title}`
    const fallbackPlans = reference ? [{ src: `${landingMedia}/${slug}-plan.jpg`, alt: planLabel, caption: planLabel }] : []
    const features = [
      unit.bedrooms != null && `${unit.bedrooms} KT`,
      unit.bathrooms != null && `${unit.bathrooms} KM`,
      unit.floors != null && `${unit.floors} lantai`,
      unit.carports != null && `${unit.carports} carport`,
    ].filter(Boolean).join(' · ')

    return {
      ...unit,
      title,
      facade,
      photos: [
        facade,
        ...(plans.length ? plans : fallbackPlans),
        ...(galleryPhotos.length ? galleryPhotos : reference ? fallbackPhotos : []),
      ],
      galleryPhotos,
      features,
    }
  })
}

export function daisyHighlights(units: ReturnType<typeof landingUnits>) {
  const daisy = units.find(({ slug }) => slug === 'daisy')
  return daisy ? [daisy.facade, ...daisyImages.slice(1)] : daisyImages
}
