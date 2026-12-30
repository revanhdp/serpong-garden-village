import { embedUrl, photoUrl, safeHref, videoFileUrl, type Unit } from './content'

export const landingMedia = '/media/landing'
export const daisyImages = [
  { src: `${landingMedia}/daisy-front.jpg`, alt: 'Tampak depan Daisy' },
  { src: `${landingMedia}/daisy-garden.jpg`, alt: 'Ilustrasi taman Daisy' },
  { src: `${landingMedia}/daisy-backyard.jpg`, alt: 'Ilustrasi halaman belakang Daisy' },
]

const referenceUnits = [
  { slug: 'cattleya', title: 'Cattleya', landArea: 60, buildingArea: 30, dimensions: '6 × 10', price: '300 Jutaan', installment: '2.3 jutaan' },
  { slug: 'alexandra', title: 'Alexandra', landArea: 60, buildingArea: 30, dimensions: '6 × 10', price: '400 Jutaan', installment: '2.5 jutaan' },
  { slug: 'laurent', title: 'Laurent', landArea: 72, buildingArea: 36, dimensions: '6 × 12', price: '500 Jutaan', installment: '2.9 jutaan' },
  { slug: 'daisy', title: 'Daisy', landArea: 60, buildingArea: 30, dimensions: '6 × 10', price: '300 Jutaan', installment: '1.9 jutaan' },
]

const standardDescription = 'Rumah modern dengan 2 kamar tidur, 1 kamar mandi, dan 1 carport'
const mezzanineDescription = `${standardDescription}, plus opsi mezzanine di Serpong Garden Village.`
const referenceDescriptions: Record<string, string> = {
  cattleya: `${standardDescription} di Serpong Garden Village.`,
  alexandra: mezzanineDescription,
  laurent: mezzanineDescription,
  daisy: 'Rumah tumbuh untuk keluarga muda. Mulai dari versi compact, bisa berkembang sesuai kebutuhan keluarga.',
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

export const IDR = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 })
const number = new Intl.NumberFormat('id-ID')

export function landingUnits(published?: Unit[]) {
  const entries = published
    ? published.map((unit) => ({
        slug: unit.slug,
        title: unit.title,
        unit,
        reference: referenceUnits.find(({ slug }) => slug === unit.slug),
      }))
    : referenceUnits.map((reference) => ({
        slug: reference.slug,
        title: reference.title,
        unit: undefined,
        reference,
      }))

  return entries.map(({ slug, title, unit, reference }) => {
    const facade = {
      src: photoUrl(unit?.coverImage, 1200) || `${landingMedia}/${reference ? `${reference.slug}-front` : 'hero'}.jpg`,
      caption: unit?.coverImage?.alt || `Tampak depan ${title}`,
    }
    const publishedPlans = (unit?.floorPlans || []).flatMap((plan) => {
      const src = photoUrl(plan, 1200)
      return src ? [{ src, caption: plan.alt || `Denah ${title}` }] : []
    })
    const plans = unit || !reference
      ? publishedPlans
      : [{ src: `${landingMedia}/${reference.slug}-plan.jpg`, caption: `Denah ${title}` }]

    const dimensions = unit ?? reference
    const landArea = dimensions?.landArea
    const buildingArea = dimensions?.buildingArea
    const price = unit
      ? unit.startingPrice && (unit.startingPrice % 1_000_000 === 0
        ? `${number.format(unit.startingPrice / 1_000_000)} Juta`
        : IDR.format(unit.startingPrice))
      : reference?.price
    const galleryPhotos = unit?.gallery?.flatMap((item) => {
      if (item._type !== 'contentImage') return []
      const src = photoUrl(item, 1200)
      return src ? [{ src, caption: item.caption || item.alt || title }] : []
    })
    const photos = [
      facade,
      ...plans,
      ...(unit ? galleryPhotos || [] : interiorImages),
      ...(!unit && reference?.slug === 'daisy' ? daisyImages.slice(1).map(({ src, alt }) => ({
        src, caption: alt,
      })) : []),
    ]

    return {
      slug, title, facade, photos, landArea, buildingArea, price,
      videos: unit?.gallery?.filter((item) =>
        item._type === 'video' && (videoFileUrl(item) || embedUrl(item.url))) || [],
      dimensions: dimensions?.dimensions,
      installment: unit?.priceNote || (!unit && reference ? `Cicilan ${reference.installment}/bulan` : undefined),
      brochure: safeHref(unit?.brochureUrl),
      description: unit?.description,
      cardDescription: unit ? unit.description : referenceDescriptions[slug],
      specifications: unit?.specifications,
      features: [
        unit?.bedrooms != null && `${unit.bedrooms} KT`,
        unit?.bathrooms != null && `${unit.bathrooms} KM`,
        unit?.carports != null && `${unit.carports} carport`,
      ].filter(Boolean).join(' · '),
    }
  })
}
