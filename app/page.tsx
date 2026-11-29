import type { Metadata } from "next";
import Image from "next/image";
import { getDraft, getLiveLayout } from "@/lib/builder/store";
import { getAdminSession } from "@/lib/auth";
import BlockRenderer from "@/components/blocks/BlockRenderer";
import { SITE } from "@/lib/site";
import { ShareButton } from "@/components/ShareButton";
import { LinkButton } from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `${SITE.name} — Beachfront apartments at ${SITE.resort}`,
  description:
    "Beachfront self-catering apartments in Langebaan at Club Mykonos. Private beach, pools, braai facilities, free WiFi & parking. Book direct for the best price.",
  alternates: { canonical: "/" },
};

export default async function HomePage({ searchParams }: { searchParams: Promise<{ preview?: string }> }) {
  const sp = await searchParams;
  const isAdmin = sp.preview === "1" ? await getAdminSession() : null;
  const layout = isAdmin ? await getDraft("home") : (await getLiveLayout("home")).layout;
  const faqBlock = layout.blocks.find((b) => b.type === "faq" && b.visible);
  const faqItems = Array.isArray(faqBlock?.props.items)
    ? (faqBlock!.props.items as { q?: string; a?: string }[])
    : [];

  const lodgingJsonLd = {
    "@context": "https://schema.org",
    "@type": "LodgingBusiness",
    name: SITE.name,
    address: { "@type": "PostalAddress", streetAddress: SITE.address, addressCountry: "ZA" },
    geo: { "@type": "GeoCoordinates", latitude: SITE.coords.lat, longitude: SITE.coords.lng },
    priceRange: "R950–R2950",
    amenityFeature: [
      "Private beach",
      "Two pools",
      "Free WiFi",
      "Free parking",
      "Fitness centre",
      "Braai facilities",
    ].map(
      (name) => ({ "@type": "LocationFeatureSpecification", name, value: true }),
    ),
  };
  const faqJsonLd = faqItems.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: "Sarah & Johan",
            acceptedAnswer: {
              "@type": "Answer",
              text: "The flagship is incredible — woke up to lagoon views every morning, kids loved the pool, braai area was perfect for sunset drinks. Walking to Spar was a bonus!",
            },
          },
          {
            "@type": "Question",
            name: "The Van Wyk Family",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Best family holiday in years. 3 bedrooms meant everyone had space, gym access kept dad happy, kids club kept ours busy. Will definitely return!",
            },
          },
          {
            "@type": "Question",
            name: "Mike & Tarryn",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Lagoon views are unbeatable. Braai area is the heart of the home — we cooked every night watching the sunset. Walking to shops made it so easy.",
            },
          },
        ],
      }
    : null;

  return (
    <>
      <BlockRenderer layout={layout} />
      {faqJsonLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(lodgingJsonLd),
        }}
      />
      {/* Hero Section */}
      <section
        className="relative min-h-screen flex items-center justify-center overflow-hidden bg-sea-50"
      >
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/hero/flagship-lagoon-view.jpg"
            alt="Kaliva 185 Lagoon View - 3 Bedroom Beachfront Apartment"
            fill
            priority
            sizes="100vw"
            className="object-cover zoom-hover"
          />
          <div className="absolute inset-0 hero-gradient" />
        </div>

        <div className="relative z-10 container">
          <div className="max-w-4xl">
            <div className="animate-fade-in delay-1">
              <Badge variant="flagship" className="mb-4 text-sm">
                Flagship Property · 6 Sleeper · 3 Bed · 2 Bath · Private Braai · Lagoon View
              </Badge>
            </div>
            <h1
              className="text-airbnb-section font-bold text-white mb-6 animate-fade-in delay-2 leading-tight"
            >
              Beachfront Luxury at <span className="text-gradient-sea">Club Mykonos</span>
            </h1>
            <p
              className="text-airbnb-subheading text-white/90 mb-8 animate-fade-in delay-3 max-w-xl"
            >
              Wake up to lagoon views. Private braai, smart TV, WiFi, gym & spa access.
              Walking distance to shops. 6-sleeper flagship with 3 bedrooms, 2 bathrooms.
            </p>
            <div className="flex flex-wrap gap-4 animate-fade-in delay-4">
              <LinkButton href="/book?unit=beachfront-3br" size="xl" variant="accent">
                Book the Flagship
              </LinkButton>
              <LinkButton href="/units" size="xl" variant="outline">
                View All Units
              </LinkButton>
            </div>
          </div>
        </div>

        <div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="white"
            strokeWidth="2"
            className="text-white/70"
          >
            <path d="M12 5v14M19 12l-7 7-7-7" />
          </svg>
        </div>
      </section>

      {/* Highlights */}
      <section className="section sand-bg">
        <div className="container">
          <div className="text-center mb-12 animate-fade-in">
            <Badge variant="sea" className="mb-3">
              Why Choose Kaliva 185
            </Badge>
            <h2
              className="text-airbnb-section font-bold text-slate-900"
            >
              Lagoon-side luxury, Club Mykonos lifestyle
            </h2>
            <p
              className="text-airbnb-body text-slate-600 mt-3 max-w-2xl mx-auto"
            >
              Six sleeper flagship with lagoon views, private braai, and full resort
              access. Book direct, save 5% with Share & Save.
            </p>
          </div>

          <div
            className="grid-auto-fit"
            style={{ gap: "var(--space-6)" }}
          >
            <div className="card-airbnb p-6 text-center animate-fade-in delay-1">
              <div
                className="w-16 h-16 mx-auto mb-4 bg-brand-100 rounded-full flex items-center justify-center"
              >
                <svg
                  width="32"
                  height="32"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  className="text-brand-600"
                >
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </div>
              <h3
                className="text-airbnb-card font-bold text-slate-900 mb-2"
              >
                Sleeps 6
              </h3>
              <p
                className="text-airbnb-body text-slate-600"
              >
                3 bedrooms, 2 baths, sleeps 6 comfortably
              </p>
            </div>

            <div className="card-airbnb p-6 text-center animate-fade-in delay-2">
              <div
                className="w-16 h-16 mx-auto mb-4 bg-brand-100 rounded-full flex items-center justify-center"
              >
                <svg
                  width="32"
                  height="32"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  className="text-brand-600"
                >
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </div>
              <h3
                className="text-airbnb-card font-bold text-slate-900 mb-2"
              >
                Private Braai
              </h3>
              <p
                className="text-airbnb-body text-slate-600"
              >
                Your own braai area with lagoon views
              </p>
            </div>

            <div className="card-airbnb p-6 text-center animate-fade-in delay-3">
              <div
                className="w-16 h-16 mx-auto mb-4 bg-sand-100 rounded-full flex items-center justify-center"
              >
                <svg
                  width="32"
                  height="32"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  className="text-sand-600"
                >
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                  <polyline points="9 22 9 12 15 12 15 22" />
                </svg>
              </div>
              <h3
                className="text-airbnb-card font-bold text-slate-900 mb-2"
              >
                3 Bed & 2 Bath
              </h3>
              <p
                className="text-airbnb-body text-slate-600"
              >
                Spacious layout, smart TV, WiFi, A/C
              </p>
            </div>

            <div className="card-airbnb p-6 text-center animate-fade-in delay-4">
              <div
                className="w-16 h-16 mx-auto mb-4 bg-sea-100 rounded-full flex items-center justify-center"
              >
                <svg
                  width="32"
                  height="32"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  className="text-sea-600"
                >
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-2a6 6 0 100-12 6 6 0 000 12z" />
                  <path d="M12 8v4l3 3" />
                </svg>
              </div>
              <h3
                className="text-airbnb-card font-bold text-slate-900 mb-2"
              >
                Club Access
              </h3>
              <p
                className="text-airbnb-body text-slate-600"
              >
                Gym, spa, pools, fitness centre access
              </p>
            </div>

            <div className="card-airbnb p-6 text-center animate-fade-in delay-5">
              <div
                className="w-16 h-16 mx-auto mb-4 bg-accent-100 rounded-full flex items-center justify-center"
              >
                <svg
                  width="32"
                  height="32"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  className="text-accent-600"
                >
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
              </div>
              <h3
                className="text-airbnb-card font-bold text-slate-900 mb-2"
              >
                Walk to Shops
              </h3>
              <p
                className="text-airbnb-body text-slate-600"
              >
                Walking distance to grocery & cafés
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Flagship Showcase */}
      <section className="section">
        <div className="container">
          <div
            className="flex items-center justify-between mb-8 animate-fade-in"
          >
            <div>
              <Badge variant="flagship" className="mb-3">
                Flagship Property
              </Badge>
              <h2
                className="text-airbnb-section font-bold text-slate-900"
              >
                The Beachfront 3BR Flagship
              </h2>
            </div>
            <LinkButton
              href="/units/beachfront-3br"
              size="lg"
              variant="accent"
            >
              View Details &rarr;
            </LinkButton>
          </div>

          <div
            className="grid md:grid-cols-2 gap-8 items-center"
            style={{ gap: "var(--space-8)" }}
          >
            <div
              className="relative aspect-[4/3] rounded-2xl overflow-hidden card-flagship shadow-card hover:shadow-card-hover"
            >
              <Image
                src="/images/units/flagship-main.jpg"
                alt="Flagship 3BR Lagoon View Living Area"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover zoom-hover"
                priority
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"
              />
              <div
                className="absolute bottom-6 left-6 right-6 text-white"
              >
                <Badge
                  variant="flagship"
                  className="mb-2"
                >
                  6 Sleeper &middot; 3 Bed &middot; 2 Bath
                </Badge>
                <h3
                  className="text-2xl font-bold"
                >
                  The Flagship Experience
                </h3>
              </div>
            </div>

            <div>
              <div className="animate-slide-up delay-1">
                <h3
                  className="text-airbnb-card font-bold text-slate-900 mb-3"
                >
                  Why Families Choose the Flagship
                </h3>
                <ul className="space-y-4" style={{ gap: "var(--space-4)" }}>
                  <li
                    className="flex gap-4 animate-slide-up delay-2"
                    style={{ animationDelay: "100ms" }}
                  >
                    <span className="text-3xl">🛏️</span>
                    <div>
                      <h4 className="font-semibold text-slate-900">3 Bedrooms &middot; 2 Bathrooms</h4>
                      <p className="text-slate-600 text-sm mt-1">
                        Sleeps 6 comfortably — master suite + 2 guest rooms, 2 full baths
                      </p>
                    </div>
                  </li>
                  <li
                    className="flex gap-4 animate-slide-up delay-2"
                    style={{ animationDelay: "300ms" }}
                  >
                    <span className="text-3xl">🍖</span>
                    <div>
                      <h4 className="font-semibold text-slate-900">Private Braai & Lagoon Deck</h4>
                      <p className="text-slate-600 text-sm mt-1">
                        Your own braai area with panoramic lagoon views — sunset drinks sorted
                      </p>
                    </div>
                  </li>
                  <li
                    className="flex gap-4 animate-slide-up delay-2"
                    style={{ animationDelay: "500ms" }}
                  >
                    <span className="text-3xl">📺</span>
                    <div>
                      <h4 className="font-semibold text-slate-900">Smart TV &middot; WiFi &middot; A/C</h4>
                      <p className="text-slate-600 text-sm mt-1">
                        Smart TV in living & master, fibre WiFi, air-con in every room
                      </p>
                    </div>
                  </li>
                  <li
                    className="flex gap-4 animate-slide-up delay-2"
                    style={{ animationDelay: "700ms" }}
                  >
                    <span className="text-3xl">🏋️</span>
                    <div>
                      <h4 className="font-semibold text-slate-900">Club Mykonos Access</h4>
                      <p className="text-slate-600 text-sm mt-1">
                        Gym, spa, two pools, fitness centre, tennis — all included
                      </p>
                    </div>
                  </li>
                  <li
                    className="flex gap-4 animate-slide-up delay-2"
                    style={{ animationDelay: "900ms" }}
                  >
                    <span className="text-3xl">🛒</span>
                    <div>
                      <h4 className="font-semibold text-slate-900">Walk to Shops & Cafés</h4>
                      <p className="text-slate-600 text-sm mt-1">
                        Spar, cafés, pharmacy all within 5-min walk — no car needed
                      </p>
                    </div>
                  </li>
                  <li
                    className="flex gap-4 animate-slide-up delay-2"
                    style={{ animationDelay: "1100ms" }}
                  >
                    <span className="text-3xl">🔒</span>
                    <div>
                      <h4 className="font-semibold text-slate-900">Secure & Family-Friendly</h4>
                      <p className="text-slate-600 text-sm mt-1">
                        24/7 security, gated resort, kids' play areas, safe swimming
                      </p>
                    </div>
                  </li>
                </ul>
              </div>

              <div className="animate-slide-up delay-3">
                <LinkButton
                  href="/book?unit=beachfront-3br"
                  size="xl"
                  variant="accent"
                  className="w-full md:w-auto"
                >
                  Book the Flagship &mdash; From R2,950/night
                </LinkButton>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Units Grid */}
      <section
        className="section sand-bg"
        style={{ paddingTop: "var(--space-20)", paddingBottom: "var(--space-20)" }}
      >
        <div className="container">
          <div
            className="flex items-center justify-between mb-8 animate-fade-in"
          >
            <div>
              <Badge variant="sea" className="mb-3">
                All Units
              </Badge>
              <h2
                className="text-airbnb-section font-bold text-slate-900"
              >
                Find Your Perfect Stay
              </h2>
              <p
                className="text-airbnb-body text-slate-600 mt-2"
              >
                From cosy studios to the 6-sleeper flagship
              </p>
            </div>
            <LinkButton href="/units" size="lg" variant="outline">
              View All Units &rarr;
            </LinkButton>
          </div>

          <div
            className="grid-auto-fit"
            style={{ gap: "var(--space-6)" }}
          >
            <div
              className="col-span-full text-center py-12 animate-fade-in"
            >
              <p className="text-slate-500 mb-4">
                Loading available units...
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Trust / Social Proof */}
      <section className="section">
        <div className="container">
          <div
            className="text-center mb-12 animate-fade-in"
          >
            <Badge variant="sea" className="mb-3">
              Guest Reviews
            </Badge>
            <h2
              className="text-airbnb-section font-bold text-slate-900"
            >
              Loved by Families
            </h2>
          </div>

          <div
            className="grid-auto-fit"
            style={{ gap: "var(--space-6)" }}
          >
            <article
              className="card-airbnb p-6 animate-fade-in"
              style={{ animationDelay: "100ms" }}
            >
              <div className="flex gap-1 mb-3">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="#f97316"
                  stroke="#f97316"
                  strokeWidth="2"
                  className="text-accent-500"
                >
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14l-4.12 6.16L12 12.27 4.88 19.14 12 15.27z" />
                </svg>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="#f97316"
                  stroke="#f97316"
                  strokeWidth="2"
                  className="text-accent-500"
                >
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14l-4.12 6.16L12 12.27 4.88 19.14 12 15.27z" />
                </svg>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="#f97316"
                  stroke="#f97316"
                  strokeWidth="2"
                  className="text-accent-500"
                >
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14l-4.12 6.16L12 12.27 4.88 19.14 12 15.27z" />
                </svg>
              </div>
              <p className="text-slate-600 mb-4">
                &ldquo;The flagship is incredible — woke up to lagoon views every morning, kids loved the pool, braai area was perfect for sunset drinks. Walking to Spar was a bonus!&rdquo;
              </p>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-slate-900">Sarah & Johan</p>
                  <p className="text-sm text-slate-500">Cape Town</p>
                </div>
                <Badge variant="success" size="sm">Verified Stay</Badge>
              </div>
            </article>

            <article
              className="card-airbnb p-6 animate-fade-in"
              style={{ animationDelay: "300ms" }}
            >
              <div className="flex gap-1 mb-3">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="#f97316"
                  stroke="#f97316"
                  strokeWidth="2"
                  className="text-accent-500"
                >
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14l-4.12 6.16L12 12.27 4.88 19.14 12 15.27z" />
                </svg>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="#f97316"
                  stroke="#f97316"
                  strokeWidth="2"
                  className="text-accent-500"
                >
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14l-4.12 6.16L12 12.27 4.88 19.14 12 15.27z" />
                </svg>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="#f97316"
                  stroke="#f97316"
                  strokeWidth="2"
                  className="text-accent-500"
                >
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14l-4.12 6.16L12 12.27 4.88 19.14 12 15.27z" />
                </svg>
              </div>
              <p className="text-slate-600 mb-4">
                &ldquo;Best family holiday in years. 3 bedrooms meant everyone had space, gym access kept dad happy, kids club kept ours busy. Will definitely return!&rdquo;
              </p>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-slate-900">The Van Wyk Family</p>
                  <p className="text-sm text-slate-500">Pretoria</p>
                </div>
                <Badge variant="success" size="sm">Verified Stay</Badge>
              </div>
            </article>

            <article
              className="card-airbnb p-6 animate-fade-in"
              style={{ animationDelay: "500ms" }}
            >
              <div className="flex gap-1 mb-3">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="#f97316"
                  stroke="#f97316"
                  strokeWidth="2"
                  className="text-accent-500"
                >
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14l-4.12 6.16L12 12.27 4.88 19.14 12 15.27z" />
                </svg>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="#f97316"
                  stroke="#f97316"
                  strokeWidth="2"
                  className="text-accent-500"
                >
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14l-4.12 6.16L12 12.27 4.88 19.14 12 15.27z" />
                </svg>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="#f97316"
                  stroke="#f97316"
                  strokeWidth="2"
                  className="text-accent-500"
                >
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14l-4.12 6.16L12 12.27 4.88 19.14 12 15.27z" />
                </svg>
              </div>
              <p className="text-slate-600 mb-4">
                &ldquo;Lagoon views are unbeatable. Braai area is the heart of the home — we cooked every night watching the sunset. Walking to shops made it so easy.&rdquo;
              </p>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-slate-900">Mike & Tarryn</p>
                  <p className="text-sm text-slate-500">Durban</p>
                </div>
                <Badge variant="success" size="sm">Verified Stay</Badge>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section
        className="section coastal-gradient"
        style={{ background: "linear-gradient(135deg, var(--color-brand-50) 0%, var(--color-sand-50) 100%)" }}
      >
        <div
          className="container text-center"
          style={{ padding: "var(--space-16) 0" }}
        >
          <h2
            className="text-airbnb-section font-bold text-white mb-4 animate-fade-in"
          >
            Ready for Your Lagoon Getaway?
          </h2>
          <p
            className="text-airbnb-subheading text-white/90 mb-8 animate-fade-in delay-1 max-w-2xl mx-auto"
          >
            Book the flagship or choose from our other lagoon-view units.
            Share your booking and save 5% on your next stay.
          </p>
          <div
            className="flex flex-wrap gap-4 justify-center animate-fade-in delay-2"
            style={{ gap: "var(--space-4)" }}
          >
            <LinkButton
              href="/book?unit=beachfront-3br"
              size="xl"
              variant="accent"
            >
              Book the Flagship
            </LinkButton>
            <LinkButton href="/units" size="xl" variant="outline">
              Browse All Units
            </LinkButton>
          </div>
        </div>
      </section>

      {/* Share & Save Section - Sticky */}
      <div
        className="bg-white shadow-card sticky bottom-0 inset-x-0 z-50 py-4 bg-white/80 backdrop-blur border-t border-sand-200"
      >
        <div
          className="max-w-6xl mx-auto px-4 flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <ShareButton
              bookingId="share-demo"
              depositPercent={50}
              onShare={(text) => {
                console.log("Shared:", text);
              }}
            />
          </div>
          <div className="text-sm text-slate-500">
            Share your booking and save 5% on your next stay
          </div>
        </div>
      </div>
    </>
  );
}
