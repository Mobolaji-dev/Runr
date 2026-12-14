export const CATEGORY_LABELS = {
  PICKUP_DELIVERY: 'Pickup and delivery',
  PRINTING: 'Printing and photocopying',
  SHOPPING: 'Shopping and market runs',
  QUEUEING: 'Queueing and paperwork',
  OTHER: 'Other',
}

/**
 * Returns the sentence-case label for a task category enum,
 * with a readable fallback if an unknown value arrives.
 * @param {string | null | undefined} category
 * @returns {string}
 */
export function getCategoryLabel(category) {
  if (typeof category !== 'string' || !category.trim()) {
    return CATEGORY_LABELS.OTHER
  }

  const normalized = category.trim().toUpperCase()
  if (CATEGORY_LABELS[normalized]) {
    return CATEGORY_LABELS[normalized]
  }

  const words = normalized.toLowerCase().split('_').filter(Boolean)
  if (words.length === 0) {
    return CATEGORY_LABELS.OTHER
  }

  const firstWord = words[0].charAt(0).toUpperCase() + words[0].slice(1)
  return [firstWord, ...words.slice(1)].join(' ')
}
