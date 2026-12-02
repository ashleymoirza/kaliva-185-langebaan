import { NextRequest, NextResponse } from 'next/server';
import { getPaymentEnvironment, setPaymentEnvironment } from '@/lib/settings';

export async function GET() {
  try {
    const environment = await getPaymentEnvironment();
    return NextResponse.json({ environment });
  } catch (error) {
    console.error('Get payment environment error:', error);
    return NextResponse.json({ error: 'Failed to fetch payment environment' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { environment } = body;

    if (!environment || !['sandbox', 'production'].includes(environment)) {
      return NextResponse.json(
        { error: 'Invalid environment. Must be "sandbox" or "production"' },
        { status: 400 }
      );
    }

    await setPaymentEnvironment(environment);
    return NextResponse.json({ success: true, environment });
  } catch (error) {
    console.error('Set payment environment error:', error);
    return NextResponse.json({ error: 'Failed to update payment environment' }, { status: 500 });
  }
}