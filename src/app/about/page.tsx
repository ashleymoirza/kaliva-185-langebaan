import { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'About Us',
  description: 'The story behind Kaliva 185 — premium self-catering accommodation in Langebaan.',
}

export default function AboutPage() {
  return (
    <main className="min-h-screen">
      <div className="container-main py-16">
        <Link href="/" className="text-gold-500 hover:text-gold-400 mb-4 inline-block">&larr; Back to Home</Link>
        <h1 className="text-3xl font-display text-gray-950 mb-6">About Kaliva 185</h1>

        <div className="max-w-3xl mx-auto space-y-8 text-gray-700">
          <p className="text-lg leading-relaxed">
            Kaliva 185 is a premium self-catering accommodation nestled in the heart of Langebaan,
            Western Cape — where luxury meets the lagoon. Every detail has been thoughtfully curated
            to ensure your stay is nothing short of exceptional.
          </p>

          <div className="bg-gray-50 rounded-2xl p-6">
            <h2 className="text-xl font-display text-gray-800 mb-3">The 6-Sleeper</h2>
            <p>Our apartment features three beautifully appointed bedrooms, comfortably accommodating up to 6 guests:</p>
            <ul className="list-disc list-inside space-y-1 mt-2">
              <li><strong>Captain's Room:</strong> King bed, lagoon view, private balcony</li>
              <li><strong>First Mate's Room:</strong> Queen bed, garden view, en suite access</li>
              <li><strong>Kids' Room:</strong> Twin beds, bright decor, ceiling fan</li>
            </ul>
          </div>

          <div className="bg-gold-50 rounded-2xl p-6">
            <h2 className="text-xl font-display text-gray-800 mb-3">Amenities</h2>
            <ul className="list-disc list-inside space-y-1">
              <li>Fully equipped kitchen (oven, hob, microwave, fridge)</li>
              <li>High-speed WiFi and smart TV</li>
              <li>Private balcony with braai facilities</li>
              <li>Secure undercover parking</li>
              <li>Premium linens and bath towels provided</li>
            </ul>
          </div>

          <p className="text-lg leading-relaxed">
            Located steps from Langebaan Lagoon, you have easy access to restaurants, shops, 
            and the West Coast National Park. Whether you're visiting for a weekend getaway 
            or an extended holiday, Kaliva 185 offers the perfect base to explore the beauty of the West Coast.
          </p>

          <div className="text-center">
            <Link href="/booking" className="btn-gold text-lg px-8 py-4 inline-block">Check Availability</Link>
          </div>
        </div>
      </div>
    </main>
  )
}