import { HttpError } from './errors.js'

export function getHeader(req, name) {
  const value = req.headers[name]
  return Array.isArray(value) ? value[0] : value
}

export function parseBearer(value) {
  if (typeof value !== 'string') return null
  const match = /^Bearer\s+(\S+)$/i.exec(value.trim())
  return match ? match[1] : null
}

export function getClientIp(req, trustProxy) {
  if (trustProxy) {
    const forwarded = getHeader(req, 'x-forwarded-for')
    if (typeof forwarded === 'string') {
      const hops = forwarded
        .split(',')
        .map((hop) => hop.trim())
        .filter(Boolean)
      const nearest = hops[hops.length - 1]
      if (nearest) return nearest
    }
    const realIp = getHeader(req, 'x-real-ip')
    if (typeof realIp === 'string' && realIp.trim()) return realIp.trim()
  }
  return req.socket.remoteAddress || 'unknown'
}

export function setCorsHeaders(req, res, allowedOriginSet) {
  const origin = getHeader(req, 'origin')
  if (!origin) return { origin: null, allowed: true }
  if (!allowedOriginSet.has(origin)) return { origin, allowed: false }

  res.setHeader('Access-Control-Allow-Origin', origin)
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'authorization,apikey,content-type,x-api-key')
  res.setHeader('Access-Control-Max-Age', '3600')
  res.setHeader('Access-Control-Expose-Headers', 'content-type')
  res.setHeader('Vary', 'Origin')
  return { origin, allowed: true }
}

export function sendJson(res, status, body, headers = {}) {
  if (res.headersSent) return
  const payload = JSON.stringify(body)
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(payload),
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...headers,
  })
  res.end(payload)
}

export function sendNoContent(res, status = 204, headers = {}) {
  if (res.headersSent) return
  res.writeHead(status, {
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...headers,
  })
  res.end()
}

export function methodNotAllowed(res, allow) {
  sendJson(res, 405, { error: 'method_not_allowed', message: 'method not allowed' }, { Allow: allow })
}

export function readJson(req, maxBytes) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    let tooLarge = false
    let settled = false

    function fail(error) {
      if (settled) return
      settled = true
      reject(error)
    }

    function finish(value) {
      if (settled) return
      settled = true
      resolve(value)
    }

    req.on('data', (chunk) => {
      size += chunk.length
      if (size > maxBytes) {
        tooLarge = true
        return
      }
      chunks.push(chunk)
    })

    req.on('end', () => {
      if (tooLarge) {
        fail(new HttpError(413, 'payload_too_large', 'payload too large'))
        return
      }
      if (size === 0) {
        finish({})
        return
      }
      try {
        const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'))
        if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
          fail(new HttpError(400, 'invalid_payload', 'invalid payload'))
          return
        }
        finish(parsed)
      } catch {
        fail(new HttpError(400, 'invalid_payload', 'invalid payload'))
      }
    })

    // A client can disconnect before finishing the body. Without these
    // handlers the promise never settles and the request is only cleaned up
    // when the server request timeout fires.
    req.on('aborted', () => fail(new HttpError(400, 'invalid_request', 'request aborted')))
    req.on('close', () => {
      if (!req.complete) fail(new HttpError(400, 'invalid_request', 'request aborted'))
    })
    req.on('error', () => fail(new HttpError(400, 'invalid_request', 'invalid request')))
  })
}

export function drainServer(server, { timeoutMs = 8000 } = {}) {
  return new Promise((resolve) => {
    let settled = false
    let timer = null

    function finish() {
      if (settled) return
      settled = true
      if (timer !== null) clearTimeout(timer)
      resolve()
    }

    timer = setTimeout(() => {
      server.closeAllConnections?.()
      finish()
    }, timeoutMs)
    timer.unref?.()

    server.close(finish)
    server.closeIdleConnections?.()
  })
}
