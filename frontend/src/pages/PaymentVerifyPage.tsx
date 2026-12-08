import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { CheckCircle2, XCircle, Loader2, Ticket, ArrowLeft, RefreshCw } from 'lucide-react';
import { api } from '../services/api';
import {
  TicketPassCard,
  TicketPassData,
  TicketActionButtons,
  PrintableTicketContainer,
} from '../components/tickets/TicketPassCard';

// ─── Payment Verification Page ───────────────────────────────────────────────
// Rendered when Paystack redirects the user back after payment.
// URL: /payment/verify?reference=EVT-xxx&slug=my-event
export const PaymentVerifyPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const reference = searchParams.get('reference');
  const slug = searchParams.get('slug') || '';

  const [status, setStatus] = useState<'loading' | 'success' | 'failed' | 'cancelled' | 'error'>('loading');
  const [data, setData] = useState<{ payment?: any; registration?: any }>({});
  const [errorMsg, setErrorMsg] = useState('');
  const ticketCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!reference) {
      setStatus('error');
      setErrorMsg('No payment reference found in URL.');
      return;
    }
    verifyPayment();
  }, [reference]);

  const verifyPayment = async () => {
    setStatus('loading');
    try {
      const res = await api.post(`/sites/${slug}/pay/verify`, { reference });
      const result = res.data.data;
      setData(result);
      if (result.status === 'SUCCESS') setStatus('success');
      else if (result.status === 'FAILED') setStatus('failed');
      else if (result.status === 'CANCELLED') setStatus('cancelled');
      else setStatus('error');
    } catch (err: any) {
      setStatus('error');
      setErrorMsg(err.response?.data?.message || 'Could not verify payment. Please contact support.');
    }
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-800">Verifying your payment…</h2>
          <p className="text-gray-500 mt-2">Please wait — this takes just a moment.</p>
        </div>
      </div>
    );
  }

  if (status === 'success' && data.registration) {
    const passData: TicketPassData = {
      ticketCode: data.registration.ticketCode,
      ticketType: data.registration.ticketType || 'STANDARD',
      attendeeName: data.registration.attendeeName,
      attendeeEmail: data.registration.attendeeEmail,
      attendeeOrg: data.registration.attendeeOrg || undefined,
      status: data.registration.status || 'CONFIRMED',
      conferenceName: slug ? slug.replace(/-/g, ' ').toUpperCase() : 'Confera Event',
      dateStr: 'Confirmed Pass',
      timeStr: 'Full Event Access',
      venueStr: 'Official Conference Venue',
      amountPaid: data.payment?.totalAmount,
    };

    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-50 p-4 py-10">
        <PrintableTicketContainer ticket={passData} />
        <div className="max-w-2xl w-full bg-white rounded-3xl shadow-xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-green-500 to-emerald-500 p-6 sm:p-8 text-center text-white">
            <CheckCircle2 className="w-14 h-14 mx-auto mb-3" />
            <h1 className="text-2xl font-bold">Payment Successful!</h1>
            <p className="mt-1 opacity-90 text-sm">Your registration is confirmed.</p>
          </div>

          {/* Ticket */}
          <div className="p-5 sm:p-7 space-y-5">
            <TicketPassCard ref={ticketCardRef} ticket={passData} />

            <p className="text-xs sm:text-sm text-gray-500 text-center">
              You can also retrieve this ticket anytime at{' '}
              <Link
                to={slug ? `/sites/${slug}/find-my-ticket` : '/find-my-ticket'}
                className="text-[#f97316] font-semibold hover:underline"
              >
                Find My Ticket
              </Link>{' '}
              using <strong>{data.registration.attendeeEmail}</strong>.
            </p>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-gray-100">
              <TicketActionButtons ticket={passData} cardRef={ticketCardRef} />
              {slug && (
                <Link
                  to={`/sites/${slug}`}
                  className="inline-flex items-center justify-center gap-2 border border-gray-300 text-gray-700 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold hover:bg-gray-50 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Event
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (status === 'failed' || status === 'cancelled') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-rose-50 p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-red-500 to-rose-500 p-8 text-center text-white">
            <XCircle className="w-16 h-16 mx-auto mb-4" />
            <h1 className="text-2xl font-bold">
              {status === 'cancelled' ? 'Payment Cancelled' : 'Payment Failed'}
            </h1>
            <p className="mt-2 opacity-90">
              {status === 'cancelled'
                ? 'You cancelled the payment. No charge was made.'
                : 'The payment was not successful. Please try again.'}
            </p>
          </div>
          <div className="p-6 text-center">
            <p className="text-gray-500 mb-6">
              Reference: <span className="font-mono text-gray-700">{reference}</span>
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              {slug && (
                <Link
                  to={`/sites/${slug}`}
                  className="flex-1 flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  Try Again
                </Link>
              )}
              <button
                onClick={() => navigate('/')}
                className="flex-1 flex items-center justify-center gap-2 border border-gray-300 text-gray-700 px-4 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Go Home
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
        <XCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h1 className="text-xl font-bold text-gray-800">Something went wrong</h1>
        <p className="text-gray-500 mt-2">{errorMsg || 'Could not verify your payment.'}</p>
        <div className="mt-6 flex gap-3">
          <button
            onClick={verifyPayment}
            className="flex-1 flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Retry Verification
          </button>
          <button
            onClick={() => navigate('/')}
            className="flex-1 flex items-center justify-center gap-2 border border-gray-300 text-gray-700 px-4 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Go Home
          </button>
        </div>
      </div>
    </div>
  );
};

// Helper component
const Row: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div className="flex justify-between items-center py-1.5 border-b border-green-100 last:border-0">
    <span className="text-sm text-gray-500">{label}</span>
    <span className="text-sm font-medium text-gray-800">{value}</span>
  </div>
);

export default PaymentVerifyPage;
