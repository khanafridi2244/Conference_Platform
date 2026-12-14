import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api, uploadProfileAvatar, deleteProfileAvatar } from '../services/api';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { PrimaryButton, OutlineButton } from '../components/ui/Buttons';
import {
  Plus,
  Globe,
  ExternalLink,
  Calendar,
  CheckCircle2,
  Clock,
  Sparkles,
  LogOut,
  Shield,
  ArrowRight,
  Users,
  Mic,
  Layers,
  ChevronRight,
  RefreshCw,
  Search,
  Filter,
  LayoutDashboard,
  Check,
  X,
  Trash2,
  AlertTriangle,
  Eye,
  Edit3,
  Loader2,
  Mail,
  Send,
  Store,
  Camera,
  User
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, isAuthenticated, isSuperAdmin, logout, updateUser } = useAuth();
  const [tenants, setTenants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PUBLISHED' | 'DRAFT'>('ALL');

  const preferredTemplate = searchParams.get('template') || sessionStorage.getItem('preferredTemplate') || 'default';

  const [newSite, setNewSite] = useState({
    name: '',
    slug: '',
    eventType: preferredTemplate === 'music-festival' ? 'FESTIVAL' : preferredTemplate === 'education-summit' ? 'WORKSHOP' : preferredTemplate === 'exhibition-trade-show' ? 'EXHIBITION' : 'CONFERENCE',
    templateKey: preferredTemplate,
  });
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');

  // Delete website modal state & feedback
  const [siteToDelete, setSiteToDelete] = useState<any | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [actionFeedback, setActionFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Auto-dismiss feedback message after 6 seconds
  useEffect(() => {
    if (actionFeedback) {
      const timer = setTimeout(() => {
        setActionFeedback(null);
      }, 6000);
      return () => clearTimeout(timer);
    }
  }, [actionFeedback]);

  const fetchTenants = async () => {
    try {
      const res = await api.get('/tenants');
      setTenants(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTenants();
    if (searchParams.get('template') || sessionStorage.getItem('preferredTemplate')) {
      setShowCreateModal(true);
      sessionStorage.removeItem('preferredTemplate');
    }
  }, [searchParams]);

  const handleCreateSite = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError('');
    setCreating(true);

    try {
      await api.post('/tenants', newSite);
      setShowCreateModal(false);
      setNewSite({ name: '', slug: '', eventType: 'CONFERENCE', templateKey: 'default' });
      fetchTenants();
    } catch (err: any) {
      setCreateError(err.response?.data?.message || 'Failed to create website');
    } finally {
      setCreating(false);
    }
  };

  const handleTogglePublish = async (tenantId: string, currentStatus: boolean) => {
    try {
      await api.patch(`/tenants/${tenantId}/publish`, { publish: !currentStatus });
      fetchTenants();
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenDeleteModal = (site: any) => {
    setSiteToDelete(site);
    setDeleteError('');
  };

  const handleCloseDeleteModal = () => {
    if (deleting) return;
    setSiteToDelete(null);
    setDeleteError('');
  };

  const handleConfirmDelete = async () => {
    if (!siteToDelete) return;
    setDeleting(true);
    setDeleteError('');

    try {
      const res = await api.delete(`/tenants/${siteToDelete.id}`);

      // Update the dashboard immediately after successful deletion
      setTenants((prev) => prev.filter((t) => t.id !== siteToDelete.id));
      setActionFeedback({
        type: 'success',
        message: res.data?.message || `Website "${siteToDelete.name}" was successfully deleted.`
      });
      setSiteToDelete(null);
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to delete website. Only the website owner can delete this website.';
      setDeleteError(msg);
      setActionFeedback({
        type: 'error',
        message: msg
      });
    } finally {
      setDeleting(false);
    }
  };

  // Filtered websites
  const filteredTenants = tenants.filter((site) => {
    const matchesSearch =
      site.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      site.slug?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'PUBLISHED' && site.isPublished) ||
      (statusFilter === 'DRAFT' && !site.isPublished);
    return matchesSearch && matchesStatus;
  });

  const publishedCount = tenants.filter((t) => t.isPublished).length;
  const draftCount = tenants.filter((t) => !t.isPublished).length;
  const totalAttendees = tenants.reduce((acc, t) => acc + (t._count?.registrations || 0), 0);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#101114] font-sans selection:bg-[#7132f5] selection:text-white">
      <Navbar />

      {/* Hero / Overview Header */}
      <section className="bg-[#fafafc] border-b border-[#dedee5] py-5 sm:py-6">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              {!isSuperAdmin && (
                <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-[6px] bg-[rgba(133,91,251,0.12)] text-[#7132f5] text-xs font-semibold">
                  <span>Organizer Workspace</span>
                </div>
              )}

              <h1 className="text-3xl sm:text-4xl font-bold text-[#101114] tracking-[-0.8px]">
                {isSuperAdmin ? 'Platform Control Center' : 'Your Conference Websites'}
              </h1>

              <p className="text-sm sm:text-base text-[#686b82] leading-relaxed">
                Logged in as <strong className="text-[#101114]">{user?.name || user?.email}</strong> &bull;{' '}
                {isSuperAdmin
                  ? 'Manage tenant websites, launch new portals, review registrations, and oversee the entire SaaS ecosystem.'
                  : 'Design conference portals, manage keynote speaker agendas, and review attendee ticket registrations.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => setShowProfileModal(true)}
                className="inline-flex items-center space-x-2 px-3 py-2 rounded-[10px] border border-[#dedee5] bg-white hover:bg-slate-50 text-xs font-semibold text-[#101114] transition shadow-sm"
                title="Profile Picture & Settings"
              >
                {user?.avatarUrl ? (
                  <img src={user.avatarUrl} alt={user.name} className="w-5 h-5 rounded-full object-cover" />
                ) : (
                  <User className="w-4 h-4 text-[#7132f5]" />
                )}
                <span>Profile</span>
              </button>

              {isSuperAdmin && (
                <OutlineButton
                  to="/admin"
                  size="md"
                  className="flex items-center space-x-2"
                >
                  <Shield className="w-4 h-4" />
                  <span>Admin Console</span>
                </OutlineButton>
              )}

              <PrimaryButton
                onClick={() => setShowCreateModal(true)}
                size="md"
                className="flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Create New Website</span>
              </PrimaryButton>
            </div>
          </div>

          {/* Quick Metrics Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-5 border-t border-[#dedee5]">
            <div className="p-3.5 rounded-[12px] bg-white border border-[#dedee5] shadow-[0px_4px_24px_rgba(0,0,0,0.03)]">
              <div className="text-xs font-medium text-[#686b82]">Total Websites</div>
              <div className="text-2xl font-bold text-[#101114] mt-0.5">{tenants.length}</div>
            </div>
            <div className="p-3.5 rounded-[12px] bg-white border border-[#dedee5] shadow-[0px_4px_24px_rgba(0,0,0,0.03)]">
              <div className="text-xs font-medium text-[#686b82]">Published Live</div>
              <div className="text-2xl font-bold text-[#149e61] mt-0.5">{publishedCount}</div>
            </div>
            <div className="p-3.5 rounded-[12px] bg-white border border-[#dedee5] shadow-[0px_4px_24px_rgba(0,0,0,0.03)]">
              <div className="text-xs font-medium text-[#686b82]">Draft Sites</div>
              <div className="text-2xl font-bold text-[#686b82] mt-0.5">{draftCount}</div>
            </div>
            <div className="p-3.5 rounded-[12px] bg-white border border-[#dedee5] shadow-[0px_4px_24px_rgba(0,0,0,0.03)]">
              <div className="text-xs font-medium text-[#686b82]">Total Registrations</div>
              <div className="text-2xl font-bold text-[#7132f5] mt-0.5">{totalAttendees}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="max-w-[1240px] mx-auto px-4 sm:px-6 py-5 sm:py-6 w-full flex-1">
        {/* Global Action Feedback (Success or Error Alert) */}
        {actionFeedback && (
          <div
            className={`mb-4 p-3.5 rounded-[14px] border flex items-center justify-between text-xs font-semibold shadow-sm transition-all animate-in fade-in duration-200 ${
              actionFeedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            <div className="flex items-center space-x-2.5">
              {actionFeedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
              )}
              <span>{actionFeedback.message}</span>
            </div>
            <button
              onClick={() => setActionFeedback(null)}
              className="p-1 rounded-md hover:bg-black/5 text-current transition"
              title="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
        {/* Search & Filter Toolbar */}
        <div className="bg-white rounded-[14px] border border-[#dedee5] p-3 mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-[0px_4px_24px_rgba(0,0,0,0.03)]">
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#9497a9] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search websites by name or slug..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-[12px] border border-[#dedee5] bg-white text-sm text-[#101114] placeholder-[#9497a9] focus:outline-none focus:border-[#7132f5] transition"
            />
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center space-x-1.5 p-1 rounded-[12px] bg-[rgba(148,151,169,0.08)] self-start sm:self-auto text-xs font-semibold max-w-full overflow-x-auto">
            <button
              onClick={() => setStatusFilter('ALL')}
              className={`px-3 py-1.5 rounded-[10px] transition ${
                statusFilter === 'ALL'
                  ? 'bg-white text-[#101114] shadow-[0px_1px_4px_rgba(16,24,40,0.04)]'
                  : 'text-[#686b82] hover:text-[#101114]'
              }`}
            >
              All ({tenants.length})
            </button>
            <button
              onClick={() => setStatusFilter('PUBLISHED')}
              className={`px-3 py-1.5 rounded-[10px] transition ${
                statusFilter === 'PUBLISHED'
                  ? 'bg-white text-[#026b3f] shadow-[0px_1px_4px_rgba(16,24,40,0.04)]'
                  : 'text-[#686b82] hover:text-[#101114]'
              }`}
            >
              Published ({publishedCount})
            </button>
            <button
              onClick={() => setStatusFilter('DRAFT')}
              className={`px-3 py-1.5 rounded-[10px] transition ${
                statusFilter === 'DRAFT'
                  ? 'bg-white text-[#101114] shadow-[0px_1px_4px_rgba(16,24,40,0.04)]'
                  : 'text-[#686b82] hover:text-[#101114]'
              }`}
            >
              Drafts ({draftCount})
            </button>
          </div>
        </div>

        {/* Website Cards Grid */}
        {loading ? (
          <div className="py-20 text-center text-sm text-[#686b82]">
            <div className="w-8 h-8 border-2 border-[#7132f5] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <span>Loading conference websites...</span>
          </div>
        ) : filteredTenants.length === 0 ? (
          <div className="bg-white rounded-[14px] p-12 sm:p-16 border border-[#dedee5] text-center shadow-[0px_4px_24px_rgba(0,0,0,0.03)]">
            <div className="w-14 h-14 rounded-[12px] bg-[rgba(133,91,251,0.10)] text-[#7132f5] flex items-center justify-center mx-auto mb-4">
              <Globe className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold text-[#101114]">
              {searchQuery || statusFilter !== 'ALL'
                ? 'No matching conference websites found'
                : 'No conference websites created yet'}
            </h3>
            <p className="text-sm text-[#686b82] mt-1.5 max-w-md mx-auto">
              {searchQuery || statusFilter !== 'ALL'
                ? 'Try clearing your search query or reset filter to view all sites.'
                : 'Launch your first conference, summit, or webinar in minutes with our ready-to-use starter templates.'}
            </p>
            <div className="pt-6">
              {searchQuery || statusFilter !== 'ALL' ? (
                <OutlineButton
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('ALL');
                  }}
                  variant="white"
                  size="sm"
                >
                  Reset Filters
                </OutlineButton>
              ) : (
                <PrimaryButton onClick={() => setShowCreateModal(true)} size="md">
                  <Plus className="w-4 h-4 mr-1.5" />
                  <span>Create Your First Website</span>
                </PrimaryButton>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTenants.map((site) => (
              <div
                key={site.id}
                className="bg-white rounded-[14px] border border-[#dedee5] shadow-[0px_4px_24px_rgba(0,0,0,0.03)] hover:border-[#7132f5]/40 transition-all flex flex-col justify-between group overflow-hidden"
              >
                {/* Header */}
                <div className="p-5 pb-4 border-b border-[#dedee5]">
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="badge-neutral px-2.5 py-0.5 text-[10px] font-semibold tracking-wide uppercase">
                      {site.eventType || 'CONFERENCE'}
                    </span>
                    <span
                      className={`inline-flex items-center space-x-1.5 text-[11px] px-2.5 py-0.5 rounded-[6px] font-semibold ${
                        site.isPublished
                          ? 'bg-[rgba(20,158,97,0.16)] text-[#026b3f]'
                          : 'bg-[rgba(104,107,130,0.12)] text-[#484b5e]'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          site.isPublished ? 'bg-[#149e61]' : 'bg-[#686b82]'
                        }`}
                      />
                      <span>{site.isPublished ? 'Published' : 'Draft'}</span>
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-[#101114] tracking-tight group-hover:text-[#7132f5] transition-colors truncate">
                    {site.name}
                  </h3>
                  <div className="text-xs text-[#686b82] font-mono mt-0.5 truncate">
                    /sites/{site.slug}
                  </div>
                </div>

                {/* Metrics */}
                <div className="px-5 py-4 space-y-2">
                  <div className="grid grid-cols-3 gap-2 p-3 bg-[#fafafc] rounded-[10px] border border-[#dedee5]/70 text-center">
                    <div>
                      <span className="block text-base font-bold text-[#101114]">
                        {site._count?.registrations || 0}
                      </span>
                      <span className="text-[10px] uppercase font-semibold text-[#686b82]">
                        Attendees
                      </span>
                    </div>
                    <div>
                      <span className="block text-base font-bold text-[#101114]">
                        {site._count?.speakers || 0}
                      </span>
                      <span className="text-[10px] uppercase font-semibold text-[#686b82]">
                        Speakers
                      </span>
                    </div>
                    <div>
                      <span className="block text-base font-bold text-[#101114]">
                        {site._count?.sessions || 0}
                      </span>
                      <span className="text-[10px] uppercase font-semibold text-[#686b82]">
                        Sessions
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 text-center text-xs">
                    <Link
                      to={`/builder/${site.id}?tab=inquiries`}
                      className="flex flex-col items-center justify-center p-1.5 rounded-lg bg-indigo-50/70 hover:bg-indigo-100/80 border border-indigo-100/80 text-indigo-700 transition"
                      title="View Customer Messages & Inquiries"
                    >
                      <span className="flex items-center space-x-1 font-semibold text-[10px]">
                        <Mail className="w-2.5 h-2.5 text-indigo-500" />
                        <span>Inquiries</span>
                      </span>
                      <span className="font-bold text-[11px] text-indigo-900 mt-0.5">
                        {site._count?.contactMessages || 0}
                      </span>
                    </Link>
                    <Link
                      to={`/builder/${site.id}?tab=subscribers`}
                      className="flex flex-col items-center justify-center p-1.5 rounded-lg bg-orange-50/70 hover:bg-orange-100/80 border border-orange-100/80 text-orange-700 transition"
                      title="View Newsletter Subscribers"
                    >
                      <span className="flex items-center space-x-1 font-semibold text-[10px]">
                        <Send className="w-2.5 h-2.5 text-orange-500" />
                        <span>Subscribers</span>
                      </span>
                      <span className="font-bold text-[11px] text-orange-900 mt-0.5">
                        {site._count?.subscribers || 0}
                      </span>
                    </Link>
                    <Link
                      to={`/builder/${site.id}?tab=exhibitors`}
                      className="flex flex-col items-center justify-center p-1.5 rounded-lg bg-emerald-50/70 hover:bg-emerald-100/80 border border-emerald-100/80 text-emerald-700 transition"
                      title="View Exhibitors & Trade Stands"
                    >
                      <span className="flex items-center space-x-1 font-semibold text-[10px]">
                        <Store className="w-2.5 h-2.5 text-emerald-600" />
                        <span>Exhibitors</span>
                      </span>
                      <span className="font-bold text-[11px] text-emerald-900 mt-0.5">
                        {site._count?.exhibitors || 0}
                      </span>
                    </Link>
                  </div>
                </div>

                {/* Actions */}
                <div className="p-5 pt-3 border-t border-[#dedee5] space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <button
                      onClick={() => handleTogglePublish(site.id, site.isPublished)}
                      className={`font-semibold px-2.5 py-1 rounded-[8px] transition ${
                        site.isPublished
                          ? 'text-amber-700 bg-amber-50 hover:bg-amber-100'
                          : 'text-[#026b3f] bg-emerald-50 hover:bg-emerald-100'
                      }`}
                    >
                      {site.isPublished ? 'Unpublish' : 'Publish Live'}
                    </button>

                    <span className="text-[11px] font-mono text-[#9497a9]">
                      /sites/{site.slug}
                    </span>
                  </div>

                  {/* Website Management Buttons: Edit, Preview, and Delete */}
                  <div className="grid grid-cols-3 gap-2">
                    <Link
                      to={`/builder/${site.id}`}
                      className="inline-flex items-center justify-center space-x-1.5 py-2 px-2.5 rounded-[10px] bg-[#7132f5] hover:bg-[#5741d8] text-white font-semibold text-xs transition shadow-sm"
                      title="Edit Website"
                    >
                      <Edit3 className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">Edit</span>
                    </Link>

                    <Link
                      to={`/sites/${site.slug}`}
                      target="_blank"
                      className="inline-flex items-center justify-center space-x-1.5 py-2 px-2.5 rounded-[10px] border border-[#dedee5] hover:border-[#7132f5]/50 bg-white hover:bg-slate-50 text-[#101114] font-semibold text-xs transition"
                      title="Preview Website"
                    >
                      <Eye className="w-3.5 h-3.5 shrink-0 text-[#686b82]" />
                      <span className="truncate">Preview</span>
                    </Link>

                    {(isSuperAdmin || (user?.id && site.ownerUserId === user.id)) ? (
                      <button
                        type="button"
                        onClick={() => handleOpenDeleteModal(site)}
                        className="inline-flex items-center justify-center space-x-1.5 py-2 px-2.5 rounded-[10px] border border-red-200 bg-red-50 hover:bg-red-100/80 text-red-600 hover:text-red-700 font-semibold text-xs transition"
                        title="Delete Website"
                      >
                        <Trash2 className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">Delete</span>
                      </button>
                    ) : (
                      <span
                        className="inline-flex items-center justify-center py-2 px-2.5 rounded-[10px] border border-slate-200 bg-slate-50 text-slate-400 font-medium text-xs cursor-not-allowed"
                        title="Only the website owner can delete this website"
                      >
                        Owner only
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Create Website Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-[#101114]/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[16px] max-w-lg w-full p-6 sm:p-8 shadow-[0px_12px_32px_rgba(16,17,20,0.12)] border border-[#dedee5] relative">
            <div className="flex items-start justify-between mb-5">
              <div>
                <span className="badge-purple px-2 py-0.5 text-[10px] font-semibold uppercase mb-1 inline-block">
                  New Portal
                </span>
                <h3 className="text-xl font-bold text-[#101114] tracking-tight">
                  Create Conference Website
                </h3>
                <p className="text-xs text-[#686b82] mt-0.5">
                  Launch a dedicated multi-tenant conference website with isolated database storage.
                </p>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-[#686b82] hover:text-[#101114] p-1 rounded-lg hover:bg-[rgba(148,151,169,0.10)]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {createError && (
              <div className="mb-4 p-3 rounded-[12px] bg-red-50 text-red-700 text-xs font-medium border border-red-200">
                {createError}
              </div>
            )}

            <form onSubmit={handleCreateSite} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#101114] mb-1.5">
                  Website Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Visionary Tech Conference 2026"
                  value={newSite.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                    setNewSite({ ...newSite, name, slug });
                  }}
                  className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#dedee5] text-sm text-[#101114] placeholder-[#9497a9] focus:outline-none focus:border-[#7132f5] transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#101114] mb-1.5">
                  Unique URL Slug
                </label>
                <div className="flex items-center">
                  <span className="text-xs text-[#686b82] font-mono mr-1.5">/sites/</span>
                  <input
                    type="text"
                    required
                    placeholder="visionary-tech-conf"
                    value={newSite.slug}
                    onChange={(e) => setNewSite({ ...newSite, slug: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#dedee5] text-sm font-mono text-[#101114] placeholder-[#9497a9] focus:outline-none focus:border-[#7132f5] transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#101114] mb-1.5">
                    Event Type
                  </label>
                  <select
                    value={newSite.eventType}
                    onChange={(e) => setNewSite({ ...newSite, eventType: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#dedee5] text-sm text-[#101114] focus:outline-none focus:border-[#7132f5] transition bg-white"
                  >
                    <option value="CONFERENCE">Conference</option>
                    <option value="WEBINAR">Webinar</option>
                    <option value="EXPO">Expo / Summit</option>
                    <option value="FESTIVAL">Festival</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#101114] mb-1.5">
                    Starter Template
                  </label>
                  <select
                    value={newSite.templateKey}
                    onChange={(e) => setNewSite({ ...newSite, templateKey: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#dedee5] text-sm text-[#101114] focus:outline-none focus:border-[#7132f5] transition bg-white"
                  >
                    <option value="default">Standard Conference (Default)</option>
                    <option value="design-conference">Design Conference</option>
                    <option value="music-festival">Music Festival</option>
                    <option value="education-summit">Education Summit</option>
                    <option value="exhibition-trade-show">Exhibition &amp; Trade Show</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-5 border-t border-[#dedee5]">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2.5 text-xs font-semibold text-[#686b82] hover:text-[#101114] rounded-[12px] hover:bg-[rgba(148,151,169,0.08)] transition"
                >
                  Cancel
                </button>
                <PrimaryButton
                  type="submit"
                  size="sm"
                  disabled={creating}
                  className="px-5 py-2.5 text-xs"
                >
                  {creating ? 'Creating...' : 'Create Conference Website'}
                </PrimaryButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Website Confirmation Modal */}
      {siteToDelete && (
        <div className="fixed inset-0 z-50 bg-[#101114]/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-[16px] max-w-md w-full p-6 shadow-[0px_16px_40px_rgba(16,17,20,0.18)] border border-[#dedee5] relative">
            <div className="flex items-start space-x-3.5">
              <div className="w-10 h-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-bold text-[#101114]">
                  Delete Website
                </h3>
                <p className="text-sm font-semibold text-slate-800 mt-1">
                  Are you sure you want to delete this website?
                </p>
                <div className="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <div className="font-bold text-xs text-[#101114] truncate">
                    {siteToDelete.name}
                  </div>
                  <div className="text-[11px] font-mono text-[#686b82] truncate">
                    /sites/{siteToDelete.slug}
                  </div>
                </div>
                <p className="text-xs text-[#686b82] mt-3 leading-relaxed">
                  This action cannot be undone. All associated configuration, uploaded images, speakers, sessions, registrations, and event records will be permanently removed.
                </p>
              </div>
            </div>

            {deleteError && (
              <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                {deleteError}
              </div>
            )}

            <div className="flex items-center justify-end space-x-2.5 mt-6 pt-4 border-t border-[#dedee5]">
              <button
                type="button"
                disabled={deleting}
                onClick={handleCloseDeleteModal}
                className="px-4 py-2 rounded-[10px] border border-[#dedee5] text-xs font-semibold text-[#686b82] hover:bg-slate-50 hover:text-[#101114] transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-[10px] bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition shadow-sm disabled:opacity-50"
              >
                {deleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Organizer Profile Picture Modal */}
      {showProfileModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-[#dedee5] rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-[#dedee5] pb-3">
              <h3 className="text-base font-bold text-[#101114]">Profile Picture</h3>
              <button
                type="button"
                onClick={() => setShowProfileModal(false)}
                className="text-[#9497a9] hover:text-[#101114]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col items-center space-y-4">
              <div className="w-24 h-24 rounded-full bg-indigo-50 border-2 border-[#dedee5] overflow-hidden flex items-center justify-center">
                {user?.avatarUrl ? (
                  <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-2xl font-bold text-[#7132f5]">
                    {user?.name ? user.name.substring(0, 2).toUpperCase() : 'OR'}
                  </span>
                )}
              </div>
              <div className="text-center">
                <div className="font-bold text-sm text-[#101114]">{user?.name}</div>
                <div className="text-xs text-[#686b82]">{user?.email}</div>
              </div>

              <div className="flex items-center space-x-2">
                <label className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-[#7132f5] hover:bg-[#5741d8] text-white text-xs font-semibold cursor-pointer transition">
                  {uploadingAvatar ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Camera className="w-3.5 h-3.5" />}
                  <span>{uploadingAvatar ? 'Uploading...' : user?.avatarUrl ? 'Replace Photo' : 'Upload Photo'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setUploadingAvatar(true);
                      try {
                        const data = await uploadProfileAvatar(file);
                        updateUser({ avatarUrl: data.url });
                        setActionFeedback({ type: 'success', message: 'Profile picture updated successfully!' });
                      } catch (err: any) {
                        setActionFeedback({ type: 'error', message: err.response?.data?.message || err.message || 'Upload failed' });
                      } finally {
                        setUploadingAvatar(false);
                        e.target.value = '';
                      }
                    }}
                  />
                </label>
                {user?.avatarUrl && (
                  <button
                    type="button"
                    disabled={uploadingAvatar}
                    onClick={async () => {
                      setUploadingAvatar(true);
                      try {
                        await deleteProfileAvatar();
                        updateUser({ avatarUrl: undefined });
                        setActionFeedback({ type: 'success', message: 'Profile picture removed.' });
                      } catch (err: any) {
                        setActionFeedback({ type: 'error', message: err.response?.data?.message || 'Remove failed' });
                      } finally {
                        setUploadingAvatar(false);
                      }
                    }}
                    className="p-2 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 transition"
                    title="Remove Photo"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default DashboardPage;
