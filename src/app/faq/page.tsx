import { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Frequently Asked Questions',
  description: 'Common questions about Kaliva 185 accommodation in Langebaan.',
}

export default function FaqPage() {
  const faqs = [
    { q: 'What is the check-in and check-out time?', a: 'Check-in is at 2:00 PM and check-out is at 10:00 AM.' },
    { q: 'What is the minimum stay?', a: 'Minimum stay is 2 nights during peak season (December–March) and 1 night during off-peak (April–November).' },
    { q: 'How do I book?', a: 'Select your dates on the Booking page, get a formal quote, then complete payment via Ozow. After payment, you will be prompted to sign in to access your dashboard.' },
    { q: 'What payment methods are accepted?', a: 'Payments are processed through Ozow (instant EFT, credit/debit cards). Full prepayment is required to confirm your booking.' },
    { q: 'Can I cancel my booking?', a: 'Yes, you can cancel within 24 hours of booking for a full refund (Free Cancellation). After that, our standard cancellation policy applies.' },
    { q: 'What is included in the rate?', a: 'The rate includes linen and bath towels, high-speed WiFi, smart TV, fully equipped kitchen, private balcony with braai facilities, and secure undercover parking. No additional cleaning fee.' },
    { q: 'How many guests can the property accommodate?', a: 'The property is a 6-Sleeper with three bedrooms comfortably sleeping up to 6 guests.' },
    { q: 'Is the property child-friendly?', a: 'Yes, the Kids\' Room has twin beds with bright decor, and the private garden area is suitable for children.' },
    { q: 'What is there to do in Langebaan?', a: 'Langebaan offers lagoon water sports, kiteboarding, the West Coast National Park, restaurants, shops, and beautiful beaches.' },
    { q: 'Is parking available?', a: 'Yes, secure undercover parking is provided free of charge.' },
    { q: 'Do you allow pets?', a: 'Please contact us directly to discuss pet arrangements as each case is reviewed individually.' },
  ]

  return (
    <main className="min-h-screen">
      <div className="container-main py-16">
        <Link href="/" className="text-gold-500 hover:text-gold-400 mb-4 inline-block">&larr; Back to Home</Link>
        <h1 className="text-3xl font-display text-gray-950 mb-8">Frequently Asked Questions</h1>

        <div className="max-w-3xl mx-auto space-y-4">
          {faqs.map(({ q, a }, i) => (
            <details key={i} className="bg-white rounded-xl border border-gray-100 p-4 group-open:shadow-md">
              <summary className="font-medium text-gray-900 cursor-pointer hover:text-primary-600 transition-colors">
                {q}
              </summary>
              <p className="text-gray-600 mt-3 pl-2">{a}</p>
            </details>
          ))}
        </div>

        <div className="text-center mt-12 bg-primary-50 rounded-2xl p-8">
          <h2 className="text-xl font-display text-gray-950 mb-2">Still have questions?</h2>
          <p className="text-gray-600 mb-6">Our virtual assistant is available 24/7 to help. Click the chat bubble in the bottom-right corner.</p>
          <a href="mailto:info@kaliva185.co.za" className="btn-gold text-lg px-8 py-4 inline-block">Email Us</a>
        </div>
      </div>
    </main>
  )
}