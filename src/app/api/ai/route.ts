import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || 'http://ollama:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'qwen2.5:3b';

function loadKnowledgeBase(): string {
  try {
    // Try multiple paths for the knowledge base file
    const paths = [
      path.join(process.cwd(), 'knowledge_base.md'),
      path.join(process.cwd(), '..', 'knowledge_base.md'),
      '/app/knowledge_base.md',
      '/var/www/kaliva185-prod/knowledge_base.md',
    ];

    for (const filePath of paths) {
      if (fs.existsSync(filePath)) {
        const content = fs.readFileSync(filePath, 'utf-8');
        return content;
      }
    }
  } catch {
    // Fall through to bundled knowledge
  }

  // Fallback built-in knowledge if file not found
  return `# Kaliva 185 Knowledge Base
- Property: Kaliva 185, The 6-Sleeper, Langebaan
- Peak Season (Dec-Mar): R5,950/night
- Off-Peak (Apr-Nov): R3,000/night
- Max Guests: 6
- 3 Bedrooms, 2 Bathrooms
- Check-in: 2:00 PM | Check-out: 10:00 AM
- No pets, no smoking, no parties
- Amenities: WiFi, Full Kitchen, Smart TV, Secure Parking, Braai, Inverter Backup, Balcony
- Nearby: Langebaan Lagoon, West Coast National Park, Club Mykonos`;
}

const CACHED_KNOWLEDGE = loadKnowledgeBase();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { prompt, system } = body;

    if (!prompt) {
      return NextResponse.json(
        { success: false, error: 'Prompt is required' },
        { status: 400 }
      );
    }

    const fullSystem = system || `You are the AI Concierge for Kaliva 185, a luxury 6-sleeper accommodation in Langebaan, South Africa. Use the following knowledge base to answer questions accurately and concisely. Be warm, professional, and helpful — like a knowledgeable local host.

Knowledge Base:
${CACHED_KNOWLEDGE}`;

    const response = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        prompt,
        system: fullSystem,
        stream: false,
        options: {
          temperature: 0.7,
          top_p: 0.9,
          num_predict: 500,
        },
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('Ollama error:', error);
      return NextResponse.json(
        { success: false, error: 'AI service unavailable' },
        { status: 503 }
      );
    }

    const data = await response.json();

    return NextResponse.json({
      success: true,
      response: data.response,
      model: OLLAMA_MODEL,
    });
  } catch (error) {
    console.error('AI API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}