'use client'

import { useState } from 'react'

export default function LoginForm() {
  const [email, setEmail] = useState('')
  const [step, setStep] = useState<'email' | 'otp'>('email')
  const [otp, setOtp] = useState('')
  const [message, setMessage] = useState('')
  const [name, setName] = useState('')

  function sendOtp() {
    if (!email || !email.includes('@')) {
      setMessage('Please enter a valid email address.')
      return
    }
    setMessage('OTP sent to ' + email)
    setStep('otp')
  }

  function verifyOtp() {
    if (otp.length < 4) {
      setMessage('Please enter the full OTP code.')
      return
    }
    setMessage('Verifying...')
    const params = new URLSearchParams(window.location.search)
    const redirect = params.get('redirect') || '/dashboard'
    window.location.href = redirect
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
      {message && (
        <div className="bg-primary-50 text-primary-700 text-sm p-3 rounded-lg mb-4">{message}</div>
      )}

      {step === 'email' ? (
        <>
          <div className="mb-4">
            <label htmlFor="login-name" className="label">Your Name</label>
            <input id="login-name" type="text" value={name} onChange={e => setName(e.target.value)}
              placeholder="e.g. John Doe" className="input" />
          </div>
          <div className="mb-4">
            <label htmlFor="login-email" className="label">Email Address</label>
            <input id="login-email" type="email" value={email} onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com" className="input" />
          </div>
          <button onClick={sendOtp} className="btn-gold w-full text-center text-lg py-4 block mt-2">
            Send OTP
          </button>
          <p className="text-xs text-gray-400 text-center mt-4">
            No password needed. We'll email you a one-time code.
          </p>
        </>
      ) : (
        <>
          <p className="text-sm text-gray-600 mb-4">We sent a code to <strong>{email}</strong></p>
          <div className="mb-4">
            <label htmlFor="login-otp" className="label">One-Time Passcode</label>
            <input id="login-otp" type="text" inputMode="numeric" value={otp}
              onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="000000" className="input text-center text-2xl tracking-widest" maxLength={6} />
          </div>
          <button onClick={verifyOtp} className="btn-gold w-full text-center text-lg py-4 block mt-2">
            Verify & Continue
          </button>
          <p className="text-xs text-gray-400 text-center mt-4">
            Didn't receive it? <button onClick={sendOtp} className="text-gold-500 underline bg-transparent border-0 p-0">Resend code</button>
          </p>
        </>
      )}
    </div>
  )
}