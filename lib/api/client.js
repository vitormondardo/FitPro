/** Fetch helper that auto-refreshes the access token on 401 once */
async function request(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    credentials: 'same-origin',
  })

  if (res.status === 401 && !options._retried) {
    const refresh = await fetch('/api/auth/refresh', { method: 'POST', credentials: 'same-origin' })
    if (refresh.ok) {
      return request(url, { ...options, _retried: true })
    }
    if (typeof window !== 'undefined') window.location.href = '/login'
  }

  let payload = null
  try { payload = await res.json() } catch { /* no body */ }

  if (!res.ok) {
    const msg = payload?.error?.message || `Erro ${res.status}`
    const err = new Error(msg)
    err.status  = res.status
    err.details = payload?.error?.details
    throw err
  }
  return payload?.data
}

export const api = {
  get:  (url)       => request(url, { method: 'GET' }),
  post: (url, body) => request(url, { method: 'POST',   body: JSON.stringify(body) }),
  put:  (url, body) => request(url, { method: 'PUT',    body: JSON.stringify(body) }),
  del:  (url)       => request(url, { method: 'DELETE' }),
}
