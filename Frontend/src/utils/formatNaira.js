/**
 * Formats an integer kobo amount into Naira display text (e.g. 200000 -> "₦2,000").
 * Kobo decimals are shown only when non-zero (e.g. 205050 -> "₦2,050.50").
 * @param {number} kobo
 * @returns {string}
 */
export function formatNaira(kobo) {
  if (typeof kobo !== 'number' || !Number.isFinite(kobo)) {
    return '₦0'
  }

  const isNegative = kobo < 0
  const absoluteKobo = Math.round(Math.abs(kobo))
  const wholeNaira = Math.floor(absoluteKobo / 100)
  const remainderKobo = absoluteKobo % 100

  const formattedWhole = wholeNaira.toLocaleString('en-NG')
  const prefix = isNegative ? '-₦' : '₦'

  if (remainderKobo === 0) {
    return `${prefix}${formattedWhole}`
  }

  const paddedKobo = String(remainderKobo).padStart(2, '0')
  return `${prefix}${formattedWhole}.${paddedKobo}`
}
