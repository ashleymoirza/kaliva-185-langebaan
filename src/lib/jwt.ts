import crypto from 'crypto'

const JWT_SECRET = new TextEncoder().encode(
  process.env.NEXTAUTH_SECRET || 'kaliva185-default-secret-change-in-production'
)

function base64url(data: string): string {
  return Buffer.from(data).toString('base64')
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function base64urlDecode(str: string): string {
  str = str.replace(/-/g, '+').replace(/_/g, '/')
  while (str.length % 4) str += '='
  return Buffer.from(str, 'base64').toString('utf-8')
}

export async function signToken(payload: Record<string, unknown>): Promise<string> {
  const header = { alg: 'HS256', typ: 'JWT' }
  const now = Math.floor(Date.now() / 1000)
  const fullPayload = {
    ...payload,
    iat: now,
    exp: now + 86400, // 24 hours
  }

  const headerB64 = base64url(JSON.stringify(header))
  const payloadB64 = base64url(JSON.stringify(fullPayload))
  const signingInput = `${headerB64}.${payloadB64}`

  const sig = crypto.createHmac('sha256', JWT_SECRET)
    .update(signingInput, 'utf-8')
    .digest('base64url')

  return `${signingInput}.${sig}`
}

export async function verifyToken(token: string): Promise<Record<string, unknown> | null> {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null

    const [headerB64, payloadB64, sigB64] = parts
    const signingInput = `${headerB64}.${payloadB64}`

    const expectedSig = crypto.createHmac('sha256', JWT_SECRET)
      .update(signingInput, 'utf-8')
      .digest('base64url')

    // Constant-time compare
    const actual = Buffer.from(sigB64, 'utf-8')
    const expected = Buffer.from(expectedSig, 'utf-8')
    if (actual.length !== expected.length) return null
    const result = crypto.timingSafeEqual(actual, expected)
    if (!result) return null

    const decoded = JSON.parse(base64urlDecode(payloadB64))
    if (decoded.exp && decoded.exp < Math.floor(Date.now() / 1000)) return null

    return decoded as Record<string, unknown>
  } catch {
    return null
  }
}