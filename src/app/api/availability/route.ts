import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { calculateNightlyRate, calculateTotalPrice, getSeason } from '@/lib/pricing';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const propertySlug = searchParams.get('property') || 'the-6-sleeper';
    const checkIn = searchParams.get('checkIn');
    const checkOut = searchParams.get('checkOut');

    // Validate property slug (alphanumeric + hyphens only)
    if (!/^[a-z0-9-]+$/.test(propertySlug)) {
      return NextResponse.json({ success: false, error: 'Invalid property slug' }, { status: 400 });
    }

    const property = await prisma.property.findUnique({
      where: { slug: propertySlug },
    });

    if (!property) {
      return NextResponse.json({ success: false, error: 'Property not found' }, { status: 404 });
    }

    // If dates provided, validate them
    if (checkIn || checkOut) {
      if (!checkIn || !checkOut) {
        return NextResponse.json({ success: false, error: 'Both checkIn and checkOut are required' }, { status: 400 });
      }

      // Validate date format (YYYY-MM-DD)
      if (!/^\d{4}-\d{2}-\d{2}$/.test(checkIn) || !/^\d{4}-\d{2}-\d{2}$/.test(checkOut)) {
        return NextResponse.json({ success: false, error: 'Dates must be in YYYY-MM-DD format' }, { status: 400 });
      }

      const inDate = new Date(checkIn + 'T12:00:00');
      const outDate = new Date(checkOut + 'T12:00:00');

      if (inDate.toString() === 'Invalid Date' || outDate.toString() === 'Invalid Date') {
        return NextResponse.json({ success: false, error: 'Invalid date values provided' }, { status: 400 });
      }

      if (inDate >= outDate) {
        return NextResponse.json({ success: false, error: 'Check-out must be after check-in' }, { status: 400 });
      }

      // Limit range to 90 days to prevent abuse
      const maxNights = 90;
      const diffDays = Math.ceil((outDate.getTime() - inDate.getTime()) / 86400000);
      if (diffDays > maxNights) {
        return NextResponse.json({ success: false, error: `Maximum booking range is ${maxNights} nights` }, { status: 400 });
      }

      // Check for conflicting bookings
      const conflictingBookings = await prisma.booking.findMany({
        where: {
          status: { in: ['CONFIRMED', 'PAID'] },
          OR: [
            { checkIn: { lt: outDate }, checkOut: { gt: inDate } },
          ],
        },
        select: { id: true, checkIn: true, checkOut: true },
      });

      const nights: Array<{ date: string; rate: number; season: string; available: boolean }> = [];
      const current = new Date(inDate);
      while (current < outDate) {
        const dateStr = current.toISOString().split('T')[0];
        const rate = calculateNightlyRate(current);
        const season = getSeason(current);
        // Night is unavailable if any conflicting booking covers this date
        const booked = conflictingBookings.some(b => {
          const bIn = new Date(b.checkIn);
          const bOut = new Date(b.checkOut);
          return current >= bIn && current < bOut;
        });
        nights.push({ date: dateStr, rate, season, available: !booked });
        current.setDate(current.getDate() + 1);
      }

      const totalPrice = calculateTotalPrice(inDate, outDate);

      return NextResponse.json({
              success: true,
              property: {
                id: property.id,
                name: property.name,
                slug: property.slug,
                pricePerNight: property.pricePerNight,
                maxGuests: property.maxGuests,
              },
              booking: {
                checkIn,
                checkOut,
                nights: nights.length,
              },
              pricing: {
                totalPrice,
                nights,
                peakRate: 5950,
                offPeakRate: 3000,
              },
              availability: {
                availableNights: nights.filter(n => n.available).length,
                fullyAvailable: nights.every(n => n.available),
                conflicts: conflictingBookings.length,
              },
            });
    }

    // Without dates, return base property info and rate card
    const year = new Date().getFullYear();
    const months = [];
    for (let i = 0; i < 12; i++) {
      const d = new Date(year, i, 15);
      months.push({
        month: d.toLocaleDateString('en-ZA', { month: 'long' }),
        rate: calculateNightlyRate(d),
        season: getSeason(d),
      });
    }

    return NextResponse.json({
      success: true,
      property: {
        id: property.id,
        name: property.name,
        slug: property.slug,
        pricePerNight: property.pricePerNight,
        maxGuests: property.maxGuests,
        bedrooms: property.bedrooms,
        bathrooms: property.bathrooms,
        amenities: property.amenities,
      },
      rates: months,
    });
  } catch (error) {
    console.error('Availability API error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}