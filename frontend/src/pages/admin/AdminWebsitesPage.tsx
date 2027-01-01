import React, { useState, useEffect } from 'react';
import {
  Globe,
  Search,
  Filter,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  Calendar,
  Layers,
  Users,
  Mic,
  Ticket,
  FileCheck2,
  FileEdit,
  XCircle,
  CheckCircle2,
  AlertTriangle,
  X,
  Info,
  RefreshCw,
} from 'lucide-react';
import { adminApi, Pagination } from '../../services/adminApi';
import { useAdminRealtime } from '../../context/AdminRealtimeContext';
import { StatusBadge, ConfirmModal, AdminSkeleton, EmptyState } from '../../components/admin/AdminComponents';

export const AdminWebsitesPage: React.FC = () => {
  const [websites, setWebsites] = useState<any[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ total: 0, page: 1, limit: 10, totalPages: 1 });
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [eventTypeFilter, setEventTypeFilter] = useState('');

  // Selected website for moderation / inspection drawer
  const [selectedWebsite, setSelectedWebsite] = useState<any | null>(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);

  // Confirmation modal
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    targetStatus: 'PUBLISHED' | 'DRAFT' | 'SUSPENDED' | 'ARCHIVED';
    tenantId: string;
    websiteName: string;
    isDanger: boolean;
  }>({
    isOpen: false,
    title: '',
    message: '',
    targetStatus: 'SUSPENDED',
    tenantId: '',
    websiteName: '',
    isDanger: false,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchWebsites = async (page = 1, silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      const res = await adminApi.getWebsites({
        search: search.trim() || undefined,
        status: statusFilter || undefined,
        eventType: eventTypeFilter || undefined,
        page,
        limit: 10,
        sortBy: 'createdAt',
        sortOrder: 'desc',
      });
      setWebsites(res.websites || []);
      setPagination(res.pagination || { total: 0, page: 1, limit: 10, totalPages: 1 });
    } catch (err: any) {
      console.error('Failed to fetch websites:', err);
      if (!silent) {
        setFeedback({ type: 'error', message: err.response?.data?.message || 'Failed to fetch websites' });
      }
    } finally {
      if (!silent) setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWebsites(1);
  }, [statusFilter, eventTypeFilter]);

  useAdminRealtime(() => {
    fetchWebsites(pagination.page || 1, true);
  });

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchWebsites(1);
  };

  const openDetails = async (id: string) => {
    setIsLoadingDetails(true);
    try {
      const res = await adminApi.getWebsiteDetails(id);
      setSelectedWebsite(res?.website || res || null);
    } catch (err: any) {
      setFeedback({ type: 'error', message: 'Failed to load website details.' });
    } finally {
      setIsLoadingDetails(false);
    }
  };

  const promptStatusChange = (site: any, targetStatus: 'PUBLISHED' | 'SUSPENDED' | 'DRAFT') => {
    const isSuspending = targetStatus === 'SUSPENDED';
    setConfirmModal({
      isOpen: true,
      title: isSuspending ? `Suspend Website "${site.name}"?` : `Restore Website "${site.name}"?`,
      message: isSuspending
        ? `Suspending will immediately take this website offline. Attendees will receive a maintenance notice instead of the conference page.`
        : `Restoring will re-publish or make this website accessible according to its configuration.`,
      targetStatus,
      tenantId: site.id,
      websiteName: site.name,
      isDanger: isSuspending,
    });
  };

  const handleConfirmStatusChange = async () => {
    setIsSubmitting(true);
    try {
      await adminApi.updateWebsiteStatus(
        confirmModal.tenantId,
        confirmModal.targetStatus,
        'Moderation action taken by Super Admin.'
      );

      setFeedback({
        type: 'success',
        message: `Website status updated to ${confirmModal.targetStatus}.`,
      });

      // Update in table state
      setWebsites((prev) =>
        prev.map((s) => (s.id === confirmModal.tenantId ? { ...s, status: confirmModal.targetStatus } : s))
      );

      // Update details drawer if open
      if (selectedWebsite?.id === confirmModal.tenantId) {
        setSelectedWebsite((prev: any) => ({ ...prev, status: confirmModal.targetStatus }));
      }

      setConfirmModal((prev) => ({ ...prev, isOpen: false }));
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to update website status.',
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
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Website Monitoring & Moderation</h1>
          <p className="text-xs text-slate-500 mt-1">
            Platform-wide supervision of tenant event websites, domain URLs, and compliance.
          </p>
        </div>
        <button
          onClick={() => fetchWebsites(pagination.page)}
          className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 shadow-sm transition"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {/* SUPER ADMIN GOVERNANCE POLICY BANNER */}
      <div className="bg-sky-50 border border-sky-200/80 rounded-2xl p-4 flex items-start space-x-3 text-sky-900 text-xs">
        <Info className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong className="font-bold">Super Admin Moderation Scope:</strong> As Super Admin, you monitor platform
          health, moderate content standards, verify domain slugs, and suspend offending tenants. Event composition,
          theme design, session agendas, and publishing workflows are managed independently by the respective event organizers.
        </div>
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

      {/* TOOLBAR */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Search form */}
          <form onSubmit={handleSearchSubmit} className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search websites by name, slug or owner email..."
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
            {['', 'PUBLISHED', 'DRAFT', 'SUSPENDED', 'ARCHIVED'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                  statusFilter === st
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                }`}
              >
                {st === '' ? 'All Status' : st}
              </button>
            ))}
          </div>
        </div>

        {/* Event Type Filter */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100 text-xs text-slate-500">
          <span className="font-semibold text-slate-600 flex items-center space-x-1">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span>Format:</span>
          </span>
          <div className="flex items-center space-x-1.5">
            {['', 'CONFERENCE', 'EVENT', 'WEBINAR'].map((t) => (
              <button
                key={t}
                onClick={() => setEventTypeFilter(t)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                  eventTypeFilter === t
                    ? 'bg-[#7132f5] text-white'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                }`}
              >
                {t === '' ? 'All Types' : t}
              </button>
            ))}
          </div>

          {(search || statusFilter || eventTypeFilter) && (
            <button
              onClick={() => {
                setSearch('');
                setStatusFilter('');
                setEventTypeFilter('');
              }}
              className="text-xs font-bold text-rose-600 hover:text-rose-700 underline ml-auto"
            >
              Reset all filters
            </button>
          )}
        </div>
      </div>

      {/* WEBSITES TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-6">
            <AdminSkeleton rows={6} />
          </div>
        ) : websites.length === 0 ? (
          <EmptyState
            icon={<Globe className="w-8 h-8" />}
            title="No websites found"
            description="No websites match your current filter or query criteria."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-500 uppercase text-[10px] tracking-wider font-bold">
                <tr>
                  <th className="py-3 px-4">Website</th>
                  <th className="py-3 px-4">Organizer</th>
                  <th className="py-3 px-4">Format</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Live URL</th>
                  <th className="py-3 px-4">Created Date</th>
                  <th className="py-3 px-4 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {websites.map((site) => {
                  const isSuspended = site.status === 'SUSPENDED';
                  const isPublished = site.status === 'PUBLISHED';
                  const eventType = site.event?.eventType || 'EVENT';

                  return (
                    <tr key={site.id} className="hover:bg-slate-50/70 transition">
                      {/* Name & Logo */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 font-black flex items-center justify-center text-xs shrink-0 overflow-hidden">
                            {site.logoUrl ? (
                              <img src={site.logoUrl} alt={site.name} className="w-full h-full object-cover" />
                            ) : (
                              site.name?.substring(0, 2).toUpperCase() || 'WS'
                            )}
                          </div>
                          <div>
                            <button
                              onClick={() => openDetails(site.id)}
                              className="font-bold text-slate-900 hover:text-blue-600 text-left transition"
                            >
                              {site.name}
                            </button>
                            <p className="text-[11px] text-slate-400 font-mono">/{site.slug}</p>
                          </div>
                        </div>
                      </td>

                      {/* Organizer */}
                      <td className="py-3.5 px-4">
                        <div>
                          <div className="font-semibold text-slate-800">{site.owner?.name || 'Organizer'}</div>
                          <div className="text-[11px] text-slate-400">{site.owner?.email}</div>
                        </div>
                      </td>

                      {/* Format */}
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                          {eventType}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        <StatusBadge status={site.status} />
                      </td>

                      {/* Live Link */}
                      <td className="py-3.5 px-4">
                        {isPublished ? (
                          <a
                            href={`/sites/${site.slug}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center space-x-1 text-blue-600 hover:text-blue-800 font-semibold text-[11px] group"
                          >
                            <span>Open site</span>
                            <ExternalLink className="w-3 h-3 group-hover:translate-x-0.5 transition" />
                          </a>
                        ) : (
                          <span className="text-slate-400 text-[11px]">Unpublished</span>
                        )}
                      </td>

                      {/* Created Date */}
                      <td className="py-3.5 px-4 text-slate-500 text-[11px]">
                        {new Date(site.createdAt).toLocaleDateString()}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => openDetails(site.id)}
                            className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold text-[11px] transition"
                          >
                            Inspect
                          </button>

                          {isSuspended ? (
                            <button
                              onClick={() => promptStatusChange(site, 'PUBLISHED')}
                              className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 font-bold text-[11px] transition"
                            >
                              Restore
                            </button>
                          ) : (
                            <button
                              onClick={() => promptStatusChange(site, 'SUSPENDED')}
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

        {/* PAGINATION */}
        {!isLoading && pagination.totalPages > 1 && (
          <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
            <span>
              Showing page <strong className="text-slate-800">{pagination.page}</strong> of{' '}
              <strong className="text-slate-800">{pagination.totalPages}</strong> ({pagination.total} total)
            </span>
            <div className="flex items-center space-x-2">
              <button
                disabled={pagination.page <= 1}
                onClick={() => fetchWebsites(pagination.page - 1)}
                className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 transition"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => fetchWebsites(pagination.page + 1)}
                className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 transition"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* INSPECTION / DETAILS MODAL */}
      {selectedWebsite && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto relative animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="flex items-start justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center space-x-3.5">
                <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-700 font-black flex items-center justify-center text-base">
                  {selectedWebsite.name?.substring(0, 2).toUpperCase() || 'WS'}
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900">{selectedWebsite.name}</h3>
                  <p className="text-xs text-slate-500 font-mono">Slug: /{selectedWebsite.slug}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedWebsite(null)}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="py-4 space-y-4 text-xs">
              {/* Meta Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-50 p-3.5 rounded-2xl">
                <div>
                  <span className="text-slate-400 font-semibold block text-[10px] uppercase">Status</span>
                  <StatusBadge status={selectedWebsite.status} size="sm" />
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block text-[10px] uppercase">Event Format</span>
                  <span className="font-bold text-slate-800">{selectedWebsite.eventType || selectedWebsite.event?.eventType || 'EVENT'}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block text-[10px] uppercase">Created</span>
                  <span className="font-bold text-slate-800">
                    {new Date(selectedWebsite.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block text-[10px] uppercase">Organizer</span>
                  <span className="font-bold text-slate-800">{selectedWebsite.owner?.name || 'Organizer'}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-400 font-semibold block text-[10px] uppercase">Tenant ID</span>
                  <span className="font-mono text-[11px] text-slate-600 select-all">{selectedWebsite.id}</span>
                </div>
              </div>

              {/* Event Content Summary */}
              {selectedWebsite.event && (
                <div className="bg-white border border-slate-200 p-4 rounded-2xl space-y-3">
                  <h4 className="font-bold text-slate-900 flex items-center space-x-1.5">
                    <Calendar className="w-4 h-4 text-blue-600" />
                    <span>Event Metadata</span>
                  </h4>
                  <div className="text-slate-600 leading-relaxed">
                    <p className="font-semibold text-slate-800">{selectedWebsite.event.title}</p>
                    {selectedWebsite.event.description && (
                      <p className="text-slate-500 mt-1">{selectedWebsite.event.description}</p>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-center">
                    <div className="p-2 bg-slate-50 rounded-xl">
                      <span className="text-[10px] uppercase text-slate-400 block font-bold">Speakers</span>
                      <span className="text-sm font-extrabold text-slate-900">
                        {selectedWebsite._count?.speakers ?? selectedWebsite.speakers?.length ?? 0}
                      </span>
                    </div>
                    <div className="p-2 bg-slate-50 rounded-xl">
                      <span className="text-[10px] uppercase text-slate-400 block font-bold">Sessions</span>
                      <span className="text-sm font-extrabold text-slate-900">
                        {selectedWebsite._count?.sessions ?? selectedWebsite.sessions?.length ?? 0}
                      </span>
                    </div>
                    <div className="p-2 bg-slate-50 rounded-xl">
                      <span className="text-[10px] uppercase text-slate-400 block font-bold">Registrations</span>
                      <span className="text-sm font-extrabold text-slate-900">
                        {selectedWebsite._count?.registrations ?? selectedWebsite.registrations?.length ?? 0}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Moderation Warning */}
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-[11px]">
                <strong>Platform Moderation Note:</strong> If this website violates acceptable use, contains phishing,
                or breaches organizer agreements, use the <strong>Suspend</strong> action to restrict public access.
              </div>
            </div>

            {/* Footer */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <div>
                {selectedWebsite.status === 'SUSPENDED' ? (
                  <button
                    onClick={() => promptStatusChange(selectedWebsite, 'PUBLISHED')}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition text-xs"
                  >
                    Restore Website
                  </button>
                ) : (
                  <button
                    onClick={() => promptStatusChange(selectedWebsite, 'SUSPENDED')}
                    className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold transition text-xs"
                  >
                    Suspend Website
                  </button>
                )}
              </div>
              <div className="flex items-center space-x-2">
                {selectedWebsite.status === 'PUBLISHED' && (
                  <a
                    href={`/sites/${selectedWebsite.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl font-bold transition text-xs inline-flex items-center space-x-1"
                  >
                    <span>Visit Live Site</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                <button
                  onClick={() => setSelectedWebsite(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition text-xs"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRMATION MODAL */}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        message={confirmModal.message}
        confirmLabel={confirmModal.targetStatus === 'SUSPENDED' ? 'Yes, Suspend Website' : 'Yes, Restore Website'}
        isDanger={confirmModal.isDanger}
        isLoading={isSubmitting}
        onConfirm={handleConfirmStatusChange}
        onCancel={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
};

export default AdminWebsitesPage;

