import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import crypto from 'crypto'

function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password, 'utf-8').digest('hex')
}

export async function POST(request: NextRequest) {
  try {
    const { token, password } = await request.json()

    if (!token || !password) {
      return NextResponse.json({ success: false, error: 'Token and password are required' }, { status: 400 })
    }

    if (password.length < 8) {
      return NextResponse.json({ success: false, error: 'Password must be at least 8 characters' }, { status: 400 })
    }

    // Find user by reset token using raw SQL
    const users = await prisma.$queryRawUnsafe<Array<{ id: string; email: string; "resetTokenExpiry": Date | null }>>(
      `SELECT id, email, "resetTokenExpiry" FROM "User" WHERE "resetToken" = $1 LIMIT 1`,
      token
    )

    const user = users[0]
    if (!user) {
      return NextResponse.json({ success: false, error: 'Invalid or expired reset link' }, { status: 400 })
    }

    if (!user.resetTokenExpiry || new Date() > user.resetTokenExpiry) {
      return NextResponse.json({ success: false, error: 'Reset link has expired. Please request a new one.' }, { status: 400 })
    }

    // Update password and clear reset token using raw SQL
    await prisma.$executeRawUnsafe(
      `UPDATE "User" SET "passwordHash" = $1, "resetToken" = NULL, "resetTokenExpiry" = NULL WHERE id = $2`,
      hashPassword(password),
      user.id
    )

    return NextResponse.json({ success: true, message: 'Password has been reset successfully.' })
  } catch (error) {
    console.error('Reset password error:', error)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}