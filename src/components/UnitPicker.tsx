import { useEffect, useState } from 'react'
import { Tabs } from 'radix-ui'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowUpRight, BedDouble, Bath, CarFront, Ruler } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { Unit } from '@/lib/content'

type DetailUnit = Pick<Unit, 'slug' | 'title' | 'description' | 'specifications' | 'bedrooms' | 'bathrooms' | 'carports' | 'landArea' | 'buildingArea'> & {
  image?: string; imageAlt?: string; floorPlan?: string; floorPlanAlt?: string; brochure?: string
}

export default function UnitPicker({ units }: { units: DetailUnit[] }) {
  const [value, setValue] = useState(units[0].slug)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const selectFromHash = () => {
      const slug = location.hash.slice(1).replace(/^detail-/, '')
      if (units.some((unit) => unit.slug === slug)) setValue(slug)
    }
    selectFromHash()
    window.addEventListener('hashchange', selectFromHash)
    const selectFromCard = (event: Event) => setValue((event as CustomEvent<string>).detail)
    window.addEventListener('sgv:select-unit', selectFromCard)
    return () => {
      window.removeEventListener('hashchange', selectFromHash)
      window.removeEventListener('sgv:select-unit', selectFromCard)
    }
  }, [units])

  return (
    <Tabs.Root value={value} onValueChange={setValue}>
      <Tabs.List aria-label="Pilih tipe rumah" className="unit-tabs">
        {units.map((unit) => <Tabs.Trigger key={unit.slug} value={unit.slug}>{unit.title}</Tabs.Trigger>)}
      </Tabs.List>
      {units.map((unit) => (
        <Tabs.Content key={unit.slug} value={unit.slug} className="unit-panel">
          <motion.div
            key={unit.slug}
            className="unit-detail"
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.28, ease: 'easeOut' }}
          >
            {(unit.floorPlan || unit.image) && (
              <figure className={unit.floorPlan ? 'unit-detail-image is-plan' : 'unit-detail-image'}>
                <img loading="lazy" decoding="async" src={unit.floorPlan || unit.image} alt={(unit.floorPlan ? unit.floorPlanAlt : unit.imageAlt) || ''} />
                <figcaption>{unit.floorPlan ? 'Denah rumah' : 'Ilustrasi arsitektur'}</figcaption>
              </figure>
            )}
            <div className="unit-detail-copy">
              <h3>{unit.title}</h3>
              {unit.description && <p>{unit.description}</p>}
              <dl className="specifications">
                {[
                  { label: 'Luas tanah', value: unit.landArea, suffix: ' m²', Icon: Ruler },
                  { label: 'Luas bangunan', value: unit.buildingArea, suffix: ' m²', Icon: Ruler },
                  { label: 'Kamar tidur', value: unit.bedrooms, suffix: '', Icon: BedDouble },
                  { label: 'Kamar mandi', value: unit.bathrooms, suffix: '', Icon: Bath },
                  { label: 'Carport', value: unit.carports, suffix: '', Icon: CarFront },
                ].filter((spec) => spec.value != null).map(({ label, value, suffix, Icon }) => (
                  <div key={label}><dt><Icon aria-hidden="true" size={16} />{label}</dt><dd>{value}{suffix}</dd></div>
                ))}
              </dl>
              {unit.specifications && <p className="whitespace-pre-line">{unit.specifications}</p>}
              <div className="flex flex-wrap gap-3">
                <Button asChild><a href="#kontak" data-enquiry-unit={unit.slug}>Survei tipe ini <ArrowUpRight aria-hidden="true" /></a></Button>
                {unit.brochure && <Button asChild variant="outline"><a href={unit.brochure}>Brosur PDF</a></Button>}
              </div>
            </div>
          </motion.div>
        </Tabs.Content>
      ))}
    </Tabs.Root>
  )
}
