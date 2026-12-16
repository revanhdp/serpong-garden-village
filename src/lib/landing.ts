import { photoUrl, safeHref, type Unit } from './content'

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

export function landingUnits(published: Unit[]) {
  const entries = published.length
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
      return src ? [{ src, caption: plan.alt || `Denah ${title}`, floorPlan: true }] : []
    })
    const plans = publishedPlans.length || !reference
      ? publishedPlans
      : [{ src: `${landingMedia}/${reference.slug}-plan.jpg`, caption: `Denah ${title}`, floorPlan: true }]

    const dimensions = unit?.landArea != null || unit?.buildingArea != null ? unit : reference
    const landArea = dimensions?.landArea
    const buildingArea = dimensions?.buildingArea
    const price = unit
      ? unit.startingPrice && (unit.startingPrice % 1_000_000 === 0
        ? `${number.format(unit.startingPrice / 1_000_000)} Juta`
        : IDR.format(unit.startingPrice))
      : reference?.price
    const photos = [
      { ...facade, floorPlan: false },
      ...plans,
      ...interiorImages.map((image) => ({ ...image, floorPlan: false })),
      ...(reference?.slug === 'daisy' ? daisyImages.slice(1).map((image, index) => ({
        src: image.src, caption: `Daisy ${index + 2}`, floorPlan: false,
      })) : []),
    ]

    return {
      slug, title, facade, photos, landArea, buildingArea, price,
      dimensions: dimensions === reference ? reference?.dimensions : undefined,
      installment: unit?.priceNote || (!unit && reference ? `Cicilan ${reference.installment}/bulan` : undefined),
      brochure: safeHref(unit?.brochureUrl),
      description: unit?.description,
      specifications: unit?.specifications,
      features: [
        unit?.bedrooms != null && `${unit.bedrooms} KT`,
        unit?.bathrooms != null && `${unit.bathrooms} KM`,
        unit?.carports != null && `${unit.carports} carport`,
      ].filter(Boolean).join(' · '),
    }
  })
}
