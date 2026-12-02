'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookingId: string;
  amount: number;
  customerEmail: string;
  customerFirstName: string;
  customerLastName: string;
  onSuccess?: () => void;
}

export function PaymentModal({
  isOpen,
  onClose,
  bookingId,
  amount,
  customerEmail,
  customerFirstName,
  customerLastName,
  onSuccess,
}: PaymentModalProps) {
  const [environment, setEnvironment] = useState<'sandbox' | 'production'>('sandbox');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paymentUrl, setPaymentUrl] = useState<string | null>(null);
  const [showIframe, setShowIframe] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetch('/api/settings/payment-environment')
        .then(res => res.json())
        .then(data => setEnvironment(data.environment || 'sandbox'))
        .catch(() => setEnvironment('sandbox'));
    }
  }, [isOpen]);

  const handleInitiatePayment = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/payments/ozow/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId,
          customerEmail,
          customerFirstName,
          customerLastName,
        }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Payment initiation failed');
      }

      setPaymentUrl(data.paymentUrl);
      setShowIframe(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to initiate payment');
    } finally {
      setLoading(false);
    }
  };

  const handleManualVerify = async (status: 'Complete' | 'Failed') => {
    if (environment !== 'sandbox') return;

    setLoading(true);
    try {
      const response = await fetch('/api/payments/ozow/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId,
          transactionId: paymentUrl?.split('=').pop() || '',
          status,
        }),
      });

      const data = await response.json();
      if (data.success) {
        // Redirect to confirm page after successful verification
        window.location.href = `/booking/confirm/${bookingId}`;
      } else {
        setError(data.error || 'Manual verification failed');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-lg bg-white rounded-2xl shadow-xl overflow-hidden"
          onClick={e => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-100">
            <h2 className="text-xl font-display font-medium text-gray-950">Payment</h2>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
              aria-label="Close payment modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Sandbox Notice */}
          {environment === 'sandbox' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="bg-gold-50 border-b border-gold-200 p-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gold-100 flex items-center justify-center">
                  <svg className="w-5 h-5 text-gold-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-medium text-gold-800">Sandbox Mode Active</p>
                  <p className="text-sm text-gold-700">
                    Payments are simulated. Use the test buttons below to verify the flow.
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* Amount Summary */}
            <div className="bg-gray-50 rounded-xl p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-gray-600">Booking Total</span>
                <span className="text-lg font-semibold text-gray-900">R{amount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center text-sm text-gray-500">
                <span>Environment</span>
                <span className="font-medium capitalize">{environment}</span>
              </div>
            </div>

            {/* Error */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 text-sm"
              >
                {error}
              </motion.div>
            )}

            {/* Payment Iframe or Initiate Button */}
            <AnimatePresence mode="wait">
              {showIframe && paymentUrl ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="space-y-4"
                >
                  <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                    <iframe
                      src={paymentUrl}
                      className="w-full h-[500px] border-0"
                      title="Ozow Payment"
                      sandbox="allow-forms allow-scripts allow-same-origin allow-popups allow-top-navigation-by-user-activation"
                    />
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => { setShowIframe(false); setPaymentUrl(null); }}
                      className="flex-1 btn-secondary"
                    >
                      Cancel Payment
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.button
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  onClick={handleInitiatePayment}
                  disabled={loading}
                  className="w-full btn-primary py-4 text-lg"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Initiating...
                    </span>
                  ) : (
                    'Proceed to Payment'
                  )}
                </motion.button>
              )}
            </AnimatePresence>

            {/* Sandbox Manual Verify Buttons */}
            {environment === 'sandbox' && !showIframe && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="pt-4 border-t border-gray-100 space-y-3"
              >
                <p className="text-sm text-gray-500 text-center">Testing Tools (Sandbox Only)</p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => handleManualVerify('Complete')}
                    disabled={loading}
                    className="btn-gold text-sm py-3"
                  >
                    Simulate Success
                  </button>
                  <button
                    onClick={() => handleManualVerify('Failed')}
                    disabled={loading}
                    className="btn-secondary text-sm py-3"
                  >
                    Simulate Failure
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}