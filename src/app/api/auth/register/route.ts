import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import crypto from 'crypto'

function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password, 'utf-8').digest('hex')
}

function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, email, password, phone, resendOtp } = body

    // Handle OTP resend
    if (resendOtp && email) {
      const user = await prisma.user.findUnique({ where: { email } })
      if (!user) {
        return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 })
      }

      const otp = generateOtp()
      const otpHash = crypto.createHash('sha256').update(otp, 'utf-8').digest('hex')
      const otpExpiry = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes

      await prisma.$executeRawUnsafe(
        `UPDATE "User" SET "otpHash" = $1, "otpExpiry" = $2 WHERE email = $3`,
        otpHash, otpExpiry, email
      )

      // In production, send email via nodemailer
      console.log(`[OTP] Resent OTP for ${email}: ${otp}`)

      return NextResponse.json({ success: true, message: 'OTP resent' })
    }

    // Validate required fields
    if (!name || !email || !password) {
      return NextResponse.json({ success: false, error: 'Name, email, and password are required' }, { status: 400 })
    }

    if (password.length < 8) {
      return NextResponse.json({ success: false, error: 'Password must be at least 8 characters' }, { status: 400 })
    }

    // Check if user already exists
    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      if (existing.emailVerified) {
        return NextResponse.json({ success: false, error: 'An account with this email already exists' }, { status: 409 })
      }
      // Resend OTP for unverified account
      const otp = generateOtp()
      const otpHash = crypto.createHash('sha256').update(otp, 'utf-8').digest('hex')
      const otpExpiry = new Date(Date.now() + 10 * 60 * 1000)

      await prisma.$executeRawUnsafe(
        `UPDATE "User" SET name = $1, "passwordHash" = $2, phone = $3, "otpHash" = $4, "otpExpiry" = $5 WHERE email = $6`,
        name, hashPassword(password), phone || null, otpHash, otpExpiry, email
      )

      console.log(`[OTP] Re-registration OTP for ${email}: ${otp}`)

      return NextResponse.json({ success: true, message: 'Verification code resent' })
    }

    // Create user with OTP
    const otp = generateOtp()
    const otpHash = crypto.createHash('sha256').update(otp, 'utf-8').digest('hex')
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes
    const userId = crypto.randomUUID()

    await prisma.$executeRawUnsafe(
      `INSERT INTO "User" (id, name, email, "passwordHash", phone, "otpHash", "otpExpiry", "updatedAt") VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())`,
      userId, name, email, hashPassword(password), phone || null, otpHash, otpExpiry
    )

    // In production, send email via nodemailer
    console.log(`[OTP] Registration OTP for ${email}: ${otp}`)

    return NextResponse.json({
      success: true,
      message: 'Account created. Please verify your email with the OTP sent.',
    })
  } catch (error) {
    console.error('Registration error:', error)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}