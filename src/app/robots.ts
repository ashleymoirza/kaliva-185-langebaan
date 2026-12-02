import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  const base = 'https://kaliva185langebaan.co.za'
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/admin', '/dashboard', '/payment/'],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  }
}