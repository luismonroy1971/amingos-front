const DEFAULT_BASE_URL = import.meta.env.DEV ? 'http://localhost:8000' : '/api/index.php'

export function getApiBaseUrl() {
  return (import.meta.env.VITE_API_BASE_URL || DEFAULT_BASE_URL).replace(/\/$/, '')
}

function withIndexPhpFallbackUrl(url) {
  const normalized = String(url || '')
  if (!normalized) return null
  if (normalized.includes('/index.php')) return null
  if (!normalized.startsWith('/api/')) return null

  return {
    samePrefix: normalized.replace(/^\/api\//, '/api/index.php/api/'),
    noApiPrefix: normalized.replace(/^\/api\//, '/api/index.php/'),
  }
}

async function readResponseBody(response) {
  const contentType = response.headers.get('content-type') || ''
  return contentType.includes('application/json') ? await response.json() : await response.text()
}

async function request(path, options = {}) {
  const url = `${getApiBaseUrl()}${path.startsWith('/') ? '' : '/'}${path}`
  const fetchOptions = {
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  }

  let response = await fetch(url, fetchOptions)
  let body = await readResponseBody(response)

  if (!response.ok && response.status === 404) {
    const fallbacks = withIndexPhpFallbackUrl(url)
    if (fallbacks) {
      const retry1 = await fetch(fallbacks.samePrefix, fetchOptions)
      if (retry1.ok) return await readResponseBody(retry1)

      const retry2 = await fetch(fallbacks.noApiPrefix, fetchOptions)
      if (retry2.ok) return await readResponseBody(retry2)
    }
  }

  if (!response.ok) {
    const message = typeof body === 'object' && body && body.message ? body.message : 'Error de servidor'
    const errors = typeof body === 'object' && body && body.errors ? body.errors : null
    const hint404 =
      response.status === 404
        ? '\n\nSugerencia: este 404 suele ser del servidor antes de llegar a Laravel. Verifica que existan public_html/.htaccess y public_html/api/index.php, y que mod_rewrite esté activo. Si /api/index.php abre pero /api/persona/... no, falta el rewrite.'
        : ''
    const extra =
      typeof body === 'string' && body
        ? `\n\n${body.replace(/\s+/g, ' ').trim().slice(0, 240)}`
        : ''
    const error = new Error(`${message} (HTTP ${response.status})\n${url}${hint404}${extra}`)
    error.status = response.status
    error.errors = errors
    error.url = url
    error.body = body
    throw error
  }

  return body
}

export function fetchPersonaByDni(dni) {
  return request(`/api/persona/${dni}`, { method: 'GET' })
}

export function createAmigo(payload) {
  return request('/api/amigos', { method: 'POST', body: JSON.stringify(payload) })
}

export function fetchAmigos({ mes, search, page, perPage }) {
  const params = new URLSearchParams()
  if (mes) params.set('mes', String(mes))
  if (search) params.set('search', String(search))
  if (page) params.set('page', String(page))
  if (perPage) params.set('per_page', String(perPage))
  const query = params.toString()
  return request(`/api/amigos${query ? `?${query}` : ''}`, { method: 'GET' })
}
