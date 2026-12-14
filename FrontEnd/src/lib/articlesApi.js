import { sanitizeUrl } from './articleUtils'

const DEFAULT_BACKEND_URL = 'http://127.0.0.1:8000'

function normalizeArticle(item) {
  return {
    id: item.id,
    formatted_title: item.formatted_title || 'Untitled Education Brief',
    formatted_content: item.formatted_content || '',
    source_url: sanitizeUrl(item.source_url),
    published_date: item.published_date || null,
    original_published_at: item.original_published_at || null,
  }
}

async function fetchJson(url, signal) {
  const response = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal,
  })

  if (response.status === 404) {
    return null
  }

  if (!response.ok) {
    throw new Error(`API responded with HTTP ${response.status} (${response.statusText})`)
  }

  const contentType = response.headers.get('content-type') || ''
  if (!contentType.includes('application/json')) {
    throw new Error('Unexpected non-JSON response from API endpoint')
  }

  return response.json()
}

async function fetchFromBackend(path, signal) {
  const configuredBase = process.env.NEXT_PUBLIC_API_BASE_URL?.trim().replace(/\/+$/, '')

  if (configuredBase) {
    return fetchJson(`${configuredBase}${path}`, signal)
  }

  try {
    return await fetchJson(path, signal)
  } catch (proxyError) {
    if (proxyError.name === 'AbortError') throw proxyError
    return fetchJson(`${DEFAULT_BACKEND_URL}${path}`, signal)
  }
}

export async function fetchArticles(signal) {
  const data = await fetchFromBackend('/api/articles', signal)
  if (!Array.isArray(data)) {
    throw new Error('Expected an array of articles from /api/articles')
  }
  return data.map(normalizeArticle)
}

export async function fetchArticleById(id, signal) {
  const data = await fetchFromBackend(`/api/articles/${encodeURIComponent(id)}`, signal)
  if (!data) return null
  return normalizeArticle(data)
}
