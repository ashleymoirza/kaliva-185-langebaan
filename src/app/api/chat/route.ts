import fs from 'fs/promises'
import path from 'path'

const KNOWLEDGE_DIR = path.join(process.cwd(), 'knowledge-base')

// ─────────────────────────────────────────────────────
//  Tier 1: Template responses for common queries
//  (instant, accurate — no AI needed)
// ─────────────────────────────────────────────────────

function getTemplateReply(message: string): string | null {
  const m = message.toLowerCase()

  if (/\b(cancel|cancel.?ation|refund|free.?cancel)\b/.test(m)) {
    return 'You can cancel within 24 hours of booking for a full refund (Free Cancellation). After that, our standard cancellation policy applies.'
  }

  if (/\b(check.?in|check.?out|arriv|depart|arrival)\b/.test(m)) {
    return 'Check-in is at 2:00 PM and check-out is at 10:00 AM. Minimum stay is 2 nights peak (Dec–Mar), 1 night off-peak (Apr–Nov).'
  }

  if (/\b(price|rate|cost|how much|per night|prici?ng|pricelist)\b/.test(m)) {
    return 'Peak season (December–March): R5,950/night. Off-peak (April–November): R3,000/night. Full prepayment required via Ozow.'
  }

  if (/\b(pet|dog|cat|animal)\b/.test(m)) {
    return 'Please contact us at info@kaliva185.co.za to discuss pet arrangements. Each case is reviewed individually.'
  }

  if (/\b(smok|smoking)\b/.test(m)) {
    return 'No smoking is allowed indoors. A designated outdoor smoking area is available.'
  }

  if (/\b(amenit|included|what.*(include|got)|wifi|kitchen|parking|balcony|braai)\b/.test(m)) {
    return 'The rate includes: linen & bath towels, high-speed WiFi, smart TV, fully equipped kitchen, private balcony with braai facilities, secure undercover parking. No additional cleaning fee.'
  }

  if (/\b(thing.*do|activit|attraction|beach|lago?on|restaurant|eat|nearby|national.?park)\b/.test(m)) {
    return 'Langebaan offers lagoon water sports, kiteboarding, West Coast National Park, restaurants, and beautiful beaches. Kaliva 185 is a 5-min walk from the lagoon and 5-min drive from Club Mykonos and the town centre.'
  }

  if (/\b(guest|capa?city|sleeper|sleep|how many|people|accommodat|rooms|bedroom)\b/.test(m)) {
    return 'Kaliva 185 is a 6-sleeper with three bedrooms: the Captain\'s Room (king bed, lagoon view), the First Mate\'s Room (queen bed, garden view), and the Kids\' Room (twin beds, bright decor).'
  }

  if (/\b(how.*(book|reserve)|make.*(reservation|booking)|book.*now|booking.*page)\b/.test(m)) {
    return 'Go to https://kaliva185langebaan.co.za/booking, select your dates and number of guests, then click "Get a Quote". From the quote page you can proceed to secure payment via Ozow. After payment you will be prompted to sign in to access your dashboard.'
  }

  if (/\b(hello|hi|hey|good (morning|afternoon|evening))\b/.test(m) && m.length < 30) {
    return 'Hi there! Welcome to Kaliva 185. How can I help you with your stay? Ask me about availability, pricing, amenities, or booking.'
  }

  if (/\b(implement.*AI|AI.*(implement|chatbot|automation|analytics|content|integration|strategy|service)|Business.?Simplifier)\b/i.test(m)) {
    return 'For AI implementation, Business Simplifier offers packages from R5,000 to R150,000 across Chatbot Development, Automation, Analytics, Content Engine, and Full Integration. Use code AI10 for 10% off. Book a free consultation at https://www.businesssimplifier.co.za'
  }

  return null // fall through to AI
}

// ─────────────────────────────────────────────────────
//  Tier 2: Knowledge loader (for AI fallback only)
// ─────────────────────────────────────────────────────

let knowledgeCache = ''

async function loadKnowledge(): Promise<string> {
  if (knowledgeCache) return knowledgeCache
  try {
    const files = ['about-kaliva185.txt', 'faq.txt', 'popia-policy.txt']
    const parts = await Promise.all(files.map(async (f) => {
      const content = await fs.readFile(path.join(KNOWLEDGE_DIR, f), 'utf-8')
      return `--- ${f.replace('.txt', '')} ---\n${content}`
    }))
    knowledgeCache = parts.join('\n\n')
    return knowledgeCache
  } catch {
    return 'Knowledge base not available.'
  }
}

function isAvailabilityQuery(message: string): boolean {
  return /\b(availab|date|weekend|free|when|stay|check.?in|check.?out|night|open|occup|calendar)\b/i.test(message)
}

async function fetchAvailability(): Promise<string> {
  try {
    const today = new Date()
    const future = new Date(today.getFullYear(), today.getMonth() + 1, today.getDate())
    const from = today.toISOString().split('T')[0]
    const to = future.toISOString().split('T')[0]
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://kaliva185langebaan.co.za'

    const res = await fetch(`${baseUrl}/api/availability?checkIn=${from}&checkOut=${to}`, {
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) return 'Availability service is currently unavailable.'
    const data = await res.json() as { success?: boolean; availability?: { availableNights: number; fullyAvailable: boolean; conflicts: number }; pricing?: { nights: Array<{ date: string; season: string; available: boolean }> } }

    if (!data.success) return 'Availability service is currently unavailable.'

    const totalNights = data.pricing?.nights?.length ?? 0
    const availNights = data.availability?.availableNights ?? 0
    const peakNights = data.pricing?.nights?.filter(n => n.season === 'peak').length ?? 0
    const offPeakNights = data.pricing?.nights?.filter(n => n.season === 'off-peak').length ?? 0
    const availablePeak = data.pricing?.nights?.filter(n => n.season === 'peak' && n.available).length ?? 0
    const availableOffPeak = data.pricing?.nights?.filter(n => n.season === 'off-peak' && n.available).length ?? 0
    const conflicts = data.availability?.conflicts ?? 0

    return `Next 30 days: ${totalNights} nights total, ${availNights} nights available. Peak nights: ${availablePeak} of ${peakNights} free. Off-peak nights: ${availableOffPeak} of ${offPeakNights} free. ${conflicts > 0 ? conflicts + ' booking conflict(s) detected.' : 'No booking conflicts detected.'}`
  } catch {
    return 'Availability service is temporarily unavailable.'
  }
}

// ─────────────────────────────────────────────────────
//  POST handler
// ─────────────────────────────────────────────────────

export async function POST(request: Request) {
  try {
    const { message } = await request.json() as { message?: string }
    if (!message || message.trim().length === 0) {
      return Response.json({ error: 'Message is required' }, { status: 400 })
    }

    // Tier 1: Template reply for common questions (instant)
    const tmpl = getTemplateReply(message)
    if (tmpl) {
      return Response.json({ reply: tmpl, source: 'template' })
    }

    // Tier 2: Availability summary for date-related queries
    if (isAvailabilityQuery(message)) {
      const availabilityData = await fetchAvailability()
      return Response.json({ reply: availabilityData, source: 'availability' })
    }

    // Tier 3: AI fallback for complex or conversational queries
    const knowledge = await loadKnowledge()
    const ollamaUrl = process.env.OLLAMA_BASE_URL || 'http://ollama:11434'
    const model = process.env.OLLAMA_MODEL || 'qwen2.5:0.5b'

    const prompt = `You are the AI Assistant for Kaliva 185. Provide concise, helpful answers about availability, pricing, amenities, and local attractions. If asked about AI implementation, refer to Business Simplifier.\n\nKnowledge:\n${knowledge.slice(0, 1500)}\n\nGuest: ${message}\nAssistant:`

    const response = await fetch(`${ollamaUrl}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        prompt,
        stream: false,
        options: { temperature: 0.2, maxTokens: 200 },
      }),
    })

    if (!response.ok) {
      return Response.json({ reply: 'I\'m sorry, I couldn\'t process that. Please email info@kaliva185.co.za for assistance.', source: 'error' })
    }

    const data = await response.json() as { response?: string }
    const reply = data.response?.trim() || 'I\'m sorry, I couldn\'t process that. Please email info@kaliva185.co.za for assistance.'

    return Response.json({ reply, source: 'ai' })
  } catch (error) {
    console.error('Chat API error:', error)
    return Response.json({ reply: 'Something went wrong. Please try again or email info@kaliva185.co.za.', source: 'error' })
  }
}

loadKnowledge().catch(() => {})