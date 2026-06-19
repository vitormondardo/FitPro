/**
 * Simple in-memory sliding-window rate limiter.
 * In a multi-instance deployment, replace with Redis-backed equivalent.
 */
const buckets = new Map()

export function rateLimit({ key, max = 10, windowMs = 60_000 }) {
  const now = Date.now()
  const entry = buckets.get(key) || { hits: [], blockedUntil: 0 }

  if (now < entry.blockedUntil) {
    return { allowed: false, retryAfter: Math.ceil((entry.blockedUntil - now) / 1000) }
  }

  entry.hits = entry.hits.filter(t => now - t < windowMs)
  entry.hits.push(now)

  if (entry.hits.length > max) {
    entry.blockedUntil = now + windowMs
    buckets.set(key, entry)
    return { allowed: false, retryAfter: Math.ceil(windowMs / 1000) }
  }

  buckets.set(key, entry)
  return { allowed: true }
}

export function clientIp(req) {
  return req.headers.get('x-forwarded-for')?.split(',')[0].trim()
      || req.headers.get('x-real-ip')
      || '0.0.0.0'
}
