'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { calculateNightlyRateForRange } from '@/lib/pricing'

function formatDate(d: Date): string {
  return d.toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' })
}

function formatPrice(rate: number): string {
  return `R${rate.toLocaleString('en-ZA')}`
}

// ──────────────────────────────────────────────
//  Availability Calendar — fetches real data
// ──────────────────────────────────────────────
interface CalDay {
  day: number
  booked: boolean
  dateStr: string
  rate: number
}

async function fetchAvailability(from: string, to: string): Promise<Record<string, boolean>> {
  try {
    const res = await fetch(`/api/availability?checkIn=${from}&checkOut=${to}`, { signal: AbortSignal.timeout(5000) })
    if (!res.ok) return {}
    const data = await res.json() as { success?: boolean; pricing?: { nights: Array<{ date: string; available: boolean }> } }
    if (!data.success || !data.pricing?.nights) return {}
    const map: Record<string, boolean> = {}
    data.pricing.nights.forEach(n => { map[n.date] = n.available })
    return map
  } catch {
    return {}
  }
}

function renderMonth(year: number, month: number, bookedMap: Record<string, boolean>, today: Date, onSelect: (d: string) => void) {
  const d = new Date(year, month, 1)
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const firstDay = d.getDay()
  const monthName = d.toLocaleDateString('en-ZA', { month: 'long', year: 'numeric' })

  const cells: Array<CalDay> = []
  for (let p = 0; p < firstDay; p++) cells.push({ day: 0, booked: false, dateStr: '', rate: 0 })
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${(month + 1).toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`
    const dt = new Date(year, month, day)
    const rate = calculateNightlyRateForRange(dt, new Date(year, month, day + 1))[0]?.rate ?? 3000
    cells.push({ day, booked: bookedMap[dateStr] === false, dateStr, rate })
  }

  return (
    <div key={monthName} className="text-sm">
      <p className="font-semibold text-gray-800 mb-1.5 text-[13px]">{monthName}</p>
      <div className="grid grid-cols-7 gap-0 text-center">
        {['Su','Mo','Tu','We','Th','Fr','Sa'].map(d => <span key={d} className="text-[10px] text-gray-400 font-medium">{d}</span>)}
        {cells.map(cell => (
          cell.day === 0
            ? <span key={`e-${cells.indexOf(cell)}`} />
            : <span
                key={`d-${cell.day}`}
                onClick={() => !cell.booked && onSelect(cell.dateStr)}
                className={`w-7 h-7 flex items-center justify-center rounded-full text-[11px] cursor-pointer transition-colors ${
                  cell.booked
                    ? 'bg-red-100 text-red-500 cursor-not-allowed'
                    : 'bg-primary-50 text-gray-700 hover:bg-primary-100 hover:text-primary-600'
                }`}
                aria-label={`${cell.day}${cell.booked ? ' — Booked' : ''}`}
              >{cell.day}</span>
        ))}
      </div>
    </div>
  )
}

export default function BookingWidget() {
  const today = new Date()
  const minDate = today.toISOString().split('T')[0]

  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [guests, setGuests] = useState(2)
  const [guestName, setGuestName] = useState('')
  const [guestEmail, setGuestEmail] = useState('')
  const [bookedMap, setBookedMap] = useState<Record<string, boolean>>({})
  const [calLoading, setCalLoading] = useState(true)

  // Fetch availability on mount (fires once from useMemo initial render)
  useMemo(() => {
    if (typeof window !== 'undefined' && calLoading) {
      const from = today.toISOString().split('T')[0]
      const future = new Date(today.getFullYear(), today.getMonth() + 3, 1)
      fetchAvailability(from, future.toISOString().split('T')[0])
        .then(map => { setBookedMap(map); setCalLoading(false) })
        .catch(() => setCalLoading(false))
    }
    return null
  }, [calLoading])

  // Click on a calendar date
  function onDateSelect(dateStr: string) {
    if (!checkIn || (checkIn && checkOut)) {
      // Start a new selection
      setCheckIn(dateStr)
      setCheckOut('')
    } else {
      // Complete the selection
      if (dateStr <= checkIn) {
        // User clicked before check-in → reset
        setCheckIn(dateStr)
        setCheckOut('')
      } else {
        setCheckOut(dateStr)
      }
    }
  }

  const breakdown = useMemo(() => {
    if (!checkIn || !checkOut) return null
    const ci = new Date(checkIn + 'T12:00:00')
    const co = new Date(checkOut + 'T12:00:00')
    if (ci >= co) return null
    return calculateNightlyRateForRange(ci, co)
  }, [checkIn, checkOut])

  const total = useMemo(() => {
    if (!breakdown || breakdown.length === 0) return null
    return breakdown.reduce((sum, d) => sum + d.rate, 0)
  }, [breakdown])

  const nights = breakdown?.length ?? 0

  // Detect booked nights within the selected range (availability guard)
  const conflictDates = useMemo(() => {
    if (!checkIn || !checkOut) return [] as string[]
    const out: string[] = []
    const cur = new Date(checkIn + 'T12:00:00')
    const end = new Date(checkOut + 'T12:00:00')
    while (cur < end) {
      const ds = cur.toISOString().split('T')[0]
      if (bookedMap[ds] === false) out.push(ds)
      cur.setDate(cur.getDate() + 1)
    }
    return out
  }, [checkIn, checkOut, bookedMap])
  const hasConflict = conflictDates.length > 0

  return (
    <div className="max-w-2xl mx-auto">
      {/* Seasonal Offer Banner */}
      <div className="bg-gradient-to-r from-gold-500 to-gold-600 text-white rounded-xl p-4 mb-8 text-center shadow-lg">
        <p className="text-lg font-semibold mb-1">☀️ Summer Peak Season — Book Now</p>
        <p className="text-sm text-gold-200">Limited availability December through March. Reserve early to secure your dates.</p>
      </div>

      {/* Date & Guest Form */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-lg shadow-primary-500/5 p-6 sm:p-8 mb-8">
        <h3 className="text-xl font-display text-gray-950 mb-6">Check Availability & Get a Quote</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <div>
            <label htmlFor="check-in" className="label">Check-in</label>
            <input
              id="check-in"
              type="date"
              value={checkIn}
              min={minDate}
              onChange={e => { setCheckIn(e.target.value); if (checkOut && e.target.value >= checkOut) setCheckOut('') }}
              className="input"
            />
          </div>
          <div>
            <label htmlFor="check-out" className="label">Check-out</label>
            <input
              id="check-out"
              type="date"
              value={checkOut}
              min={checkIn || minDate}
              onChange={e => setCheckOut(e.target.value)}
              className="input"
            />
          </div>
        </div>

        <div className="mb-6">
          <label htmlFor="guests" className="label">Guests</label>
          <select
            id="guests"
            value={guests}
            onChange={e => setGuests(Number(e.target.value))}
            className="input"
          >
            {[1, 2, 3, 4, 5, 6].map(n => (
              <option key={n} value={n}>{n} {n === 1 ? 'Guest' : 'Guests'}</option>
            ))}
          </select>
        </div>

        {/* Guest Details — required fields for booking */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
          <div>
            <label htmlFor="guest-name" className="label">Full Name <span className="text-red-400">*</span></label>
            <input id="guest-name" type="text" value={guestName}
              onChange={e => setGuestName(e.target.value)}
              placeholder="e.g. John Doe" className="input" required />
          </div>
          <div>
            <label htmlFor="guest-email" className="label">Email Address <span className="text-red-400">*</span></label>
            <input id="guest-email" type="email" value={guestEmail}
              onChange={e => setGuestEmail(e.target.value)}
              placeholder="you@example.com" className="input" required />
          </div>
        </div>

        {/* Live Rate Breakdown */}
        {breakdown && total !== null && (
          <div className="bg-primary-50 rounded-lg p-5 mb-6">
            <h4 className="text-sm font-semibold text-gray-700 mb-3">Rate Breakdown ({nights} night{nights > 1 ? 's' : ''})</h4>
            <div className="space-y-2 text-sm">
              {Array.from(new Set(breakdown.map(d => d.season))).sort().map(season => {
                const seasonBreakdown = breakdown.filter(d => d.season === season)
                const seasonTotal = seasonBreakdown.reduce((s, d) => s + d.rate, 0)
                const count = seasonBreakdown.length
                return (
                  <div key={season} className="flex justify-between">
                    <span className="text-gray-600">
                      {season === 'peak' ? 'Peak Season' : 'Off-Peak Season'}
                      {' '}× {count} night{count > 1 ? 's' : ''}
                      {' '}
                      <span className="text-gray-400">@ {formatPrice(seasonBreakdown[0].rate)}/night</span>
                    </span>
                    <span className="font-medium text-gray-900">{formatPrice(seasonTotal)}</span>
                  </div>
                )
              })}
              <div className="border-t border-gray-200 pt-2 flex justify-between text-base font-display font-semibold">
                <span>Estimated Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-2">Final quote confirmed by host.</p>
          </div>
        )}

        {/* Availability warning — blocks quoting booked dates */}
        {hasConflict && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-sm font-semibold text-red-700 mb-1">
              ⚠ These dates are not fully available
            </p>
            <p className="text-xs text-red-600">
              {conflictDates.length} of {nights} night{nights > 1 ? 's' : ''} in your selection
              {' '}already booked. Please adjust your dates to continue.
            </p>
          </div>
        )}

        {/* Get a Quote CTA — redirects to formal quote page */}
        {checkIn && checkOut && total && !hasConflict ? (
          <Link
            href={`/quote?checkIn=${formatDate(new Date(checkIn + 'T12:00:00'))}&checkOut=${formatDate(new Date(checkOut + 'T12:00:00'))}&guests=${guests}&nights=${nights}&total=${total}`}
            className="btn-gold w-full text-center text-lg py-4 block"
          >
            Get a Quote
          </Link>
        ) : hasConflict ? (
          <button disabled className="w-full text-center text-lg py-4 block rounded-lg bg-gray-200 text-gray-500 cursor-not-allowed font-semibold">
            Dates Unavailable — Please Adjust
          </button>
        ) : (
          <button disabled className="btn-gold w-full text-center text-lg py-4 block opacity-50 cursor-not-allowed">
            Select Dates First
          </button>
        )}
        <p className="text-xs text-gray-400 text-center mt-3">
          No obligation. Receive a confirmed quote via email within 24 hours.
        </p>
      </div>

      {/* Trust Badges */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {[
          { icon: '✓', label: 'Instant Confirmation', desc: 'Quote within 24 hours' },
          { icon: '↺', label: 'Free Cancellation', desc: 'Free Cancellation within 24 Hours of Booking' },
          { icon: '★', label: 'Best Rate Guaranteed', desc: 'Direct booking — no third-party markup' },
        ].map(badge => (
          <div key={badge.label} className="flex items-center gap-3 p-4 bg-white rounded-lg border border-gray-100">
            <span className="text-gold-500 text-2xl flex-shrink-0">{badge.icon}</span>
            <div>
              <p className="text-sm font-semibold text-gray-900">{badge.label}</p>
              <p className="text-xs text-gray-500">{badge.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Dynamic Availability Calendar — fetches real data from API */}
      <div className="bg-white rounded-xl border border-gray-100 p-6 mb-8">
        <h4 className="text-lg font-display text-gray-950 mb-4">Availability at a Glance</h4>
        {calLoading ? (
          <p className="text-gray-400 text-sm animate-pulse">Loading availability...</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
            {[0, 1, 2].map(offset => {
              const y = today.getFullYear()
              const m = today.getMonth() + offset
              const year = y + (m > 11 ? 1 : 0)
              const month = m % 12
              return renderMonth(year, month, bookedMap, today, onDateSelect)
            })}
          </div>
        )}
        <div className="flex gap-2 mt-3 text-[10px]">
          <span className="inline-block w-2.5 h-2.5 rounded-full bg-red-100" /> Booked
          <span className="inline-block w-2.5 h-2.5 rounded-full bg-primary-50" /> Available
          {checkIn && <span className="text-gray-500">| Selected: {formatDate(new Date(checkIn + 'T12:00:00'))}{checkOut ? ` — ${formatDate(new Date(checkOut + 'T12:00:00'))}` : ' (select check-out)'}</span>}
        </div>
      </div>

      {/* Pricing Inclusions */}
      <div className="bg-primary-50 rounded-xl p-5 mb-8">
        <h4 className="text-sm font-semibold text-gray-700 mb-2">What's Included</h4>
        <ul className="text-xs text-gray-600 space-y-1 list-disc list-inside">
          <li>Linen and bath towels provided</li>
          <li>High-speed WiFi and smart TV</li>
          <li>Fully equipped kitchen (oven, hob, microwave, fridge)</li>
          <li>Private balcony with braai facilities</li>
          <li>Secure undercover parking</li>
          <li>No additional cleaning fee — full prepayment covers your entire stay</li>
        </ul>
      </div>

      {/* Testimonials */}
      <div className="space-y-4">
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <div className="flex gap-1 text-gold-400 mb-2">
            {'★'.repeat(5).split('').map((s, i) => <span key={i}>{s}</span>)}
          </div>
          <p className="text-gray-600 text-sm italic mb-3">
            «We stayed during peak season and the view was breathtaking. The apartment was
            beautifully equipped, and Ashley made check-in a breeze. Would definitely return!»
          </p>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-semibold text-sm">
              SM
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">Sarah M.</p>
              <p className="text-xs text-gray-400">December 2025</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <div className="flex gap-1 text-gold-400 mb-2">
            {'★'.repeat(5).split('').map((s, i) => <span key={i}>{s}</span>)}
          </div>
          <p className="text-gray-600 text-sm italic mb-3">
            «Perfect for an off-peak weekend away. Quiet, clean, and incredible value for money.
            The lagoon view from the balcony is everything. Highly recommended!»
          </p>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-semibold text-sm">
              DJ
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">David J.</p>
              <p className="text-xs text-gray-400">June 2025</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}