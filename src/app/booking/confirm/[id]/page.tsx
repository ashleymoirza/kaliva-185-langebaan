'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Check, Loader2, ArrowRight, UserPlus, LogIn } from 'lucide-react';
import { useParams } from 'next/navigation';

interface BookingData {
  id: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  totalPrice: number;
  status: string;
  paymentStatus: string;
  property: {
    name: string;
    slug: string;
  };
}

export default function BookingConfirmPage() {
  const params = useParams<{ id: string }>();
  const [booking, setBooking] = useState<BookingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBooking = async () => {
      try {
        const response = await fetch(`/api/booking-confirm/${params.id}`);
        const data = await response.json();
        if (!data.success) {
          throw new Error(data.error || 'Booking not found');
        }
        setBooking(data.booking);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load booking');
      } finally {
        setLoading(false);
      }
    };
    fetchBooking();
  }, [params.id]);

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="flex items-center gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-primary-600" />
          <p className="text-gray-600">Loading your booking...</p>
        </div>
      </main>
    );
  }

  if (error || !booking) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="max-w-md mx-auto text-center p-8">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10" strokeWidth="2" />
              <line x1="8" y1="8" x2="16" y2="16" strokeWidth="2" />
            </svg>
          </div>
          <h1 className="text-2xl font-display font-medium text-gray-950 mb-2">Booking Not Found</h1>
          <p className="text-gray-600 mb-6">{error || 'We could not find your booking. Please check the link and try again.'}</p>
          <Link href="/" className="btn-primary px-6 py-3">Return Home</Link>
        </div>
      </main>
    );
  }

  const checkIn = new Date(booking.checkIn);
  const checkOut = new Date(booking.checkOut);
  const nights = Math.max(1, Math.round((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24)));

  return (
    <main className="min-h-screen bg-cream-50">
      {/* Success Banner */}
      <section className="bg-green-600 text-white py-12">
        <div className="container-main text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-3 mb-4"
          >
            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
              <Check className="w-6 h-6 text-white" />
            </div>
          </motion.div>
          <h1 className="text-3xl sm:text-4xl font-display font-light mb-2">Payment Successful!</h1>
          <p className="text-lg text-white/80">
            Your booking has been received and your payment is confirmed.
          </p>
        </div>
      </section>

      {/* Booking Details */}
      <section className="section bg-white">
        <div className="container-main max-w-2xl">
          <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
            {/* Header */}
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-xl font-display font-medium text-gray-950">Booking Summary</h2>
              <p className="text-sm text-gray-500">Reference: {booking.id}</p>
            </div>

            {/* Details */}
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-xs text-gray-500 uppercase tracking-wider">Property</p>
                  <p className="text-lg font-medium text-gray-900">{booking.property.name}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-xs text-gray-500 uppercase tracking-wider">Status</p>
                  <span className="inline-block px-3 py-1 rounded-full bg-gold-100 text-gold-800 text-sm font-medium">
                    Awaiting Confirmation
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-xs text-gray-500 uppercase tracking-wider">Check-In</p>
                  <p className="text-base font-medium text-gray-900">
                    {checkIn.toLocaleDateString('en-ZA', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })}
                  </p>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-xs text-gray-500 uppercase tracking-wider">Check-Out</p>
                  <p className="text-base font-medium text-gray-900">
                    {checkOut.toLocaleDateString('en-ZA', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-xs text-gray-500 uppercase tracking-wider">Guests</p>
                  <p className="text-lg font-medium text-gray-900">{booking.guests}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-xs text-gray-500 uppercase tracking-wider">Nights</p>
                  <p className="text-lg font-medium text-gray-900">{nights}</p>
                </div>
              </div>

              <div className="p-4 bg-primary-50 rounded-xl">
                <div className="flex justify-between items-center">
                  <p className="text-sm text-gray-600">Total Paid</p>
                  <p className="text-xl font-semibold text-gray-900">
                    R{booking.totalPrice.toLocaleString('en-ZA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Create Account / Login Callout */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border border-primary-200 rounded-2xl shadow-sm p-8 text-center mt-8"
          >
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary-100 flex items-center justify-center">
              <UserPlus className="w-8 h-8 text-primary-700" />
            </div>
            <h2 className="text-2xl font-display font-medium text-gray-950 mb-2">
              Create an Account to Receive Your Confirmation
            </h2>
            <p className="text-gray-600 max-w-lg mx-auto mb-6">
              Payment Successful! Please create an account or login to receive your confirmation
              and manage your booking. Your booking details will be linked to your account.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href={`/auth/register?bookingId=${booking.id}`}
                className="btn-primary text-lg px-8 py-4 inline-flex items-center gap-2"
              >
                <LogIn className="w-5 h-5" />
                Create Account
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                href={`/auth/login?bookingId=${booking.id}`}
                className="btn-outline text-lg px-8 py-4 inline-flex items-center gap-2"
              >
                <LogIn className="w-5 h-5" />
                Log In
              </Link>
            </div>
          </motion.div>

          {/* Help */}
          <div className="text-center mt-8">
            <p className="text-sm text-gray-500">
              Have questions? <Link href="/contact" className="text-primary-700 underline">Contact us</Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}