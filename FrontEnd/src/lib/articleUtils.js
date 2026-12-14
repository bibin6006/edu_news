/**
 * Safely extracts and validates an HTTP/HTTPS URL.
 * Handles plain URLs as well as markdown-wrapped links like "[https://...](https://...)".
 */
export function sanitizeUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return null
  const trimmed = rawUrl.trim()

  const markdownLinkMatch = trimmed.match(/^\[[^\]]*\]\((https?:\/\/[^)\s]+)\)$/i)
  const candidate = markdownLinkMatch ? markdownLinkMatch[1] : trimmed

  try {
    const parsed = new URL(candidate)
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString()
    }
    return null
  } catch {
    return null
  }
}

export function getSourceDomain(rawUrl) {
  const safeUrl = sanitizeUrl(rawUrl)
  if (!safeUrl) return 'Official Source'
  try {
    return new URL(safeUrl).hostname.replace(/^www\./, '')
  } catch {
    return 'Official Source'
  }
}

export function stripMarkdown(markdown = '') {
  if (!markdown) return ''
  return markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*[-*+>]\s+/gm, '')
    .replace(/^\s*\d+\.\s+/gm, '')
    .replace(/[*_~|]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export function estimateReadingTime(markdown = '') {
  const text = stripMarkdown(markdown)
  const wordCount = text ? text.split(/\s+/).length : 0
  const minutes = Math.max(1, Math.ceil(wordCount / 200))
  return `${minutes} min read`
}

export function formatPublishedDate(dateValue) {
  if (!dateValue) return 'Date unavailable'

  // FastAPI returns published_date as "YYYY-MM-DD"; format in UTC so it doesn't shift days.
  const dateOnlyMatch = String(dateValue).trim().match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (dateOnlyMatch) {
    const [, year, month, day] = dateOnlyMatch
    const utcDate = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)))
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(utcDate)
  }

  const date = new Date(dateValue)
  if (Number.isNaN(date.getTime())) return 'Date unavailable'

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}
