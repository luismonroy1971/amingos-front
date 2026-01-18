const DEFAULT_BASE_URL = import.meta.env.DEV ? 'http://localhost:8000' : ''

export function getApiBaseUrl() {
  return (import.meta.env.VITE_API_BASE_URL || DEFAULT_BASE_URL).replace(/\/$/, '')
}

async function request(path, options = {}) {
  const url = `${getApiBaseUrl()}${path.startsWith('/') ? '' : '/'}${path}`
  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  })

  const contentType = response.headers.get('content-type') || ''
  const body = contentType.includes('application/json') ? await response.json() : await response.text()

  if (!response.ok) {
    const message = typeof body === 'object' && body && body.message ? body.message : 'Error de servidor'
    const errors = typeof body === 'object' && body && body.errors ? body.errors : null
    const extra =
      typeof body === 'string' && body
        ? `\n\n${body.replace(/\s+/g, ' ').trim().slice(0, 240)}`
        : ''
    const error = new Error(`${message} (HTTP ${response.status})\n${url}${extra}`)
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
