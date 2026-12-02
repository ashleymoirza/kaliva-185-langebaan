import { NextRequest, NextResponse } from 'next/server';
import { getOzowConfig, initiateOzowPayment } from '@/lib/payments/ozow';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { bookingId, customerEmail, customerFirstName, customerLastName } = body;

    if (!bookingId || !customerEmail || !customerFirstName || !customerLastName) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { property: true },
    });

    if (!booking) {
      return NextResponse.json(
        { success: false, error: 'Booking not found' },
        { status: 404 }
      );
    }

    if (booking.paymentStatus !== 'PENDING') {
      return NextResponse.json(
        { success: false, error: 'Payment already processed' },
        { status: 400 }
      );
    }

    const config = await getOzowConfig();

    const paymentResponse = await initiateOzowPayment({
      amount: booking.totalPrice,
      currencyCode: 'ZAR',
      reference: booking.id,
      returnUrl: config.returnUrl,
      callbackUrl: config.callbackUrl,
      customerEmail,
      customerFirstName,
      customerLastName,
      isTest: config.environment === 'sandbox',
      merchantKey: config.merchantKey,
    });

    if (!paymentResponse.success) {
      return NextResponse.json(
        { success: false, error: paymentResponse.error },
        { status: 500 }
      );
    }

    await prisma.payment.create({
      data: {
        bookingId: booking.id,
        amount: booking.totalPrice,
        currency: 'ZAR',
        method: 'OZOW',
        status: 'PENDING',
        providerRef: paymentResponse.transactionId,
        metadata: {
          ozowUrl: paymentResponse.url,
          environment: config.environment,
        },
      },
    });

    return NextResponse.json({
      success: true,
      paymentUrl: paymentResponse.url,
      transactionId: paymentResponse.transactionId,
      environment: config.environment,
    });
  } catch (error) {
    console.error('Ozow payment initiation error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}