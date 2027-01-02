type PixelEvent =
  | ['track', 'Lead', Record<string, never>, { eventID: string }]
  | ['trackCustom', 'WhatsAppClick']

function track(...event: PixelEvent) {
  const browser = window as Window & { fbq?: (...args: PixelEvent) => void }
  try {
    browser.fbq?.(...event)
  } catch {
    // Tracking must not interrupt form submission or navigation.
  }
}

export function trackLead(eventID: string) {
  track('track', 'Lead', {}, { eventID })
}

export function trackWhatsAppClick() {
  track('trackCustom', 'WhatsAppClick')
}
