import React, { useState, useEffect } from 'react';
import {
  CreditCard,
  DollarSign,
  Plus,
  Trash2,
  Loader2,
  CheckCircle2,
  Clock,
  XCircle,
  Search,
  RefreshCw,
  Ticket,
  Eye,
  X,
  TrendingUp,
} from 'lucide-react';
import {
  getTicketTiers,
  createTicketTier,
  updateTicketTier,
  deleteTicketTier,
  getTenantPayments,
  getTenantPaymentStats,
  getTenantPaymentById,
  TicketTier,
} from '../services/paymentApi';

interface OrganizerPaymentsTabProps {
  tenantId: string;
}

export const OrganizerPaymentsTab: React.FC<OrganizerPaymentsTabProps> = ({ tenantId }) => {
  const [subTab, setSubTab] = useState<'overview' | 'tiers' | 'transactions'>('overview');
  const [tiers, setTiers] = useState<TicketTier[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // New Tier Modal/Form
  const [showTierForm, setShowTierForm] = useState(false);
  const [tierForm, setTierForm] = useState({
    name: '',
    description: '',
    price: '0',
    currency: 'NGN',
    capacity: '',
  });
  const [savingTier, setSavingTier] = useState(false);
  const [tierError, setTierError] = useState('');

  // Payment Detail Modal
  const [selectedPayment, setSelectedPayment] = useState<any>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [tiersData, statsData, paymentsData] = await Promise.all([
        getTicketTiers(tenantId),
        getTenantPaymentStats(tenantId),
        getTenantPayments(tenantId, {
          ...(statusFilter && { status: statusFilter }),
          ...(searchQuery && { search: searchQuery }),
          ...(dateFrom && { dateFrom }),
          ...(dateTo && { dateTo }),
        }),
      ]);
      setTiers(tiersData || []);
      setStats(statsData || null);
      setPayments(paymentsData?.payments || []);
    } catch (err) {
      console.error('Failed to load payment data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (tenantId) loadAll();
  }, [tenantId, statusFilter, dateFrom, dateTo]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadAll();
  };

  const handleCreateTier = async (e: React.FormEvent) => {
    e.preventDefault();
    setTierError('');
    if (!tierForm.name.trim()) {
      setTierError('Tier name is required.');
      return;
    }
    setSavingTier(true);
    try {
      await createTicketTier(tenantId, {
        name: tierForm.name.trim(),
        description: tierForm.description.trim() || undefined,
        price: Number(tierForm.price) || 0,
        currency: tierForm.currency,
        capacity: tierForm.capacity ? Number(tierForm.capacity) : undefined,
      });
      setTierForm({ name: '', description: '', price: '0', currency: 'NGN', capacity: '' });
      setShowTierForm(false);
      await loadAll();
    } catch (err: any) {
      setTierError(err.response?.data?.message || 'Failed to create ticket tier.');
    } finally {
      setSavingTier(false);
    }
  };

  const handleToggleTierActive = async (tier: any) => {
    try {
      await updateTicketTier(tenantId, tier.id, { isActive: !tier.isActive } as any);
      await loadAll();
    } catch (err) {
      console.error('Failed to update tier:', err);
    }
  };

  const handleDeleteTier = async (tierId: string) => {
    if (!window.confirm('Delete this ticket tier? Existing payments will remain in history.')) return;
    try {
      await deleteTicketTier(tenantId, tierId);
      await loadAll();
    } catch (err) {
      console.error('Failed to delete tier:', err);
    }
  };

  const handleViewDetail = async (paymentId: string) => {
    setLoadingDetail(true);
    try {
      const detail = await getTenantPaymentById(tenantId, paymentId);
      setSelectedPayment(detail);
    } catch (err) {
      console.error('Failed to load payment detail:', err);
    } finally {
      setLoadingDetail(false);
    }
  };

  const statusBadge = (status: string) => {
    switch (status) {
      case 'SUCCESS':
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200"><CheckCircle2 className="w-3 h-3" /> Paid</span>;
      case 'PENDING':
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200"><Clock className="w-3 h-3" /> Pending</span>;
      case 'FAILED':
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-red-50 text-red-700 border border-red-200"><XCircle className="w-3 h-3" /> Failed</span>;
      case 'REFUNDED':
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-purple-50 text-purple-700 border border-purple-200">Refunded</span>;
      default:
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-gray-100 text-gray-600">{status}</span>;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-[#101114]">Payments & Ticket Tiers</h3>
          <p className="text-xs text-[#9497a9]">Configure paid/free ticket tiers and track event revenue.</p>
        </div>
        <button
          onClick={loadAll}
          className="p-1.5 rounded-lg border border-[#dedee5] hover:bg-[#f0f0f5] text-[#686b82] transition"
          title="Refresh"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Sub-navigation */}
      <div className="flex gap-1 p-1 bg-[#f0f0f5] rounded-xl">
        {[
          { id: 'overview', label: 'Revenue' },
          { id: 'tiers', label: `Ticket Tiers (${tiers.length})` },
          { id: 'transactions', label: `Transactions (${payments.length})` },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setSubTab(item.id as any)}
            className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-semibold transition ${
              subTab === item.id
                ? 'bg-white text-[#7132f5] shadow-sm'
                : 'text-[#686b82] hover:text-[#101114]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading && !stats ? (
        <div className="flex items-center justify-center py-10">
          <Loader2 className="w-6 h-6 text-[#7132f5] animate-spin" />
        </div>
      ) : (
        <>
          {/* 1. OVERVIEW / REVENUE */}
          {subTab === 'overview' && stats && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200">
                  <div className="flex items-center justify-between text-emerald-700 mb-1">
                    <span className="text-[11px] font-semibold">Total Revenue</span>
                    <TrendingUp className="w-3.5 h-3.5" />
                  </div>
                  <div className="text-lg font-extrabold text-emerald-900">
                    NGN {Number(stats.totalRevenue || 0).toLocaleString()}
                  </div>
                  <div className="text-[10px] text-emerald-700 mt-0.5">
                    {stats.successfulCount} successful payments
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200">
                  <div className="flex items-center justify-between text-amber-700 mb-1">
                    <span className="text-[11px] font-semibold">Pending</span>
                    <Clock className="w-3.5 h-3.5" />
                  </div>
                  <div className="text-lg font-extrabold text-amber-900">
                    NGN {Number(stats.pendingRevenue || 0).toLocaleString()}
                  </div>
                  <div className="text-[10px] text-amber-700 mt-0.5">
                    {stats.pendingCount} pending · {stats.failedCount} failed
                  </div>
                </div>
              </div>

              {/* Ticket Tier Revenue Breakdown */}
              <div className="p-3.5 rounded-xl bg-[#fafafc] border border-[#dedee5]">
                <h4 className="text-xs font-bold text-[#101114] mb-2.5">Revenue by Ticket Tier</h4>
                {stats.ticketTiers?.length > 0 ? (
                  <div className="space-y-2">
                    {stats.ticketTiers.map((t: any) => (
                      <div key={t.id} className="flex items-center justify-between text-xs py-1.5 border-b border-[#ececf2] last:border-0">
                        <div>
                          <div className="font-semibold text-[#101114]">{t.name}</div>
                          <div className="text-[10px] text-[#9497a9]">
                            {t.sold} sold{t.capacity ? ` / ${t.capacity}` : ''} · {Number(t.price) === 0 ? 'Free' : `NGN ${Number(t.price).toLocaleString()}`}
                          </div>
                        </div>
                        <div className="font-bold text-[#101114]">
                          NGN {Number(t.revenue || 0).toLocaleString()}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#9497a9]">No ticket tiers created yet. Add one in the Ticket Tiers tab.</p>
                )}
              </div>
            </div>
          )}

          {/* 2. TICKET TIERS MANAGEMENT */}
          {subTab === 'tiers' && (
            <div className="space-y-3">
              <button
                onClick={() => setShowTierForm(!showTierForm)}
                className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#7132f5] text-white text-xs font-semibold hover:bg-[#5f22db] transition"
              >
                <Plus className="w-3.5 h-3.5" />
                {showTierForm ? 'Cancel' : 'Add Ticket Tier'}
              </button>

              {showTierForm && (
                <form onSubmit={handleCreateTier} className="p-3.5 rounded-xl bg-[#f5f0ff]/60 border border-[#7132f5]/30 space-y-2.5">
                  {tierError && <div className="text-xs text-red-600 font-medium">{tierError}</div>}
                  <div>
                    <label className="block text-[11px] font-semibold text-[#686b82] mb-1">Tier Name *</label>
                    <input
                      type="text"
                      value={tierForm.name}
                      onChange={(e) => setTierForm({ ...tierForm, name: e.target.value })}
                      placeholder="e.g. Early Bird, VIP Pass, Free General"
                      className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#dedee5] text-xs"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#686b82] mb-1">Description</label>
                    <input
                      type="text"
                      value={tierForm.description}
                      onChange={(e) => setTierForm({ ...tierForm, description: e.target.value })}
                      placeholder="Access to all keynotes & lunch"
                      className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#dedee5] text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#686b82] mb-1">Price (0 = Free)</label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={tierForm.price}
                        onChange={(e) => setTierForm({ ...tierForm, price: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#dedee5] text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#686b82] mb-1">Currency</label>
                      <select
                        value={tierForm.currency}
                        onChange={(e) => setTierForm({ ...tierForm, currency: e.target.value })}
                        className="w-full px-2 py-1.5 rounded-lg bg-white border border-[#dedee5] text-xs"
                      >
                        <option value="NGN">NGN</option>
                        <option value="USD">USD</option>
                        <option value="GHS">GHS</option>
                        <option value="KES">KES</option>
                        <option value="ZAR">ZAR</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#686b82] mb-1">Capacity</label>
                      <input
                        type="number"
                        min="1"
                        value={tierForm.capacity}
                        onChange={(e) => setTierForm({ ...tierForm, capacity: e.target.value })}
                        placeholder="Unlimited"
                        className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#dedee5] text-xs"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={savingTier}
                    className="w-full py-2 rounded-lg bg-[#101114] text-white text-xs font-semibold hover:bg-[#262935] transition disabled:opacity-50"
                  >
                    {savingTier ? 'Saving...' : 'Create Ticket Tier'}
                  </button>
                </form>
              )}

              {tiers.length === 0 ? (
                <div className="text-center py-6 bg-[#fafafc] rounded-xl border border-dashed border-[#dedee5]">
                  <Ticket className="w-7 h-7 text-[#9497a9] mx-auto mb-2" />
                  <p className="text-xs text-[#686b82] font-medium">No ticket tiers yet</p>
                  <p className="text-[11px] text-[#9497a9]">Create paid or free ticket tiers for attendees.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {tiers.map((tier: any) => (
                    <div key={tier.id} className="p-3 rounded-xl bg-white border border-[#dedee5] flex items-center justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[#101114] truncate">{tier.name}</span>
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            tier.isFree || Number(tier.price) === 0
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-blue-50 text-blue-700'
                          }`}>
                            {tier.isFree || Number(tier.price) === 0 ? 'FREE' : `${tier.currency} ${Number(tier.price).toLocaleString()}`}
                          </span>
                        </div>
                        {tier.description && <p className="text-[11px] text-[#9497a9] truncate mt-0.5">{tier.description}</p>}
                        <p className="text-[10px] text-[#686b82] mt-1">
                          Sold: {tier.sold}{tier.capacity ? ` / ${tier.capacity}` : ' (Unlimited)'}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => handleToggleTierActive(tier)}
                          className={`px-2 py-1 rounded text-[10px] font-semibold border ${
                            tier.isActive !== false
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                              : 'bg-gray-100 border-gray-200 text-gray-500'
                          }`}
                        >
                          {tier.isActive !== false ? 'Active' : 'Paused'}
                        </button>
                        <button
                          onClick={() => handleDeleteTier(tier.id)}
                          className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition"
                          title="Delete tier"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 3. TRANSACTIONS HISTORY */}
          {subTab === 'transactions' && (
            <div className="space-y-3">
              {/* Filters */}
              <form onSubmit={handleSearchSubmit} className="space-y-2">
                <div className="flex gap-1.5">
                  <div className="relative flex-1">
                    <Search className="w-3.5 h-3.5 text-[#9497a9] absolute left-2.5 top-2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Name, email, or ref..."
                      className="w-full pl-8 pr-2.5 py-1.5 rounded-lg bg-white border border-[#dedee5] text-xs"
                    />
                  </div>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-2 py-1.5 rounded-lg bg-white border border-[#dedee5] text-xs"
                  >
                    <option value="">All Status</option>
                    <option value="SUCCESS">Paid</option>
                    <option value="PENDING">Pending</option>
                    <option value="FAILED">Failed</option>
                    <option value="REFUNDED">Refunded</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="px-2 py-1 rounded-lg bg-white border border-[#dedee5] text-[11px]"
                    title="From date"
                  />
                  <input
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="px-2 py-1 rounded-lg bg-white border border-[#dedee5] text-[11px]"
                    title="To date"
                  />
                </div>
              </form>

              {payments.length === 0 ? (
                <div className="text-center py-6 bg-[#fafafc] rounded-xl border border-dashed border-[#dedee5]">
                  <CreditCard className="w-7 h-7 text-[#9497a9] mx-auto mb-2" />
                  <p className="text-xs text-[#686b82]">No transactions found.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {payments.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => handleViewDetail(p.id)}
                      className="p-3 rounded-xl bg-white border border-[#dedee5] hover:border-[#7132f5] cursor-pointer transition space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#101114] truncate">{p.attendeeName}</span>
                        {statusBadge(p.status)}
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-[#686b82]">
                        <span className="truncate">{p.attendeeEmail}</span>
                        <span className="font-bold text-[#101114] shrink-0">
                          {p.currency} {Number(p.totalAmount).toLocaleString()}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-[#9497a9]">
                        <span className="font-mono">{p.gatewayRef || '—'}</span>
                        <span className="flex items-center gap-1 text-[#7132f5]">
                          <Eye className="w-3 h-3" /> Details
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Payment Detail Modal */}
      {(selectedPayment || loadingDetail) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h4 className="font-bold text-sm text-[#101114]">Payment Details</h4>
              <button onClick={() => setSelectedPayment(null)} className="p-1 hover:bg-gray-100 rounded-lg">
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>
            {loadingDetail ? (
              <div className="py-8 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-[#7132f5]" /></div>
            ) : selectedPayment?.payment && (
              <div className="space-y-2 text-xs">
                <div className="flex justify-between"><span className="text-gray-500">Attendee</span><span className="font-semibold">{selectedPayment.payment.attendeeName}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Email</span><span>{selectedPayment.payment.attendeeEmail}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Amount</span><span className="font-bold">{selectedPayment.payment.currency} {Number(selectedPayment.payment.totalAmount).toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Status</span>{statusBadge(selectedPayment.payment.status)}</div>
                <div className="flex justify-between"><span className="text-gray-500">Gateway Ref</span><span className="font-mono">{selectedPayment.payment.gatewayRef}</span></div>
                {selectedPayment.registration && (
                  <div className="flex justify-between"><span className="text-gray-500">Ticket Code</span><span className="font-mono font-bold text-emerald-700">{selectedPayment.registration.ticketCode}</span></div>
                )}
                <div className="flex justify-between"><span className="text-gray-500">Created</span><span>{new Date(selectedPayment.payment.createdAt).toLocaleString()}</span></div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default OrganizerPaymentsTab;
