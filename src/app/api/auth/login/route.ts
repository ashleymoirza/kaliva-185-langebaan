import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import crypto from 'crypto'

const JWT_SECRET = new TextEncoder().encode(
  process.env.NEXTAUTH_SECRET || 'kaliva185-default-secret-change-in-production'
)

function base64url(str: string): string {
  return Buffer.from(str, 'utf-8').toString('base64')
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password, 'utf-8').digest('hex')
}

async function signToken(payload: Record<string, unknown>): Promise<string> {
  const header = { alg: 'HS256', typ: 'JWT' }
  const now = Math.floor(Date.now() / 1000)
  const fullPayload = { ...payload, iat: now, exp: now + 3600 }

  const headerB64 = base64url(JSON.stringify(header))
  const payloadB64 = base64url(JSON.stringify(fullPayload))
  const signingInput = `${headerB64}.${payloadB64}`

  const sig = crypto.createHmac('sha256', JWT_SECRET)
    .update(signingInput, 'utf-8')
    .digest('base64url')

  return `${signingInput}.${sig}`
}

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json() as { email?: string; password?: string }

    if (!email || !password) {
      return NextResponse.json({ success: false, error: 'Email and password required' }, { status: 400 })
    }

    // Find user by email
    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) {
      return NextResponse.json({ success: false, error: 'Invalid credentials' }, { status: 401 })
    }

    // Verify password (stored as SHA-256 hex, or compare with bcrypt)
    if (!user.passwordHash) {
      return NextResponse.json({ success: false, error: 'Account has no password set. Use OTP login.' }, { status: 400 })
    }

    if (user.passwordHash !== hashPassword(password)) {
      return NextResponse.json({ success: false, error: 'Invalid credentials' }, { status: 401 })
    }

    // Generate JWT
    const token = await signToken({
      sub: user.id,
      email: user.email,
      role: user.role,
    })

    return NextResponse.json({
      success: true,
      token,
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
    })
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}