import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Filter,
  CheckCircle,
  XCircle,
  AlertTriangle,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Calendar,
  Globe,
  Mail,
  Phone,
  Shield,
  Activity,
  X,
  RefreshCw,
} from 'lucide-react';
import { adminApi, Pagination } from '../../services/adminApi';
import { useAdminRealtime } from '../../context/AdminRealtimeContext';
import { StatusBadge, ConfirmModal, AdminSkeleton, EmptyState } from '../../components/admin/AdminComponents';

export const AdminOrganizersPage: React.FC = () => {
  const [organizers, setOrganizers] = useState<any[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ total: 0, page: 1, limit: 10, totalPages: 1 });
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // Drawer / Details modal state
  const [selectedOrganizer, setSelectedOrganizer] = useState<any | null>(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);

  // Confirmation Modal state
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    targetStatus: 'ACTIVE' | 'SUSPENDED';
    organizerId: string;
    organizerName: string;
    reason: string;
    isDanger: boolean;
  }>({
    isOpen: false,
    title: '',
    message: '',
    targetStatus: 'ACTIVE',
    organizerId: '',
    organizerName: '',
    reason: '',
    isDanger: false,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchOrganizers = async (page = 1, silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      const res = await adminApi.getOrganizers({
        search: search.trim() || undefined,
        status: statusFilter || undefined,
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
        page,
        limit: 10,
        sortBy: 'createdAt',
        sortOrder: 'desc',
      });
      setOrganizers(res.organizers || []);
      setPagination(res.pagination || { total: 0, page: 1, limit: 10, totalPages: 1 });
    } catch (err: any) {
      console.error('Failed to fetch organizers:', err);
      if (!silent) {
        setFeedback({ type: 'error', message: err.response?.data?.message || 'Failed to fetch organizers' });
      }
    } finally {
      if (!silent) setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrganizers(1);
  }, [statusFilter, dateFrom, dateTo]);

  useAdminRealtime(() => {
    fetchOrganizers(pagination.page || 1, true);
  });

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchOrganizers(1);
  };

  const openDetails = async (id: string) => {
    setIsLoadingDetails(true);
    try {
      const res = await adminApi.getOrganizerDetails(id);
      setSelectedOrganizer(res?.organizer || res || null);
    } catch (err: any) {
      setFeedback({ type: 'error', message: 'Failed to load organizer profile' });
    } finally {
      setIsLoadingDetails(false);
    }
  };

  const promptStatusChange = (organizer: any, targetStatus: 'ACTIVE' | 'SUSPENDED') => {
    const isSuspending = targetStatus === 'SUSPENDED';
    setConfirmModal({
      isOpen: true,
      title: isSuspending ? `Suspend Organizer Account?` : `Reactivate Organizer Account?`,
      message: isSuspending
        ? `Suspending "${organizer.name || organizer.email}" will prevent them from signing in and managing their event websites until restored.`
        : `Restoring "${organizer.name || organizer.email}" will reactivate their login access and platform permissions.`,
      targetStatus,
      organizerId: organizer.id,
      organizerName: organizer.name || organizer.email,
      reason: '',
      isDanger: isSuspending,
    });
  };

  const handleConfirmStatusChange = async () => {
    setIsSubmitting(true);
    try {
      await adminApi.updateOrganizerStatus(
        confirmModal.organizerId,
        confirmModal.targetStatus,
        confirmModal.reason || undefined
      );

      setFeedback({
        type: 'success',
        message: `Organizer account has been marked as ${confirmModal.targetStatus}.`,
      });

      // Update in local state
      setOrganizers((prev) =>
        prev.map((o) => (o.id === confirmModal.organizerId ? { ...o, status: confirmModal.targetStatus } : o))
      );

      // If drawer open, update that too
      if (selectedOrganizer?.id === confirmModal.organizerId) {
        setSelectedOrganizer((prev: any) => ({ ...prev, status: confirmModal.targetStatus }));
      }

      setConfirmModal((prev) => ({ ...prev, isOpen: false }));
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to update organizer status.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Organizer Management</h1>
          <p className="text-xs text-slate-500 mt-1">
            Monitor, moderate, and manage organizer accounts across the platform.
          </p>
        </div>
        <button
          onClick={() => fetchOrganizers(pagination.page)}
          className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 shadow-sm transition"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {/* FEEDBACK TOAST */}
      {feedback && (
        <div
          className={`p-3.5 rounded-xl text-xs font-semibold flex items-center justify-between ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          <span>{feedback.message}</span>
          <button onClick={() => setFeedback(null)} className="text-slate-400 hover:text-slate-600">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* SEARCH AND FILTERS TOOLBAR */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Search form */}
          <form onSubmit={handleSearchSubmit} className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search organizers by name or email address..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-24 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1 bg-[#7132f5] hover:bg-[#6020e0] text-white rounded-lg text-xs font-bold transition"
            >
              Search
            </button>
          </form>

          {/* Status filter tabs */}
          <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 lg:pb-0">
            {['', 'ACTIVE', 'SUSPENDED', 'PENDING'].map((statusKey) => (
              <button
                key={statusKey}
                onClick={() => setStatusFilter(statusKey)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                  statusFilter === statusKey
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                }`}
              >
                {statusKey === '' ? 'All Status' : statusKey}
              </button>
            ))}
          </div>
        </div>

        {/* Date Filter Row */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100 text-xs text-slate-500">
          <span className="font-semibold text-slate-600 flex items-center space-x-1">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span>Registration Period:</span>
          </span>
          <div className="flex items-center space-x-2">
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium"
            />
            <span>to</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium"
            />
          </div>
          {(dateFrom || dateTo || search || statusFilter) && (
            <button
              onClick={() => {
                setSearch('');
                setStatusFilter('');
                setDateFrom('');
                setDateTo('');
              }}
              className="text-xs font-bold text-rose-600 hover:text-rose-700 underline"
            >
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* ORGANIZERS TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-6">
            <AdminSkeleton rows={6} />
          </div>
        ) : organizers.length === 0 ? (
          <EmptyState
            icon={<Users className="w-8 h-8" />}
            title="No organizers found"
            description="No organizer accounts match your search or filter criteria."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-500 uppercase text-[10px] tracking-wider font-bold">
                <tr>
                  <th className="py-3 px-4">Organizer</th>
                  <th className="py-3 px-4">Contact Info</th>
                  <th className="py-3 px-4">Websites</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Joined Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {organizers.map((org) => {
                  const websiteCount =
                    org.tenantsOwned?.length ??
                    org._count?.tenantsOwned ??
                    org.tenants?.length ??
                    org._count?.tenants ??
                    0;
                  const isSuspended = org.status === 'SUSPENDED';

                  return (
                    <tr key={org.id} className="hover:bg-slate-50/70 transition">
                      {/* Name & Avatar */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 font-black flex items-center justify-center text-xs shrink-0">
                            {org.name ? org.name.substring(0, 2).toUpperCase() : 'OR'}
                          </div>
                          <div>
                            <button
                              onClick={() => openDetails(org.id)}
                              className="font-bold text-slate-900 hover:text-blue-600 text-left transition"
                            >
                              {org.name || 'Unnamed Organizer'}
                            </button>
                            <p className="text-[11px] text-slate-400 font-mono">ID: {org.id.substring(0, 8)}...</p>
                          </div>
                        </div>
                      </td>

                      {/* Contact */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-0.5">
                          <div className="text-slate-800 font-semibold">{org.email}</div>
                          {org.phone && <div className="text-slate-400 text-[11px]">{org.phone}</div>}
                        </div>
                      </td>

                      {/* Websites owned */}
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center space-x-1 font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                          <Globe className="w-3 h-3 text-slate-400" />
                          <span>{websiteCount} sites</span>
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        <StatusBadge status={org.status} />
                      </td>

                      {/* Registered Date */}
                      <td className="py-3.5 px-4 text-slate-500 text-[11px]">
                        {new Date(org.createdAt).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => openDetails(org.id)}
                            className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold text-[11px] transition"
                          >
                            Details
                          </button>

                          {isSuspended ? (
                            <button
                              onClick={() => promptStatusChange(org, 'ACTIVE')}
                              className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 font-bold text-[11px] transition"
                            >
                              Restore
                            </button>
                          ) : (
                            <button
                              onClick={() => promptStatusChange(org, 'SUSPENDED')}
                              className="px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 font-bold text-[11px] transition"
                            >
                              Suspend
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* PAGINATION FOOTER */}
        {!isLoading && pagination.totalPages > 1 && (
          <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
            <span>
              Showing page <strong className="text-slate-800">{pagination.page}</strong> of{' '}
              <strong className="text-slate-800">{pagination.totalPages}</strong> ({pagination.total} total)
            </span>
            <div className="flex items-center space-x-2">
              <button
                disabled={pagination.page <= 1}
                onClick={() => fetchOrganizers(pagination.page - 1)}
                className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 transition"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => fetchOrganizers(pagination.page + 1)}
                className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 transition"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ORGANIZER PROFILE DETAILS DRAWER / MODAL */}
      {selectedOrganizer && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto relative animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="flex items-start justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center space-x-3.5">
                <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-700 font-black flex items-center justify-center text-base">
                  {selectedOrganizer.name ? selectedOrganizer.name.substring(0, 2).toUpperCase() : 'OR'}
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900">{selectedOrganizer.name || 'Organizer'}</h3>
                  <p className="text-xs text-slate-500">{selectedOrganizer.email}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedOrganizer(null)}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Profile Content */}
            <div className="py-4 space-y-5 text-xs">
              {/* Account Meta Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-50 p-3.5 rounded-2xl">
                <div>
                  <span className="text-slate-400 font-semibold block text-[10px] uppercase">Status</span>
                  <StatusBadge status={selectedOrganizer.status} size="sm" />
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block text-[10px] uppercase">Role</span>
                  <span className="font-bold text-slate-800">{selectedOrganizer.role}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block text-[10px] uppercase">Registered</span>
                  <span className="font-bold text-slate-800">
                    {new Date(selectedOrganizer.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block text-[10px] uppercase">Phone</span>
                  <span className="font-bold text-slate-800">{selectedOrganizer.phone || 'Not provided'}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-400 font-semibold block text-[10px] uppercase">Account ID</span>
                  <span className="font-mono text-[11px] text-slate-600 select-all">{selectedOrganizer.id}</span>
                </div>
              </div>

              {/* Bio */}
              {selectedOrganizer.bio && (
                <div>
                  <h4 className="font-bold text-slate-900 mb-1">Biography</h4>
                  <p className="text-slate-600 bg-slate-50 p-3 rounded-xl leading-relaxed">
                    {selectedOrganizer.bio}
                  </p>
                </div>
              )}

              {/* Created Websites */}
              {(() => {
                const hostedSites = selectedOrganizer.tenantsOwned || selectedOrganizer.tenants || [];
                return (
                  <div>
                    <h4 className="font-bold text-slate-900 mb-2 flex items-center justify-between">
                      <span className="flex items-center space-x-1.5">
                        <Globe className="w-4 h-4 text-purple-600" />
                        <span>Hosted Websites ({hostedSites.length})</span>
                      </span>
                    </h4>
                    {hostedSites.length > 0 ? (
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        {hostedSites.map((site: any) => (
                          <div
                            key={site.id}
                            className="p-3 rounded-xl border border-slate-200 bg-white flex items-center justify-between hover:border-slate-300 transition"
                          >
                            <div>
                              <div className="font-bold text-slate-900">{site.name}</div>
                              <div className="text-[11px] text-slate-400">/sites/{site.slug}</div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <StatusBadge status={site.status || (site.isPublished ? 'PUBLISHED' : 'DRAFT')} size="sm" />
                              {(site.isPublished || site.status === 'PUBLISHED') && (
                                <a
                                  href={`/sites/${site.slug}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="p-1 rounded-lg hover:bg-slate-100 text-blue-600 transition"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-slate-400 p-4 text-center bg-slate-50 rounded-xl">
                        No websites created yet by this organizer.
                      </p>
                    )}
                  </div>
                );
              })()}

              {/* Recent Audit Logs */}
              {selectedOrganizer.auditLogs?.length > 0 && (
                <div>
                  <h4 className="font-bold text-slate-900 mb-2 flex items-center space-x-1.5">
                    <Activity className="w-4 h-4 text-emerald-600" />
                    <span>Recent Security Actions</span>
                  </h4>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto">
                    {selectedOrganizer.auditLogs.map((log: any) => (
                      <div
                        key={log.id}
                        className="p-2 rounded-lg bg-slate-50 flex items-center justify-between text-[11px]"
                      >
                        <span className="font-mono text-slate-700 font-semibold">{log.action}</span>
                        <span className="text-slate-400">{new Date(log.createdAt).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <div>
                {selectedOrganizer.status === 'SUSPENDED' ? (
                  <button
                    onClick={() => {
                      promptStatusChange(selectedOrganizer, 'ACTIVE');
                    }}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition text-xs"
                  >
                    Restore Account
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      promptStatusChange(selectedOrganizer, 'SUSPENDED');
                    }}
                    className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold transition text-xs"
                  >
                    Suspend Account
                  </button>
                )}
              </div>
              <button
                onClick={() => setSelectedOrganizer(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRMATION MODAL */}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        message={confirmModal.message}
        confirmLabel={confirmModal.targetStatus === 'SUSPENDED' ? 'Yes, Suspend Account' : 'Yes, Restore Account'}
        isDanger={confirmModal.isDanger}
        isLoading={isSubmitting}
        onConfirm={handleConfirmStatusChange}
        onCancel={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
};

export default AdminOrganizersPage;

