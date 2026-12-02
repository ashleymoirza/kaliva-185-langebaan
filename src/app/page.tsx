import Link from 'next/link'
import { Metadata } from 'next'
import { calculateNightlyRate } from '@/lib/pricing'

export const metadata: Metadata = {
  title: 'Kaliva 185 | Luxury Self-Catering in Langebaan',
  description: 'Premium lagoon-view accommodation in Langebaan. Book now for the best rates.',
}

function imgUrl(src: string): string {
  return src + '?v=4'
}

export default function HomePage() {
  return (
    <main className="min-h-screen">

      {/* ═══════════════════════════════════════════════
         BUSINESS SIMPLIFIER TOP BANNER — click scrolls
         ═══════════════════════════════════════════════ */}
      <a
        href="#business-simplifier"
        className="block bg-gradient-to-r from-gold-600 to-gold-500 text-white text-center py-3 px-4 text-sm sm:text-base font-medium shadow-lg cursor-pointer hover:bg-gold-400 transition-colors"
      >
        Want clarity on how to implement AI in your company? Get <strong>10% OFF</strong> Implementation Packages with code <strong className="tracking-wider">AI10</strong> <span className="text-gold-200 hover:text-white">→ Learn More</span>
      </a>

      {/* ═══════════════════════════════════════════════
         HERO SECTION — hero.webp background
         ═══════════════════════════════════════════════ */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-transparent z-10" />
        <img
          src={imgUrl('/images/hero.webp')}
          alt="Kaliva 185 — luxury self-catering accommodation overlooking Langebaan Lagoon with modern architecture and outdoor terrace"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary-950/60 via-primary-900/20 to-transparent z-10" />

        <div className="relative container-main z-20">
          <div className="max-w-4xl mx-auto text-center">
            <div className="animate-fade-in delay-100">
              <span className="inline-block px-4 py-1.5 rounded-full bg-primary-100 text-primary-700 text-sm font-medium mb-6 backdrop-blur-sm">
                Langebaan, Western Cape
              </span>
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-display font-light text-white leading-tight mb-6 animate-slide-up delay-200">
              Kaliva <span className="font-medium text-gold-400">185</span>
            </h1>

            <p className="text-lg sm:text-xl text-primary-100 max-w-2xl mx-auto mb-10 animate-slide-up delay-300">
              Premium self-catering accommodation where luxury meets the lagoon.
              Experience unforgettable stays with modern amenities and breathtaking views.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up delay-400">
              <Link
                href="/booking"
                className="btn-gold text-lg px-8 py-4"
              >
                Check Availability
              </Link>
              <Link
                href="#virtual-tour"
                className="btn-outline text-white text-lg px-8 py-4 border-white"
              >
                Virtual Tour
              </Link>
            </div>
          </div>
        </div>

        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce z-20" aria-hidden="true">
          <svg className="w-8 h-8 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-label="Scroll down">
            <path d="M12 4 L12 20" />
            <polyline points="8,8 16,8 12,12 8,16 16,16" />
          </svg>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════
         GALLERY SECTION — Bedroom images
         ═══════════════════════════════════════════════ */}
      <section className="section bg-white">
        <div className="container-main">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-3xl sm:text-4xl font-display font-light text-gray-950 mb-4">
              The 6-Sleeper
            </h2>
            <p className="text-gray-600 text-lg">
              Three beautifully appointed bedrooms designed for comfort and style.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { src: imgUrl('/images/captains-room.webp'), title: "Captain's Room", desc: 'King bed, lagoon view, private balcony', alt: "Captain's Room at Kaliva 185 with king bed, lagoon view, and private balcony access" },
              { src: imgUrl('/images/firstmate-room.webp'), title: "First Mate's Room", desc: 'Queen bed, garden view, en suite access', alt: "First Mate's Room at Kaliva 185 featuring a queen bed with garden view and en suite access" },
              { src: imgUrl('/images/kidsroom.webp'), title: "Kids' Room", desc: 'Twin beds, bright decor, ceiling fan', alt: "Kids' bedroom at Kaliva 185 with twin beds, bright decor, and ceiling fan" },
            ].map((room, i) => (
              <Link key={room.title} href="/booking" className="group rounded-2xl overflow-hidden shadow-lg">
                <div className="aspect-2/3 overflow-hidden">
                  <img
                    src={room.src}
                    alt={room.alt}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                </div>
                <div className="p-5">
                  <h3 className="text-xl font-display font-medium text-gray-950 mb-2">{room.title}</h3>
                  <p className="text-gray-500">{room.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════
         VIRTUAL TOUR SECTION — full_walkthrough.mp4
         ═══════════════════════════════════════════════ */}
      <section id="virtual-tour" className="section bg-gray-50">
        <div className="container-main">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-3xl sm:text-4xl font-display font-light text-gray-950 mb-4">
              Virtual Tour
            </h2>
            <p className="text-gray-600 text-lg">
              Take a walk through Kaliva 185 before you arrive.
            </p>
          </div>

          <div className="max-w-4xl mx-auto rounded-2xl overflow-hidden shadow-xl bg-black/5">
            <video
              controls
              poster={imgUrl('/images/hero.webp')}
              className="w-full aspect-16/9 object-cover"
              aria-label="Full walkthrough video tour of Kaliva 185 luxury accommodation in Langebaan — shows bedrooms, living areas, balcony, and lagoon views"
            >
              <source src="/videos/full_walkthrough.mp4" type="video/mp4" />
              <img
                src={imgUrl('/images/hero.webp')}
                alt="Kaliva 185 exterior with lagoon view — video walkthrough placeholder"
                className="w-full h-full object-cover"
              />
            </video>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════
         FEATURES & PRICING
         ═══════════════════════════════════════════════ */}
      <section className="section bg-white">
        <div className="container-main">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-display font-light text-gray-950 mb-4">
              Why Choose Kaliva 185
            </h2>
            <p className="text-gray-600 text-lg">
              Every detail is crafted to ensure your stay is nothing short of exceptional.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
            {[
              {
                title: 'Prime Location',
                desc: 'Steps from Langebaan Lagoon with easy access to restaurants, shops, and West Coast National Park.',
              },
              {
                title: 'Luxury Amenities',
                desc: 'Fully equipped kitchens, premium linens, high-speed WiFi, smart TVs, and private outdoor spaces.',
              },
              {
                title: 'Personalised Service',
                desc: 'Dedicated host support, local recommendations, and seamless check-in for a stress-free experience.',
              },
            ].map((feature, index) => (
              <article key={feature.title} className="card-luxury p-8 text-center group">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary-100 text-primary-600 mb-6 group-hover:bg-primary-600 group-hover:text-white transition-colors duration-300">
                  <span className="text-2xl font-bold">{['🌿', '✨', '🤝'][index]}</span>
                </div>
                <h3 className="text-xl font-display font-medium text-gray-950 mb-3">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.desc}</p>
              </article>
            ))}
          </div>

          {/* Pricing Card */}
          <div className="max-w-2xl mx-auto bg-gradient-to-r from-primary-50 to-gold-50 rounded-2xl p-8 shadow-lg">
            <h3 className="text-2xl font-display text-center text-gray-950 mb-6">Seasonal Pricing</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl p-6 text-center">
                <div className="text-gold-500 text-sm uppercase tracking-wider font-semibold mb-2">Peak Season</div>
                <div className="text-4xl font-display font-bold text-gray-950">R5,950</div>
                <div className="text-gray-500 text-sm mt-2">per night</div>
                <div className="text-xs text-gray-400 mt-1">December — March</div>
              </div>
              <div className="bg-white rounded-xl p-6 text-center">
                <div className="text-primary-600 text-sm uppercase tracking-wider font-semibold mb-2">Off-Peak</div>
                <div className="text-4xl font-display font-bold text-gray-950">R3,000</div>
                <div className="text-gray-500 text-sm mt-2">per night</div>
                <div className="text-xs text-gray-400 mt-1">April — November</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════
         CTA SECTION
         ═══════════════════════════════════════════════ */}
      <section className="section bg-primary-900 text-white">
        <div className="container-main">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl sm:text-4xl font-display font-light mb-6">
              Ready for Your Perfect Getaway?
            </h2>
            <p className="text-primary-100 text-lg mb-10">
              Book your stay at Kaliva 185 and create memories that last a lifetime.
            </p>
            <Link
              href="/booking"
              className="btn-gold text-lg px-10 py-4 inline-block"
            >
              Check Availability
            </Link>
          </div>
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

      {/* ═══════════════════════════════════════════════
         FOOTER — with Business Simplifier credit
         ═══════════════════════════════════════════════ */}
      <footer className="bg-primary-950 text-gray-400 py-16">
        <div className="container-main">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            <div className="md:col-span-2">
              <h3 className="text-2xl font-display font-light text-white mb-4">Kaliva 185</h3>
              <p className="text-gray-500 max-w-xs leading-relaxed">
                Premium self-catering accommodation in the heart of Langebaan.
                Where luxury meets the lagoon.
              </p>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Quick Links</h4>
              <nav className="space-y-3 flex flex-col">
                <Link href="/booking" className="hover:text-white transition-colors">Check Availability</Link>
                <Link href="/about" className="hover:text-white transition-colors">About Us</Link>
                <Link href="/faq" className="hover:text-white transition-colors">FAQ</Link>
                <Link href="/login" className="hover:text-white transition-colors">Sign In</Link>
              </nav>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Legal</h4>
              <nav className="space-y-3 flex flex-col">
                <Link href="/popia" className="hover:text-white transition-colors">Privacy Policy</Link>
                <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
                <Link href="/faq" className="hover:text-white transition-colors">FAQ</Link>
              </nav>
            </div>
          </div>

          <div className="border-t border-primary-800 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-gray-500">
              &copy; {new Date().getFullYear()} Kaliva 185. All rights reserved.
            </p>
            {/* ═══════════════════════════════════════════
               Business Simplifier Advertiser Credit
               ═══════════════════════════════════════════ */}
            <p className="text-sm text-gray-500">
              Built by <a href="https://www.businesssimplifier.co.za" className="text-gold-400 hover:text-gold-300 transition-colors" target="_blank" rel="noopener noreferrer">Business Simplifier</a> (AI SaaS)
            </p>
            <div className="flex gap-6">
              <a href="#" className="hover:text-white transition-colors" aria-label="Instagram">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                  <rect x="4" y="4" width="16" height="16" rx="4" />
                  <circle cx="12" cy="5" r="3" />
                  <circle cx="7" cy="10" r="3" fill="none" stroke="currentColor" strokeWidth={1.5} />
                </svg>
              </a>
              <a href="#" className="hover:text-white transition-colors" aria-label="Facebook">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                  <rect x="2" y="2" width="20" height="20" rx="2" />
                  <text x="12" y="16" textAnchor="middle" fontSize="11" fontWeight="bold">f</text>
                </svg>
              </a>
              <a href="mailto:info@kaliva185.co.za" className="hover:text-white transition-colors" aria-label="Email">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <rect x="3" y="3" width="18" height="14" rx="2" />
                  <path d="M6 7 L10 7 L14 7 L10 10 L14 10 L18 10 L10 13 L14 13 L18 13" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </main>
  )
}