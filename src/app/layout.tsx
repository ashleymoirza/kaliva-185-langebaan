import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import dynamic from 'next/dynamic'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap' })
const ChatWidget = dynamic(() => import('@/components/chat/ChatWidget').then(m => m.default), { ssr: false })
const GTM_ID = process.env.GOOGLE_TAG_MANAGER_ID || ''
const FB_PIXEL_ID = process.env.FACEBOOK_PIXEL_ID || ''

export const metadata: Metadata = {
  metadataBase: new URL('https://kaliva185langebaan.co.za'),
  title: { default: 'Kaliva 185 | Luxury Self-Catering in Langebaan', template: '%s | Kaliva 185' },
  description: 'Premium lagoon-view accommodation in Langebaan. Book now for the best rates.',
  keywords: ['Langebaan accommodation', 'luxury self-catering', 'lagoon view', 'Western Cape holiday', 'Kaliva 185'],
  authors: [{ name: 'Kaliva 185' }],
  creator: 'Kaliva 185',
  publisher: 'Kaliva 185',
  robots: 'index, follow',
  alternates: { canonical: 'https://kaliva185langebaan.co.za' },
  openGraph: {
    type: 'website', locale: 'en_ZA', url: 'https://kaliva185langebaan.co.za',
    siteName: 'Kaliva 185', title: 'Kaliva 185 | Luxury Self-Catering in Langebaan',
    description: 'Premium lagoon-view accommodation in Langebaan.',
    images: [{ url: '/images/hero.webp', width: 1200, height: 630, alt: 'Kaliva 185 Luxury Accommodation' }],
  },
  twitter: { card: 'summary_large_image', title: 'Kaliva 185 | Luxury Self-Catering in Langebaan', description: 'Premium lagoon-view accommodation in Langebaan.', images: ['/images/hero.webp'] },
  verification: { google: 'google-site-verification-code' },
}

export const viewport: Viewport = { themeColor: '#0A1628', width: 'device-width', initialScale: 1, maximumScale: 5 }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const gtmScript = GTM_ID ? `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}')` : ''
  const fbPixelScript = FB_PIXEL_ID ? `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${FB_PIXEL_ID}');fbq('track','PageView');` : ''

  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'LodgingBusiness', name: 'Kaliva 185',
    description: 'Premium lagoon-view self-catering accommodation in Langebaan, Western Cape.', url: 'https://kaliva185langebaan.co.za',
    image: 'https://kaliva185langebaan.co.za/images/hero.webp', telephone: '+27-79-267-2856', email: 'info@kaliva185.co.za',
    priceRange: 'R3000 - R5950', currenciesAccepted: 'ZAR', paymentAccepted: 'Ozow, Bank Transfer, Card',
    address: { '@type': 'PostalAddress', streetAddress: 'Kaliva 185', addressLocality: 'Langebaan', addressRegion: 'Western Cape', postalCode: '7357', addressCountry: 'ZA' },
    geo: { '@type': 'GeoCoordinates', latitude: -33.0167, longitude: 18.0333 },
    checkinTime: '14:00', checkoutTime: '10:00', numberOfRooms: 3, petsAllowed: false,
  }

  return (
    <html lang="en-ZA" className={`${inter.variable} antialiased`}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {GTM_ID ? <script>{gtmScript}</script> : null}
        {FB_PIXEL_ID ? <script>{fbPixelScript}</script> : null}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body className="font-sans text-gray-900 bg-white">
        {GTM_ID ? <noscript><iframe src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`} height={0} width={0} style={{ display: 'none', visibility: 'hidden' }} /></noscript> : null}
        {children}
        <ChatWidget />
      </body>
    </html>
  )
}
