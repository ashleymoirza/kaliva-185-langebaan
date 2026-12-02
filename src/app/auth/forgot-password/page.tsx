'use client'
export const dynamic = 'force-dynamic'

import { useState } from 'react'
import Link from 'next/link'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!email) {
      setError('Please enter your email address.')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const data = await res.json()
      if (data.success) {
        setSent(true)
      } else {
        setError(data.error || 'Failed to send reset link.')
      }
    } catch {
      setError('Network error. Please try again.')
    }
    setLoading(false)
  }

  if (sent) {
    return (
      <main className="min-h-screen bg-neutral-50 flex items-center justify-center py-16 px-4">
        <div className="w-full max-w-md text-center">
          <div className="bg-white rounded-xl shadow-card border border-gray-100 p-8">
            <div className="text-5xl mb-4">📧</div>
            <h1 className="text-h2 text-gray-950 mb-2">Check Your Email</h1>
            <p className="text-gray-500 mb-6">
              If an account exists with <strong className="text-gray-700">{email}</strong>,
              we&apos;ve sent a password reset link.
            </p>
            <Link href="/auth/login" className="btn-primary inline-block px-8 py-3">
              Back to Sign In
            </Link>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-neutral-50 flex items-center justify-center py-16 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 text-primary-500 font-semibold text-xl mb-6">
            <span className="w-10 h-10 rounded-xl bg-secondary-500 flex items-center justify-center text-white font-bold">K</span>
            Kaliva 185
          </Link>
          <h1 className="text-h2 text-gray-950 mb-2">Forgot Password</h1>
          <p className="text-gray-500">Enter your email and we&apos;ll send you a reset link.</p>
        </div>

        <div className="bg-white rounded-xl shadow-card border border-gray-100 p-8">
          {error && (
            <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg mb-4 border border-red-100">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="email" className="label">Email Address</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input"
                autoComplete="email"
                required
              />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full text-center py-3 text-base">
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>

          <p className="text-sm text-gray-500 text-center mt-6">
            Remember your password?{' '}
            <Link href="/auth/login" className="text-secondary-500 hover:text-secondary-600 font-medium transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </main>
  )
}