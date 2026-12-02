import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const inquiries = await prisma.inquiry.findMany({
      include: { user: { select: { name: true, email: true } } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    return NextResponse.json({
      success: true,
      inquiries: inquiries.map((inq: any) => ({
        id: inq.id,
        name: inq.name,
        email: inq.email,
        phone: inq.phone || '',
        message: inq.message,
        status: inq.status,
        source: inq.source || 'website',
        aiTags: inq.aiTags,
        aiSummary: inq.aiSummary || '',
        createdAt: inq.createdAt,
      })),
    });
  } catch (error) {
    console.error('Admin inquiries error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}