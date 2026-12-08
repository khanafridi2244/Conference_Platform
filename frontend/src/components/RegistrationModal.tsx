import React, { useState, useEffect } from 'react';
import { X, Ticket, CreditCard, CheckCircle2, Loader2, AlertCircle, ExternalLink } from 'lucide-react';
import { getPublicTicketTiers, initiatePayment, TicketTier } from '../services/paymentApi';

interface RegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  slug: string;
  eventName?: string;
}

type Step = 'select-ticket' | 'fill-details' | 'processing' | 'success-free' | 'redirect-paid';

export const RegistrationModal: React.FC<RegistrationModalProps> = ({
  isOpen,
  onClose,
  slug,
  eventName = 'this event',
}) => {
  const [step, setStep] = useState<Step>('select-ticket');
  const [tiers, setTiers] = useState<TicketTier[]>([]);
  const [loadingTiers, setLoadingTiers] = useState(false);
  const [selectedTier, setSelectedTier] = useState<TicketTier | null>(null);
  const [form, setForm] = useState({ attendeeName: '', attendeeEmail: '', attendeePhone: '', attendeeOrg: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successData, setSuccessData] = useState<any>(null);
  const [authUrl, setAuthUrl] = useState('');

  useEffect(() => {
    if (isOpen) {
      setStep('select-ticket');
      setSelectedTier(null);
      setError('');
      setSuccessData(null);
      setForm({ attendeeName: '', attendeeEmail: '', attendeePhone: '', attendeeOrg: '' });
      fetchTiers();
    }
  }, [isOpen, slug]);

  const fetchTiers = async () => {
    setLoadingTiers(true);
    try {
      const data = await getPublicTicketTiers(slug);
      setTiers(data);
      // If only one tier (or no tiers), auto-select it
      if (data.length === 1) setSelectedTier(data[0]);
      if (data.length === 0) setSelectedTier(null); // will use default free ticket
    } catch {
      setTiers([]);
    } finally {
      setLoadingTiers(false);
    }
  };

  const handleSelectTier = (tier: TicketTier | null) => {
    setSelectedTier(tier);
    setStep('fill-details');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!form.attendeeName.trim() || !form.attendeeEmail.trim()) {
      setError('Name and email are required.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.attendeeEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    setStep('processing');

    try {
      const result = await initiatePayment(slug, {
        ...form,
        attendeeName: form.attendeeName.trim(),
        attendeeEmail: form.attendeeEmail.trim(),
        ticketTierId: selectedTier?.id,
      });

      if (result.type === 'free') {
        setSuccessData(result.registration);
        setStep('success-free');
      } else {
        // Paid: redirect to Paystack hosted page
        setAuthUrl(result.authorizationUrl || '');
        setStep('redirect-paid');
        // Auto-redirect after 2 seconds
        if (result.authorizationUrl) {
          setTimeout(() => { window.location.href = result.authorizationUrl!; }, 2000);
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
      setStep('fill-details');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const selectedPrice = selectedTier ? Number(selectedTier.price) : 0;
  const isFree = !selectedTier || selectedTier.isFree || selectedPrice === 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}>
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Register for Event</h2>
            <p className="text-sm text-gray-500 mt-0.5">{eventName}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-6">
          {/* ── STEP: Select Ticket ───────────────────────────────────────── */}
          {step === 'select-ticket' && (
            <div>
              <h3 className="font-semibold text-gray-800 mb-4">Choose Your Ticket</h3>
              {loadingTiers ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
                </div>
              ) : tiers.length === 0 ? (
                // No tiers configured — use default free registration
                <div
                  className="border-2 border-blue-500 bg-blue-50 rounded-xl p-4 cursor-pointer hover:bg-blue-100 transition-colors"
                  onClick={() => handleSelectTier(null)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Ticket className="w-6 h-6 text-blue-600" />
                      <div>
                        <div className="font-semibold text-gray-800">Standard Ticket</div>
                        <div className="text-sm text-gray-500">General admission</div>
                      </div>
                    </div>
                    <span className="text-green-600 font-bold text-lg">Free</span>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {tiers.map((tier) => {
                    const isTierFree = tier.isFree || Number(tier.price) === 0;
                    const isSoldOut = tier.capacity !== null && tier.sold >= (tier.capacity ?? 0);
                    return (
                      <div
                        key={tier.id}
                        onClick={() => !isSoldOut && handleSelectTier(tier)}
                        className={`border-2 rounded-xl p-4 transition-all ${
                          isSoldOut
                            ? 'border-gray-200 bg-gray-50 opacity-60 cursor-not-allowed'
                            : 'border-gray-200 hover:border-blue-500 hover:bg-blue-50 cursor-pointer'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            {isFree ? (
                              <Ticket className="w-6 h-6 text-green-600" />
                            ) : (
                              <CreditCard className="w-6 h-6 text-blue-600" />
                            )}
                            <div>
                              <div className="font-semibold text-gray-800">{tier.name}</div>
                              {tier.description && (
                                <div className="text-sm text-gray-500">{tier.description}</div>
                              )}
                              {isSoldOut && (
                                <div className="text-xs text-red-500 font-medium">Sold Out</div>
                              )}
                              {tier.capacity && !isSoldOut && (
                                <div className="text-xs text-gray-400">
                                  {tier.capacity - tier.sold} left
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="text-right">
                            {isTierFree ? (
                              <span className="text-green-600 font-bold text-lg">Free</span>
                            ) : (
                              <span className="text-blue-700 font-bold text-lg">
                                {tier.currency} {Number(tier.price).toLocaleString()}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ── STEP: Fill Details ────────────────────────────────────────── */}
          {step === 'fill-details' && (
            <form onSubmit={handleSubmit}>
              {selectedTier && (
                <div className="mb-5 p-3 bg-blue-50 border border-blue-200 rounded-lg flex items-center gap-3">
                  {isFree ? <Ticket className="w-5 h-5 text-green-600 shrink-0" /> : <CreditCard className="w-5 h-5 text-blue-600 shrink-0" />}
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-gray-800 text-sm">{selectedTier.name}</div>
                    <div className="text-sm text-gray-500">
                      {isFree ? 'Free' : `${selectedTier.currency} ${Number(selectedTier.price).toLocaleString()}`}
                    </div>
                  </div>
                  <button type="button" onClick={() => setStep('select-ticket')} className="text-xs text-blue-600 hover:underline shrink-0">
                    Change
                  </button>
                </div>
              )}

              {error && (
                <div className="mb-4 flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg p-3">
                  <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Name <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    value={form.attendeeName}
                    onChange={(e) => setForm((f) => ({ ...f, attendeeName: e.target.value }))}
                    placeholder="John Doe"
                    required
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email Address <span className="text-red-500">*</span></label>
                  <input
                    type="email"
                    value={form.attendeeEmail}
                    onChange={(e) => setForm((f) => ({ ...f, attendeeEmail: e.target.value }))}
                    placeholder="john@example.com"
                    required
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    value={form.attendeePhone}
                    onChange={(e) => setForm((f) => ({ ...f, attendeePhone: e.target.value }))}
                    placeholder="+234 801 234 5678"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Organization</label>
                  <input
                    type="text"
                    value={form.attendeeOrg}
                    onChange={(e) => setForm((f) => ({ ...f, attendeeOrg: e.target.value }))}
                    placeholder="Company / School / Institution"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Summary */}
              {!isFree && selectedTier && (
                <div className="mt-5 p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">{selectedTier.name} × 1</span>
                    <span className="font-medium">{selectedTier.currency} {Number(selectedTier.price).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between font-bold mt-2 pt-2 border-t border-gray-200">
                    <span>Total</span>
                    <span className="text-blue-700">{selectedTier.currency} {Number(selectedTier.price).toLocaleString()}</span>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-5 w-full flex items-center justify-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Processing…</>
                ) : isFree ? (
                  <><Ticket className="w-4 h-4" /> Confirm Free Registration</>
                ) : (
                  <><CreditCard className="w-4 h-4" /> Pay {selectedTier?.currency} {Number(selectedTier?.price || 0).toLocaleString()}</>
                )}
              </button>
            </form>
          )}

          {/* ── STEP: Processing ─────────────────────────────────────────── */}
          {step === 'processing' && (
            <div className="text-center py-8">
              <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
              <h3 className="font-semibold text-gray-800 text-lg">Processing…</h3>
              <p className="text-gray-500 mt-2">Please wait a moment.</p>
            </div>
          )}

          {/* ── STEP: Success (Free Ticket) ───────────────────────────────── */}
          {step === 'success-free' && successData && (
            <div className="text-center py-4">
              <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h3 className="font-bold text-gray-900 text-xl mb-2">You're Registered! 🎉</h3>
              <p className="text-gray-500 mb-6">A confirmation email has been sent to <strong>{successData.attendeeEmail}</strong>.</p>
              <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-left space-y-2 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Name</span>
                  <span className="font-medium text-gray-800">{successData.attendeeName}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Ticket Code</span>
                  <span className="font-mono font-bold text-green-700">{successData.ticketCode}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Status</span>
                  <span className="text-green-600 font-medium">✓ Confirmed</span>
                </div>
              </div>
              <button onClick={onClose} className="w-full bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors">
                Done
              </button>
            </div>
          )}

          {/* ── STEP: Redirect to Paystack ────────────────────────────────── */}
          {step === 'redirect-paid' && (
            <div className="text-center py-6">
              <CreditCard className="w-14 h-14 text-blue-600 mx-auto mb-4" />
              <h3 className="font-bold text-gray-900 text-xl mb-2">Redirecting to Payment…</h3>
              <p className="text-gray-500 mb-6">You'll be securely redirected to Paystack to complete your payment.</p>
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-4" />
              {authUrl && (
                <a
                  href={authUrl}
                  className="inline-flex items-center gap-2 text-blue-600 hover:underline text-sm"
                >
                  <ExternalLink className="w-4 h-4" />
                  Click here if not redirected automatically
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RegistrationModal;
