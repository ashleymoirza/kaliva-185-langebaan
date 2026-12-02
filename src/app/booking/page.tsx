import { Metadata } from 'next'
import Link from 'next/link'
import BookingWidget from '@/components/booking/BookingWidget'

export const metadata: Metadata = {
  title: 'Booking',
  description: 'Check availability and book your stay at Kaliva 185 in Langebaan.',
}

export default function BookingPage() {
  return (
    <main className="min-h-screen">

      {/* BUSINESS SIMPLIFIER TOP BANNER — click scrolls to BS section */}
      <a
        href="#business-simplifier"
        className="block bg-gradient-to-r from-gold-600 to-gold-500 text-white text-center py-3 px-4 text-sm sm:text-base font-medium shadow-lg cursor-pointer hover:bg-gold-400 transition-colors"
      >
        Want clarity on how to implement AI in your company? Get <strong>10% OFF</strong> Implementation Packages with code <strong className="tracking-wider">AI10</strong> <span className="text-gold-200 hover:text-white">→ Learn More</span>
      </a>

      {/* ═══════════════════════════════════════════════
         HERO SECTION — Booking widget lives here
         ═══════════════════════════════════════════════ */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        <img src="/images/kaliva185balcony.webp?v=2" alt="Kaliva 185 balcony overlooking Langebaan Lagoon with outdoor seating and views" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-primary-950/60 via-black/30 to-black/40 z-10" />
        <div className="relative container-main z-20">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl sm:text-5xl font-display font-light text-white mb-4">Book Your Stay</h1>
            <p className="text-lg text-primary-100 max-w-xl mx-auto mb-8">Select your dates below for an instant quote.</p>
          </div>
          <BookingWidget />
        </div>
      </section>

      {/* ═══════════════════════════════════════════════
         BUSINESS SIMPLIFIER — AI Implementation Promo
         ═══════════════════════════════════════════════ */}
      <section id="business-simplifier" className="section bg-primary-950 text-white">
        <div className="container-main">
          <div className="max-w-4xl mx-auto text-center">
            <span className="inline-block px-4 py-1.5 rounded-full bg-gold-500/15 text-gold-300 text-sm font-medium mb-6">
              Powered by Business Simplifier
            </span>
            <h2 className="text-3xl sm:text-4xl font-display font-light mb-4 text-white">
              Want clarity on how to implement <span className="text-gold-400">AI</span> in your company?
            </h2>
            <p className="text-primary-100 text-lg mb-10 max-w-2xl mx-auto">
              Let us help. Business Simplifier delivers AI implementation packages that turn
              automation, analytics and content into real business results.
            </p>

            <div className="inline-flex items-baseline gap-2 bg-gold-500/10 border border-gold-500/30 rounded-2xl px-6 py-3 mb-8">
              <span className="text-gold-300 font-medium">10% OFF</span>
              <span className="text-primary-200">Implementation Packages with code</span>
              <span className="font-mono font-bold text-gold-400 tracking-wider">AI10</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-left mb-10">
              {[
                { name: 'AI Chatbot Development', price: 'R7,500 – R25,000' },
                { name: 'Business Process Automation', price: 'R15,000 – R50,000' },
                { name: 'AI Analytics & Insights', price: 'R10,000 – R35,000' },
                { name: 'AI Content Engine', price: 'R5,000 – R20,000/mo' },
                { name: 'Full AI Integration', price: 'R50,000 – R150,000' },
              ].map((pkg) => (
                <div key={pkg.name} className="bg-primary-900/60 border border-primary-800 rounded-xl p-4">
                  <p className="text-white font-medium mb-1">{pkg.name}</p>
                  <p className="text-gold-400 text-sm">{pkg.price}</p>
                </div>
              ))}
            </div>

            <p className="text-sm text-primary-300 mb-8">
              * AI Strategy Consultation is <strong className="text-white">Free</strong>, so this discount does not apply.
            </p>

            <a
              href="https://www.businesssimplifier.co.za"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold text-lg px-8 py-4 inline-block"
            >
              Book a Free Consultation at businesssimplifier.co.za →
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-primary-950 text-gray-400 py-12">
        <div className="container-main">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm">&copy; {new Date().getFullYear()} Kaliva 185</p>
            <p className="text-sm">Built by <a href="https://www.businesssimplifier.co.za" className="text-gold-400 hover:text-gold-300" target="_blank" rel="noopener noreferrer">Business Simplifier</a> (AI SaaS)</p>
          </div>
        </div>
      </footer>
    </main>
  )
}