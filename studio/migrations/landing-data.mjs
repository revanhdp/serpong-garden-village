// Source snapshot: Serpong Garden Village landing page and its local illustrations.
export const brand = 'Serpong Garden Village'
const address = 'Lumpang, Kec. Parung Panjang, Kab. Bogor, Jawa Barat 16360'
const introduction = 'Kawasan hunian persembahan HIPILAND di Parung Panjang menghadirkan perpaduan lingkungan hijau, taman buah, dan fasilitas kawasan dalam suasana asri, aman, nyaman untuk kehidupan keluarga.'
const house = 'Rumah modern dengan 2 kamar tidur, 1 kamar mandi, dan 1 carport'
const units = [
  ['Cattleya', 60, 30, '6 × 10', 300000000, '2.3'],
  ['Alexandra', 60, 30, '6 × 10', 400000000, '2.5'],
  ['Laurent', 72, 36, '6 × 12', 500000000, '2.9'],
  ['Daisy', 60, 30, '6 × 10', 300000000, '1.9'],
]
export const unitSlugs = units.map(([title]) => title.toLowerCase())
const interiors = [
  ['kamar-utama', 'Kamar utama'], ['kamar-anak', 'Kamar anak'],
  ['ruang-keluarga', 'Ruang keluarga'], ['mezzanine', 'Area mezzanine'],
  ['dapur', 'Dapur'], ['ruang-tamu', 'Ruang tamu'], ['ruang-keluarga-tampak-atas', 'Ruang keluarga tampak atas'],
]
const nearby = [
  ['Stasiun Parung Panjang', 5], ['Pasar Parung Panjang', 5], ['Fasilitas Kesehatan', 5],
  ['Wisata Situ Rabak', 10], ['Pintu Tol Serbaraja', 15], ['Pusat Pendidikan & Kampus', 15], ['Wisata Gunung Dago', 15],
]
const highlights = [
  'Cicilan KPR mulai 1 jt/bulan', 'KPR Spesial bunga start 2%', 'Subsidi biaya KPR + BPHTB & SHM*',
  'Free Mezzanin & Canopy', 'Free Digital Smart Door Lock',
]
const promotions = [
  ['FREE DP 5%', 'Promo untuk semua tipe rumah'],
  ['Free AC & Kanopi', 'Promo untuk semua tipe rumah'],
  ['Subsidi biaya akad', 'Max 15 Juta, termasuk biaya surat-surat & notaris'],
  ['Cluster Bougenville', 'Free Mezzanine, Smart Doorlock & Kompor Induksi. Ditambah subsidi angsuran 6x max 2 Juta.'],
  ['Cluster Amaryllis & Dahlia', 'Subsidi biaya sumur bor max 5 Juta. Ditambah subsidi angsuran 6x max 2 Juta.'],
]

export function landingDocuments({image, projectRef, unitRefs}) {
  const slug = (current) => ({_type: 'slug', current})
  const cta = {_type: 'callToAction', label: 'Jadwalkan Visit', href: '#kontak'}
  const documents = {
    siteSettings: {
      _type: 'siteSettings', siteName: brand, logo: image('logo.png', brand), officeAddress: address,
      description: 'Hunian asri idaman keluarga. ' + introduction,
      footerText: '© 2026 Serpong Garden Village · HIPILAND. Developed by PT Hakiki Persada Indah.',
    },
    project: {
      _type: 'project', title: brand, slug: slug('serpong-garden-village'), address, city: 'Kabupaten Bogor', province: 'Jawa Barat',
      description: 'Sebuah kawasan perumahan yang mengusung konsep taman dan buah seluas 18 hektar yang dikelilingi oleh pepohonan dan pemandangan pegunungan yang masih asri.',
      coverImage: image('hero.jpg', brand), sitePlan: image('masterplan.jpg', 'Masterplan Serpong Garden Village'),
      gallery: [image('bougenville.jpg', 'Cluster Bougenville')],
      nearbyPlaces: nearby.map(([name, travelTimeMinutes], i) => ({_type: 'nearbyPlace', _key: 'place-' + i, name, travelTimeMinutes})),
    },
    homePage: {
      _type: 'homePage', headline: brand, description: introduction, heroImage: image('hero.jpg', brand), primaryCta: cta,
      highlights: highlights.map((title, i) => ({_type: 'highlight', _key: 'highlight-' + i, title})),
      featuredProjects: [projectRef], featuredUnitTypes: unitRefs,
      promotions: promotions.map(([title, description], i) => ({
        _type: 'promotion', _key: 'promo-' + i, title, description, terms: 'Syarat dan ketentuan berlaku.',
      })),
    },
  }
  for (const [title, landArea, buildingArea, dimensions, startingPrice, installment] of units) {
    const key = title.toLowerCase()
    const photos = key === 'daisy'
      ? [...interiors, ['daisy-garden', 'Ilustrasi taman Daisy'], ['daisy-backyard', 'Ilustrasi halaman belakang Daisy']]
      : interiors
    const mezzanine = key === 'laurent' || key === 'alexandra'
    documents[key] = {
      _type: 'unitType', title, slug: slug(key), project: projectRef, landArea, buildingArea, dimensions, startingPrice,
      priceNote: 'Cicilan ' + installment + ' jutaan/bulan', bedrooms: 2, bathrooms: 1, carports: 1,
      description: key === 'daisy'
        ? 'Daisy adalah rumah untuk keluarga muda di Serpong Garden Village, mulai harga terjangkau. Rumah modern dengan pilihan luas tanah beragam, desain modern, lokasi strategis, konsep rumah tumbuh, aman dan nyaman. Mulai dari versi compact, bisa tumbuh sesuai kebutuhan keluarga.'
        : house + (mezzanine ? ', plus opsi mezzanine' : '') + ' di Serpong Garden Village.',
      coverImage: image(key + '-front.jpg', 'Tampak depan ' + title),
      floorPlans: [image(key + '-plan.jpg', 'Denah ' + title)],
      gallery: photos.map(([name, caption]) => image(name + '.jpg', caption)),
    }
  }
  return documents
}
