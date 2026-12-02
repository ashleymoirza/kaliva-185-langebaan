import { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Kaliva 185 POPIA compliance — how we handle your personal information.',
}

export default function PopiaPage() {
  return (
    <main className="min-h-screen">
      <div className="container-main py-16">
        <Link href="/" className="text-gold-500 hover:text-gold-400 mb-4 inline-block">&larr; Back to Home</Link>
        <h1 className="text-3xl font-display text-gray-950 mb-6">Privacy Policy (POPIA)</h1>

        <div className="prose max-w-3xl mx-auto space-y-6 text-gray-700">
          <section>
            <h2 className="text-xl font-display text-gray-800 mb-2">1. Purpose</h2>
            <p>This policy outlines how Kaliva 185 collects, processes, stores, and protects personal information in compliance with South Africa&apos;s Protection of Personal Information Act (POPIA).</p>
          </section>

          <section>
            <h2 className="text-xl font-display text-gray-800 mb-2">2. Information We Collect</h2>
            <ul className="list-disc list-inside space-y-1">
              <li>Guest name, email address, phone number</li>
              <li>Booking details (check-in/out dates, number of guests)</li>
              <li>Payment information (processed via Ozow — we do not store card details)</li>
              <li>Communication history (emails, quote requests)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-display text-gray-800 mb-2">3. How We Use Your Information</h2>
            <ul className="list-disc list-inside space-y-1">
              <li>To process and confirm bookings</li>
              <li>To send booking confirmations, invoices, and payment receipts</li>
              <li>To communicate about your stay (check-in instructions, local recommendations)</li>
              <li>To comply with legal and regulatory obligations</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-display text-gray-800 mb-2">4. Data Storage and Security</h2>
            <ul className="list-disc list-inside space-y-1">
              <li>Personal information is stored securely in our encrypted database</li>
              <li>Access to personal data is restricted to authorized personnel only</li>
              <li>Payment data is handled by Ozow&apos;s secure PCI-compliant platform</li>
              <li>All data transmission uses TLS encryption</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-display text-gray-800 mb-2">5. Data Retention</h2>
            <p>Booking records are retained for 3 years for tax and legal purposes. Guest contact information is retained for marketing communications only with explicit consent. You may request deletion of your personal data at any time.</p>
          </section>

          <section>
            <h2 className="text-xl font-display text-gray-800 mb-2">6. Your Rights Under POPIA</h2>
            <ul className="list-disc list-inside space-y-1">
              <li><strong>Right to Access:</strong> You may request a copy of all personal information we hold about you</li>
              <li><strong>Right to Correction:</strong> You may request correction of inaccurate information</li>
              <li><strong>Right to Deletion:</strong> You may request deletion of your personal information (subject to legal retention requirements)</li>
              <li><strong>Right to Object:</strong> You may object to processing for specific purposes</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-display text-gray-800 mb-2">7. Contact</h2>
            <p>For POPIA-related inquiries, contact: <a href="mailto:info@kaliva185.co.za" className="text-gold-500">info@kaliva185.co.za</a></p>
            <p className="text-sm text-gray-400 mt-2">Last updated: November 2025</p>
          </section>
        </div>
      </div>
    </main>
  )
}