/**
 * Quotes shown in the Welcome screen carousel.
 * Production builds display only `approved: true` items; dev builds show all items for review.
 */
export const STREET_WISDOM_QUOTES = [
  {
    id: 'wisdom-1',
    text: 'Na who hustle dey see result.',
    approved: true,
  },
  {
    id: 'wisdom-2',
    text: 'Small small, e go reach.',
    approved: false,
  },
  {
    id: 'wisdom-3',
    text: 'No condition is permanent.',
    approved: false,
  },
]

/**
 * Returns approved quotes in production and all quotes in development.
 */
export function getVisibleStreetWisdom() {
  if (import.meta.env.DEV) {
    return STREET_WISDOM_QUOTES
  }

  return STREET_WISDOM_QUOTES.filter((quote) => quote.approved)
}
