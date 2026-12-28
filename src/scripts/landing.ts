const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
const mobile = matchMedia('(max-width: 800px)')

const menuToggle = document.querySelector<HTMLButtonElement>('#bg')
const menu = document.querySelector('#mn')

function setMenu(open: boolean) {
  menu?.classList.toggle('o', open)
  menuToggle?.setAttribute('aria-expanded', String(open))
}

menuToggle?.addEventListener('click', () => setMenu(!menu?.classList.contains('o')))
menu?.addEventListener('click', (event) => {
  if (event.target instanceof Element && event.target.closest('a')) setMenu(false)
})
document.querySelector('#nv')?.addEventListener('keydown', (event) => {
  if (event instanceof KeyboardEvent && event.key === 'Escape' && menu?.classList.contains('o')) {
    setMenu(false)
    menuToggle?.focus()
  }
})
mobile.addEventListener('change', () => setMenu(false))

const tabs = [...document.querySelectorAll<HTMLButtonElement>('[role="tab"][data-unit]')]

function selectTab(active: HTMLButtonElement) {
  for (const tab of tabs) {
    const selected = tab === active
    tab.classList.toggle('a', selected)
    tab.setAttribute('aria-selected', String(selected))
    tab.tabIndex = selected ? 0 : -1

    const panel = document.getElementById(tab.getAttribute('aria-controls') || '')
    if (panel) panel.hidden = !selected
  }
}

function selectFromHash() {
  const tab = tabs.find((item) => `#detail-${item.dataset.unit}` === location.hash)
  if (tab) selectTab(tab)
}

for (const [index, tab] of tabs.entries()) {
  tab.addEventListener('click', () => selectTab(tab))
  tab.addEventListener('keydown', (event) => {
    const destinations: Record<string, number> = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }
    if (!Object.hasOwn(destinations, event.key)) return
    event.preventDefault()
    const next = tabs[destinations[event.key]]
    selectTab(next)
    next.focus()
  })
}
for (const link of document.querySelectorAll<HTMLAnchorElement>('#cards a[href^="#detail-"]')) {
  link.addEventListener('click', () => {
    const tab = tabs.find((item) => link.hash === `#detail-${item.dataset.unit}`)
    if (tab) selectTab(tab)
  })
}
window.addEventListener('hashchange', selectFromHash)
selectFromHash()

const lightbox = document.querySelector<HTMLDialogElement>('#lb')
const lightboxImage = lightbox?.querySelector('img')

document.addEventListener('click', (event) => {
  if (!(event.target instanceof Element) || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

  const link = event.target.closest<HTMLAnchorElement>('a.zoom')
  const image = link?.querySelector('img')
  if (!link || !image || !lightbox || !lightboxImage) return

  event.preventDefault()
  lightboxImage.src = image.currentSrc || link.href
  lightboxImage.alt = image.alt
  lightbox.showModal()
})
lightbox?.addEventListener('click', (event) => {
  if (event.target === lightbox || event.target instanceof HTMLButtonElement) lightbox.close()
})

const stack = document.querySelector<HTMLButtonElement>('.stk')
const stackImages = [...(stack?.querySelectorAll('img') || [])]
let stackIndex = 0
let animatingStack = false

function rotateStack() {
  if (animatingStack || stackImages.length < 2) return
  const leaving = stackImages[stackIndex]
  stackIndex = (stackIndex + 1) % stackImages.length

  for (const [index, image] of stackImages.entries()) {
    if (image === leaving && !reducedMotion.matches) continue
    image.className = `p${(index - stackIndex + stackImages.length) % stackImages.length}`
  }
  if (reducedMotion.matches) return

  animatingStack = true
  leaving.className = 'out'
  window.setTimeout(() => {
    leaving.className = 'p2 stack-reset'
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        leaving.classList.remove('stack-reset')
        animatingStack = false
      })
    })
  }, 720)
}

stack?.addEventListener('click', rotateStack)
window.setInterval(() => {
  if (!reducedMotion.matches && !document.hidden) rotateStack()
}, 3800)

const masterplan = document.querySelector<HTMLElement>('[data-masterplan]')
const slides = [...(masterplan?.querySelectorAll('.zoom') || [])]
const dots = [...(masterplan?.querySelectorAll('.mdots button') || [])]
let slideIndex = 0
let slideTimer: number | undefined
let touchStart: number | undefined

function showSlide(index: number) {
  slideIndex = (index + slides.length) % slides.length
  slides.forEach((slide, position) => slide.classList.toggle('on', position === slideIndex))
  dots.forEach((dot, position) => {
    dot.classList.toggle('a', position === slideIndex)
    dot.setAttribute('aria-pressed', String(position === slideIndex))
  })
}

function resetSlideTimer() {
  window.clearInterval(slideTimer)
  if (mobile.matches && !reducedMotion.matches && slides.length > 1) {
    slideTimer = window.setInterval(() => {
      if (!document.hidden && !lightbox?.open && !masterplan?.contains(document.activeElement)) {
        showSlide(slideIndex + 1)
      }
    }, 5000)
  }
}

dots.forEach((dot, index) => dot.addEventListener('click', () => {
  showSlide(index)
  resetSlideTimer()
}))
masterplan?.addEventListener('touchstart', (event) => {
  touchStart = event.touches[0]?.clientX
}, { passive: true })
masterplan?.addEventListener('touchend', (event) => {
  const end = event.changedTouches[0]?.clientX
  if (mobile.matches && touchStart != null && end != null && Math.abs(end - touchStart) > 40) {
    showSlide(slideIndex + (end < touchStart ? 1 : -1))
    resetSlideTimer()
  }
  touchStart = undefined
}, { passive: true })
mobile.addEventListener('change', resetSlideTimer)
reducedMotion.addEventListener('change', resetSlideTimer)
resetSlideTimer()

const form = document.querySelector<HTMLFormElement>('form.kc')
const nameField = form?.querySelector<HTMLInputElement>('input[name="name"]')
const unitField = form?.querySelector<HTMLSelectElement>('select[name="unit"]')
const formStatus = form?.querySelector<HTMLElement>('[role="status"]')

for (const link of document.querySelectorAll<HTMLAnchorElement>('a[data-enquiry-unit][href="#kontak"]')) {
  link.addEventListener('click', () => {
    if (unitField) unitField.value = link.dataset.enquiryUnit || ''
  })
}

form?.addEventListener('submit', async (event) => {
  event.preventDefault()
  const name = nameField?.value.trim()
  if (!name) {
    nameField?.setCustomValidity('Masukkan nama Anda.')
    nameField?.reportValidity()
    return
  }

  const data = new FormData(form)
  const unit = unitField?.selectedOptions[0]?.text
  const purpose = data.get('purpose')
  const message = form.dataset.message
    ? [form.dataset.message, `Nama: ${name}`, `Tipe: ${unit}`, `Keperluan: ${purpose}`].join('\n')
    : `Halo, saya ${name}. Saya tertarik dengan tipe ${unit}. Keperluan: ${purpose}.`
  const body = encodeURIComponent(message)

  if (form.dataset.whatsapp) {
    window.open(`${form.dataset.whatsapp}?text=${body}`, '_blank', 'noopener')
  } else if (form.dataset.email) {
    location.href = `mailto:${encodeURIComponent(form.dataset.email)}?subject=Serpong%20Garden%20Village&body=${body}`
  } else if (formStatus) {
    try {
      await navigator.clipboard.writeText(message)
      formStatus.textContent = 'Kontak admin belum tersedia. Pesan Anda sudah disalin.'
    } catch {
      formStatus.textContent = `Kontak admin belum tersedia. ${message}`
    }
  }
})
nameField?.addEventListener('input', () => nameField.setCustomValidity(''))

if (!reducedMotion.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      entry.target.classList.add('v')
      observer.unobserve(entry.target)
    }
  }, { threshold: 0.12 })

  for (const element of document.querySelectorAll('.rv')) {
    element.classList.add('reveal-ready')
    observer.observe(element)
  }
}

function initUnitCoverflow() {
  const track = document.querySelector<HTMLElement>('#cards')
  const controls = document.querySelector<HTMLElement>('.unit-catalog-controls')
  if (!track || !controls) return

  const cards = [...track.querySelectorAll<HTMLElement>('.unit-card')]
  const dots = [...controls.querySelectorAll<HTMLButtonElement>('[data-unit-dot]')]
  const rotation = controls.querySelector<HTMLButtonElement>('.unit-rotation')!
  let active = 0
  let paused = false
  let visible = false
  let startX: number | undefined
  let dragged = false

  function select(index: number) {
    active = (index + cards.length) % cards.length
    cards.forEach((card, i) => {
      const offset = (i - active + cards.length) % cards.length
      let position = 'hidden'
      if (offset === 0) position = 'active'
      else if (offset === 1) position = 'next'
      else if (offset === cards.length - 1) position = 'previous'
      card.dataset.position = position
      card.setAttribute('aria-hidden', String(i !== active))
      card.querySelector<HTMLElement>('.unit-card-body')!.inert = i !== active
      dots[i].setAttribute('aria-current', String(i === active))
    })
  }

  track.classList.add('is-coverflow')
  controls.hidden = false
  select(active)
  dots.forEach((dot, index) => dot.addEventListener('click', () => select(index)))
  track.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return
    startX = event.clientX
    dragged = false
  })
  track.addEventListener('pointercancel', () => { startX = undefined })
  track.addEventListener('pointerleave', () => { startX = undefined })
  track.addEventListener('pointerup', (event) => {
    if (!event.isPrimary || startX === undefined) return
    const distance = event.clientX - startX
    startX = undefined
    dragged = Math.abs(distance) > 40
    if (dragged) select(active + (distance < 0 ? 1 : -1))
  })
  track.addEventListener('click', (event) => {
    if (dragged && event.detail > 0) {
      dragged = false
      event.preventDefault()
      event.stopImmediatePropagation()
      return
    }
    const card = event.target instanceof Element && event.target.closest<HTMLElement>('.unit-card')
    if (card && cards.indexOf(card) !== active) {
      event.preventDefault()
      event.stopImmediatePropagation()
      select(cards.indexOf(card))
    }
  }, true)

  function updateRotation() {
    rotation.hidden = reducedMotion.matches
    rotation.textContent = paused ? '▶' : 'Ⅱ'
    rotation.setAttribute('aria-label', paused ? 'Lanjutkan pergantian otomatis' : 'Jeda pergantian otomatis')
  }
  rotation.addEventListener('click', () => {
    paused = !paused
    updateRotation()
  })
  reducedMotion.addEventListener('change', updateRotation)
  updateRotation()

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting }).observe(track)
  }
  window.setInterval(() => {
    if (visible && !document.hidden && !paused && !reducedMotion.matches && startX === undefined &&
        !track.matches(':hover, :focus-within') && !controls.matches(':hover, :focus-within')) {
      select(active + 1)
    }
  }, 3600)
}
initUnitCoverflow()
