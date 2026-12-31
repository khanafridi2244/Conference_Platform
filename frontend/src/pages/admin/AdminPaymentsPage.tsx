import React, { useState, useEffect } from 'react';
import { useAdminRealtime } from '../../context/AdminRealtimeContext';
import {
  CreditCard,
  TrendingUp,
  CheckCircle2,
  Clock,
  XCircle,
  Search,
  RefreshCw,
  Loader2,
  Globe,
} from 'lucide-react';
import { getAdminPayments, getAdminPaymentStats } from '../../services/paymentApi';

export const AdminPaymentsPage: React.FC = () => {
  const [payments, setPayments] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 20, totalPages: 1 });

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const fetchData = async (page = 1, silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [statsRes, paymentsRes] = await Promise.all([
        getAdminPaymentStats(),
        getAdminPayments({
          page,
          limit: 20,
          ...(statusFilter && { status: statusFilter }),
          ...(search && { search }),
          ...(dateFrom && { dateFrom }),
          ...(dateTo && { dateTo }),
        }),
      ]);
      setStats(statsRes);
      setPayments(paymentsRes?.payments || []);
      if (paymentsRes?.pagination) setPagination(paymentsRes.pagination);
    } catch (err) {
      console.error('Failed to fetch admin payments:', err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(1);
  }, [statusFilter, dateFrom, dateTo]);

  useAdminRealtime(() => {
    fetchData(pagination.page || 1, true);
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchData(1);
  };

  const statusBadge = (status: string) => {
    switch (status) {
      case 'SUCCESS':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200"><CheckCircle2 className="w-3 h-3" /> Paid</span>;
      case 'PENDING':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200"><Clock className="w-3 h-3" /> Pending</span>;
      case 'FAILED':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200"><XCircle className="w-3 h-3" /> Failed</span>;
      case 'REFUNDED':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">Refunded</span>;
      default:
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-600">{status}</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#101114]">Platform Payments & Revenue</h1>
          <p className="text-sm text-[#686b82] mt-1">Monitor all ticket transactions, statuses, and organizer revenue across Confera.</p>
        </div>
        <button
          onClick={() => fetchData(pagination.page)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#dedee5] text-sm font-semibold text-[#101114] hover:bg-[#f0f0f5] transition"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* KPI Cards */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-[#dedee5] shadow-sm">
            <div className="flex items-center justify-between text-[#686b82] mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Total Revenue</span>
              <TrendingUp className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-extrabold text-[#101114]">
              NGN {Number(stats.totalRevenue || 0).toLocaleString()}
            </div>
            <p className="text-xs text-emerald-600 mt-1 font-medium">Across all events</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#dedee5] shadow-sm">
            <div className="flex items-center justify-between text-[#686b82] mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Successful</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-extrabold text-[#101114]">{stats.successfulCount || 0}</div>
            <p className="text-xs text-[#9497a9] mt-1">Confirmed paid tickets</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#dedee5] shadow-sm">
            <div className="flex items-center justify-between text-[#686b82] mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Pending</span>
              <Clock className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-2xl font-extrabold text-[#101114]">{stats.pendingCount || 0}</div>
            <p className="text-xs text-[#9497a9] mt-1">Awaiting gateway confirmation</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#dedee5] shadow-sm">
            <div className="flex items-center justify-between text-[#686b82] mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Failed</span>
              <XCircle className="w-4 h-4 text-red-500" />
            </div>
            <div className="text-2xl font-extrabold text-[#101114]">{stats.failedCount || 0}</div>
            <p className="text-xs text-[#9497a9] mt-1">Unsuccessful attempts</p>
          </div>
        </div>
      )}

      {/* Revenue by Event / Organizer */}
      {stats?.revenueByTenant?.length > 0 && (
        <div className="bg-white rounded-2xl border border-[#dedee5] p-5 shadow-sm">
          <h2 className="text-sm font-bold text-[#101114] mb-3">Top Revenue Events</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {stats.revenueByTenant.slice(0, 6).map((item: any) => (
              <div key={item.slug} className="p-3.5 rounded-xl bg-[#fafafc] border border-[#ececf2] flex items-center justify-between">
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#101114] truncate">{item.name}</div>
                  <div className="text-xs text-[#9497a9]">{item.count} paid tickets</div>
                </div>
                <div className="text-sm font-extrabold text-emerald-700 shrink-0">
                  NGN {Number(item.revenue).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filters + Table */}
      <div className="bg-white rounded-2xl border border-[#dedee5] shadow-sm overflow-hidden">
        <div className="p-4 border-b border-[#ececf2] flex flex-wrap gap-3 items-center justify-between">
          <form onSubmit={handleSearch} className="flex flex-wrap gap-2 items-center flex-1">
            <div className="relative min-w-[220px] flex-1 max-w-sm">
              <Search className="w-4 h-4 text-[#9497a9] absolute left-3 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search attendee, email, or reference..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#dedee5] text-sm focus:outline-none focus:ring-2 focus:ring-[#7132f5]"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-[#dedee5] text-sm bg-white"
            >
              <option value="">All Statuses</option>
              <option value="SUCCESS">Paid (Success)</option>
              <option value="PENDING">Pending</option>
              <option value="FAILED">Failed</option>
              <option value="REFUNDED">Refunded</option>
            </select>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="px-3 py-2 rounded-xl border border-[#dedee5] text-sm"
            />
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="px-3 py-2 rounded-xl border border-[#dedee5] text-sm"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#7132f5] text-white text-sm font-semibold hover:bg-[#5f22db] transition"
            >
              Filter
            </button>
          </form>
        </div>

        {loading ? (
          <div className="py-14 flex justify-center">
            <Loader2 className="w-7 h-7 animate-spin text-[#7132f5]" />
          </div>
        ) : payments.length === 0 ? (
          <div className="py-14 text-center text-[#9497a9]">
            <CreditCard className="w-10 h-10 mx-auto mb-3 opacity-50" />
            <p className="text-sm font-medium">No transactions match your filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#fafafc] border-b border-[#ececf2] text-[11px] font-bold uppercase tracking-wider text-[#686b82]">
                  <th className="py-3 px-4">Reference</th>
                  <th className="py-3 px-4">Attendee</th>
                  <th className="py-3 px-4">Event / Website</th>
                  <th className="py-3 px-4">Ticket</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ececf2] text-sm">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-[#fafafc] transition">
                    <td className="py-3 px-4 font-mono text-xs text-[#686b82]">{p.gatewayRef || '—'}</td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#101114]">{p.attendeeName}</div>
                      <div className="text-xs text-[#9497a9]">{p.attendeeEmail}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#101114]">
                        <Globe className="w-3.5 h-3.5 text-[#7132f5]" />
                        {p.tenant?.name || '—'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#686b82]">{p.ticketTier?.name || p.ticketType}</td>
                    <td className="py-3 px-4 font-bold text-[#101114]">
                      {p.currency} {Number(p.totalAmount).toLocaleString()}
                    </td>
                    <td className="py-3 px-4">{statusBadge(p.status)}</td>
                    <td className="py-3 px-4 text-xs text-[#9497a9]">
                      {new Date(p.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPaymentsPage;
