import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { SignJWT } from 'jose'

const bcrypt = require('bcryptjs') as { compare: (s: string, h: string) => Promise<boolean> }

const JWT_SECRET = new TextEncoder().encode(
  process.env.NEXTAUTH_SECRET || 'kaliva185-default-secret-change-in-production'
)

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()
    if (!email || !password) {
      return NextResponse.json({ success: false, error: 'Email and password required' }, { status: 400 })
    }
    if (email !== 'ashleysmoir07@gmail.com') {
      return NextResponse.json({ success: false, error: 'Invalid credentials' }, { status: 401 })
    }
    const user = await prisma.user.findUnique({ where: { email } })
    if (!user || !user.passwordHash || user.role !== 'ADMIN') {
      return NextResponse.json({ success: false, error: 'Invalid credentials' }, { status: 401 })
    }
    const valid = await bcrypt.compare(password, user.passwordHash)
    if (!valid) {
      return NextResponse.json({ success: false, error: 'Invalid credentials' }, { status: 401 })
    }
    const token = await new SignJWT({ sub: user.id, email: user.email, role: user.role })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('24h')
      .sign(JWT_SECRET)
    return NextResponse.json({ success: true, token, user: { id: user.id, email: user.email, name: user.name, role: user.role } })
  } catch (error) {
    console.error('Admin login error:', error)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
