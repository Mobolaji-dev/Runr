const LAGOS_TIME_ZONE = 'Africa/Lagos'

const lagosDateKeyFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: LAGOS_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

const lagosTimeFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: LAGOS_TIME_ZONE,
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
})

const lagosShortDateFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: LAGOS_TIME_ZONE,
  month: 'short',
  day: 'numeric',
})

/**
 * Formats an ISO 8601 UTC deadline in West Africa Time (Africa/Lagos)
 * as "Due today, 4:00 PM", "Due tomorrow, 9:00 AM", or a short date.
 * @param {string | Date | null | undefined} deadline
 * @param {Date} [now]
 * @returns {string}
 */
export function formatDeadline(deadline, now = new Date()) {
  if (!deadline) {
    return ''
  }

  const targetDate = deadline instanceof Date ? deadline : new Date(deadline)
  if (Number.isNaN(targetDate.getTime())) {
    return ''
  }

  const targetKey = lagosDateKeyFormatter.format(targetDate)
  const todayKey = lagosDateKeyFormatter.format(now)

  // Add 24 hours to "now" and format in Lagos time to find tomorrow's calendar date safely.
  const tomorrowInstant = new Date(now.getTime() + 24 * 60 * 60 * 1000)
  const tomorrowKey = lagosDateKeyFormatter.format(tomorrowInstant)

  const timeText = lagosTimeFormatter.format(targetDate)

  if (targetKey === todayKey) {
    return `Due today, ${timeText}`
  }

  if (targetKey === tomorrowKey) {
    return `Due tomorrow, ${timeText}`
  }

  const shortDateText = lagosShortDateFormatter.format(targetDate)
  return `Due ${shortDateText}, ${timeText}`
}
