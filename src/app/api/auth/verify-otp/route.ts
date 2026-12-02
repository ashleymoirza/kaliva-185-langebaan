import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import crypto from 'crypto'
import { signToken } from '@/lib/jwt'

export async function POST(request: NextRequest) {
  try {
    const { email, otp } = await request.json()

    if (!email || !otp) {
      return NextResponse.json({ success: false, error: 'Email and OTP are required' }, { status: 400 })
    }

    if (otp.length !== 6 || !/^\d{6}$/.test(otp)) {
      return NextResponse.json({ success: false, error: 'Invalid OTP format' }, { status: 400 })
    }

    // Find user with all fields via raw SQL
    const users = await prisma.$queryRawUnsafe<Array<{
      id: string; email: string; name: string | null;
      role: string; passwordHash: string | null;
      emailVerified: Date | null;
      otpHash: string | null; otpExpiry: Date | null;
    }>>(
      `SELECT id, email, name, role, "passwordHash", "emailVerified", "otpHash", "otpExpiry" FROM "User" WHERE email = $1 LIMIT 1`,
      email
    )
    const user = users[0]
    if (!user) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 })
    }

    if (user.emailVerified) {
      return NextResponse.json({ success: false, error: 'Email already verified. Please sign in.' }, { status: 400 })
    }

    // Check OTP
    if (!user.otpHash || !user.otpExpiry) {
      return NextResponse.json({ success: false, error: 'No OTP found. Please request a new one.' }, { status: 400 })
    }

    if (new Date() > user.otpExpiry) {
      return NextResponse.json({ success: false, error: 'OTP has expired. Please request a new one.' }, { status: 400 })
    }

    const otpHash = crypto.createHash('sha256').update(otp, 'utf-8').digest('hex')
    if (user.otpHash !== otpHash) {
      return NextResponse.json({ success: false, error: 'Invalid OTP code.' }, { status: 400 })
    }

    // Mark email as verified and clear OTP
    await prisma.$executeRawUnsafe(
      `UPDATE "User" SET "emailVerified" = $1, "otpHash" = NULL, "otpExpiry" = NULL WHERE email = $2`,
      new Date(), email
    )

    // Generate JWT
    const token = await signToken({
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    })

    return NextResponse.json({
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    })
  } catch (error) {
    console.error('OTP verification error:', error)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}