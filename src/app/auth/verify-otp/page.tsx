'use client'
export const dynamic = 'force-dynamic'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'

export default function VerifyOtpPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const email = searchParams.get('email') || ''
  const { verifyOtp } = useAuth()

  const [otp, setOtp] = useState<string[]>(Array(6).fill(''))
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [cooldown, setCooldown] = useState(30)
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    if (inputRefs.current[0]) inputRefs.current[0].focus()
  }, [])

  // Cooldown timer
  useEffect(() => {
    if (cooldown <= 0) return
    const timer = setInterval(() => setCooldown(c => c - 1), 1000)
    return () => clearInterval(timer)
  }, [cooldown])

  function handleChange(index: number, value: string) {
    if (!/^\d*$/.test(value)) return
    const newOtp = [...otp]
    newOtp[index] = value.slice(-1)
    setOtp(newOtp)

    // Auto-advance to next field
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  function handleKeyDown(index: number, e: React.KeyboardEvent) {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
    if (e.key === 'Enter') {
      handleVerify()
    }
  }

  function handlePaste(e: React.ClipboardEvent) {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    const newOtp = [...otp]
    pasted.split('').forEach((char, i) => {
      if (i < 6) newOtp[i] = char
    })
    setOtp(newOtp)
    const nextIndex = Math.min(pasted.length, 5)
    inputRefs.current[nextIndex]?.focus()
  }

  async function handleVerify() {
    const code = otp.join('')
    if (code.length !== 6) {
      setError('Please enter the full 6-digit code.')
      return
    }
    if (!email) {
      setError('No email found. Please register again.')
      return
    }

    setError('')
    setLoading(true)
    const result = await verifyOtp(email, code)
    setLoading(false)

    if (result.success) {
      router.push('/dashboard')
    } else {
      setError(result.error || 'Invalid code. Please try again.')
    }
  }

  async function handleResend() {
    if (cooldown > 0) return
    setCooldown(30)
    try {
      await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, resendOtp: true }),
      })
    } catch {
      // Silently fail — user can retry
    }
  }

  return (
    <main className="min-h-screen bg-neutral-50 flex items-center justify-center py-16 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 text-primary-500 font-semibold text-xl mb-6">
            <span className="w-10 h-10 rounded-xl bg-secondary-500 flex items-center justify-center text-white font-bold">K</span>
            Kaliva 185
          </Link>
          <h1 className="text-h2 text-gray-950 mb-2">Verify Your Email</h1>
          <p className="text-gray-500">
            We sent a 6-digit code to{' '}
            <span className="font-medium text-gray-700">{email || 'your email'}</span>
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-card border border-gray-100 p-8">
          {error && (
            <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg mb-4 border border-red-100">
              {error}
            </div>
          )}

          <div className="flex justify-center gap-2 mb-8">
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={el => { inputRefs.current[index] = el }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={e => handleChange(index, e.target.value)}
                onKeyDown={e => handleKeyDown(index, e)}
                onPaste={index === 0 ? handlePaste : undefined}
                className="otp-input"
                aria-label={`Digit ${index + 1}`}
              />
            ))}
          </div>

          <button
            onClick={handleVerify}
            disabled={loading || otp.join('').length !== 6}
            className="btn-primary w-full text-center py-3 text-base"
          >
            {loading ? 'Verifying...' : 'Verify & Complete'}
          </button>

          <div className="text-center mt-6">
            <p className="text-sm text-gray-500">
              Didn&apos;t receive the code?{' '}
              <button
                onClick={handleResend}
                disabled={cooldown > 0}
                className={`font-medium transition-colors ${
                  cooldown > 0
                    ? 'text-gray-400 cursor-not-allowed'
                    : 'text-secondary-500 hover:text-secondary-600'
                } bg-transparent border-0 p-0 underline`}
              >
                Resend{cooldown > 0 ? ` (${cooldown}s)` : ''}
              </button>
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}