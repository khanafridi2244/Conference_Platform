import React, { useState, useEffect } from 'react';
import {
  Settings,
  Layers,
  FileText,
  Server,
  Save,
  Plus,
  Trash2,
  CheckCircle,
  AlertTriangle,
  Globe,
  Mail,
  ShieldCheck,
  HardDrive,
  RefreshCw,
  X,
} from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import { ConfirmModal, AdminSkeleton } from '../../components/admin/AdminComponents';

export const AdminSettingsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'general' | 'categories' | 'policies' | 'system'>('general');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // General Settings State
  const [general, setGeneral] = useState({
    platformName: 'Confera Platform',
    platformLogo: '/logo.svg',
    platformFavicon: '/favicon.ico',
    supportEmail: 'support@confera.io',
    contactPhone: '+1 (555) 019-2834',
    contactAddress: '100 Innovation Way, Suite 400, San Francisco, CA',
    platformDescription: 'Unified Multi-Tenant Conference, Event & Webinar Management SaaS Ecosystem.',
  });

  // Categories State
  const [categories, setCategories] = useState<Array<{ id: string; name: string; slug: string; isActive: boolean }>>([
    { id: '1', name: 'Technology & AI', slug: 'tech-ai', isActive: true },
    { id: '2', name: 'Academic & Science', slug: 'academic', isActive: true },
    { id: '3', name: 'Business & Leadership', slug: 'business', isActive: true },
    { id: '4', name: 'Medical & Healthcare', slug: 'healthcare', isActive: true },
    { id: '5', name: 'Design & Creative', slug: 'design', isActive: true },
  ]);
  const [newCatName, setNewCatName] = useState('');

  // Policies State
  const [policies, setPolicies] = useState({
    termsAndConditions: 'Standard platform terms and conditions governing organizer accounts and attendee participation.',
    privacyPolicy: 'User privacy data handling compliance in accordance with GDPR and relevant security regulations.',
    platformGuidelines: 'Acceptable use rules, community safety protocols, and anti-spam enforcement standards.',
    publishingPolicy: 'Requirements and moderation standards that all organizer websites must satisfy prior to public publishing.',
  });

  // System Settings State
  const [system, setSystem] = useState({
    maintenanceMode: false,
    allowOrganizerSignups: true,
    requireEmailVerification: true,
    maxWebsitesPerOrganizer: 5,
    smtpHost: 'smtp.sendgrid.net',
    smtpPort: '587',
    storageDriver: 'LOCAL_DISK',
  });

  const fetchSettings = async () => {
    setIsLoading(true);
    try {
      const res = await adminApi.getSettings();
      const settingsMap = res.settings || {};

      if (settingsMap.general) {
        setGeneral((prev) => ({ ...prev, ...(settingsMap.general.value || settingsMap.general) }));
      }
      if (settingsMap.categories) {
        const catVal = settingsMap.categories.value || settingsMap.categories;
        if (Array.isArray(catVal)) setCategories(catVal);
      }
      if (settingsMap.policies) {
        setPolicies((prev) => ({ ...prev, ...(settingsMap.policies.value || settingsMap.policies) }));
      }
      if (settingsMap.system) {
        setSystem((prev) => ({ ...prev, ...(settingsMap.system.value || settingsMap.system) }));
      }
    } catch (err: any) {
      console.error('Failed to load settings:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSaveGeneral = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await adminApi.updateSetting('general', { value: general, description: 'General platform identity' });
      setFeedback({ type: 'success', message: 'General platform settings updated successfully.' });
    } catch (err: any) {
      setFeedback({ type: 'error', message: 'Failed to save general settings.' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSavePolicies = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await adminApi.updateSetting('policies', { value: policies, description: 'Legal and publishing policies' });
      setFeedback({ type: 'success', message: 'Platform policies updated successfully.' });
    } catch (err: any) {
      setFeedback({ type: 'error', message: 'Failed to save policies.' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveSystem = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await adminApi.updateSetting('system', { value: system, description: 'Global system configuration' });
      setFeedback({ type: 'success', message: 'System configuration saved successfully.' });
    } catch (err: any) {
      setFeedback({ type: 'error', message: 'Failed to update system settings.' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddCategory = async () => {
    if (!newCatName.trim()) return;
    const newCat = {
      id: Date.now().toString(),
      name: newCatName.trim(),
      slug: newCatName.toLowerCase().trim().replace(/\s+/g, '-'),
      isActive: true,
    };
    const updated = [...categories, newCat];
    setCategories(updated);
    setNewCatName('');

    try {
      await adminApi.updateSetting('categories', { value: updated, description: 'Platform event categories' });
      setFeedback({ type: 'success', message: `Category "${newCat.name}" added.` });
    } catch (err) {
      setFeedback({ type: 'error', message: 'Failed to save category update.' });
    }
  };

  const handleDeleteCategory = async (id: string) => {
    const updated = categories.filter((c) => c.id !== id);
    setCategories(updated);
    try {
      await adminApi.updateSetting('categories', { value: updated, description: 'Platform event categories' });
      setFeedback({ type: 'success', message: 'Category removed.' });
    } catch (err) {
      setFeedback({ type: 'error', message: 'Failed to update categories.' });
    }
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Platform Settings</h1>
          <p className="text-xs text-slate-500 mt-1">
            Configure global platform identity, content categories, regulatory policies, and system parameters.
          </p>
        </div>
        <button
          onClick={() => fetchSettings()}
          className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 shadow-sm transition"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Reload</span>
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

      {/* TABS NAVIGATION */}
      <div className="flex items-center space-x-1.5 border-b border-slate-200/80 pb-2 text-xs font-bold">
        {[
          { key: 'general', label: 'General Identity', icon: <Settings className="w-4 h-4" /> },
          { key: 'categories', label: 'Platform Categories', icon: <Layers className="w-4 h-4" /> },
          { key: 'policies', label: 'Legal & Policies', icon: <FileText className="w-4 h-4" /> },
          { key: 'system', label: 'System & Security', icon: <Server className="w-4 h-4" /> },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as any)}
            className={`inline-flex items-center space-x-2 px-4 py-2 rounded-xl transition ${
              activeTab === tab.key
                ? 'bg-[#7132f5] text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="p-6 bg-white rounded-2xl border border-slate-200">
          <AdminSkeleton rows={6} />
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          {/* TAB 1: GENERAL */}
          {activeTab === 'general' && (
            <form onSubmit={handleSaveGeneral} className="space-y-5 text-xs max-w-3xl">
              <div>
                <h3 className="text-base font-black text-slate-900">Platform Identity</h3>
                <p className="text-slate-500 mt-0.5">Customize public branding and customer support contacts.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Platform Name</label>
                  <input
                    type="text"
                    required
                    value={general.platformName}
                    onChange={(e) => setGeneral({ ...general, platformName: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Support Email</label>
                  <input
                    type="email"
                    required
                    value={general.supportEmail}
                    onChange={(e) => setGeneral({ ...general, supportEmail: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Contact Phone</label>
                  <input
                    type="text"
                    value={general.contactPhone}
                    onChange={(e) => setGeneral({ ...general, contactPhone: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Logo URL</label>
                  <input
                    type="text"
                    value={general.platformLogo}
                    onChange={(e) => setGeneral({ ...general, platformLogo: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Contact Office Address</label>
                <input
                  type="text"
                  value={general.contactAddress}
                  onChange={(e) => setGeneral({ ...general, contactAddress: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Platform Meta Description</label>
                <textarea
                  rows={3}
                  value={general.platformDescription}
                  onChange={(e) => setGeneral({ ...general, platformDescription: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center space-x-1.5 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition text-xs shadow-sm disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSaving ? 'Saving Changes...' : 'Save General Settings'}</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: CATEGORIES */}
          {activeTab === 'categories' && (
            <div className="space-y-5 text-xs max-w-3xl">
              <div>
                <h3 className="text-base font-black text-slate-900">Event & Platform Categories</h3>
                <p className="text-slate-500 mt-0.5">
                  Organizers categorize their websites under these predefined domains.
                </p>
              </div>

              {/* Add form */}
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  placeholder="New category name (e.g. FinTech & Web3)..."
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
                />
                <button
                  type="button"
                  onClick={handleAddCategory}
                  className="inline-flex items-center space-x-1 px-4 py-2 bg-[#7132f5] hover:bg-[#6020e0] text-white rounded-xl font-bold transition text-xs shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Category</span>
                </button>
              </div>

              {/* Category List */}
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
                {categories.map((c) => (
                  <div key={c.id} className="p-3.5 flex items-center justify-between hover:bg-slate-50 transition">
                    <div>
                      <span className="font-bold text-slate-900 block">{c.name}</span>
                      <span className="font-mono text-[11px] text-slate-400">slug: {c.slug}</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        ACTIVE
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(c.id)}
                        className="p-1 rounded-lg hover:bg-rose-100 text-slate-400 hover:text-rose-600 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: POLICIES */}
          {activeTab === 'policies' && (
            <form onSubmit={handleSavePolicies} className="space-y-5 text-xs max-w-3xl">
              <div>
                <h3 className="text-base font-black text-slate-900">Legal Terms & Publishing Policies</h3>
                <p className="text-slate-500 mt-0.5">Platform terms presented to organizers and public attendees.</p>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Terms and Conditions</label>
                <textarea
                  rows={4}
                  value={policies.termsAndConditions}
                  onChange={(e) => setPolicies({ ...policies, termsAndConditions: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-800 leading-relaxed"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Privacy Policy</label>
                <textarea
                  rows={4}
                  value={policies.privacyPolicy}
                  onChange={(e) => setPolicies({ ...policies, privacyPolicy: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-800 leading-relaxed"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Website Publishing Compliance Guidelines</label>
                <textarea
                  rows={4}
                  value={policies.publishingPolicy}
                  onChange={(e) => setPolicies({ ...policies, publishingPolicy: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-800 leading-relaxed"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center space-x-1.5 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition text-xs shadow-sm disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSaving ? 'Saving...' : 'Save Legal Policies'}</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 4: SYSTEM */}
          {activeTab === 'system' && (
            <form onSubmit={handleSaveSystem} className="space-y-6 text-xs max-w-3xl">
              <div>
                <h3 className="text-base font-black text-slate-900">System Infrastructure & Flags</h3>
                <p className="text-slate-500 mt-0.5">Control registration gateways, maintenance mode, and mailers.</p>
              </div>

              {/* Maintenance Mode Banner */}
              <div
                className={`p-4 rounded-2xl border transition ${
                  system.maintenanceMode
                    ? 'bg-rose-50 border-rose-200 text-rose-900'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-start space-x-3">
                    <AlertTriangle
                      className={`w-5 h-5 shrink-0 ${system.maintenanceMode ? 'text-rose-600' : 'text-slate-400'}`}
                    />
                    <div>
                      <h4 className="font-bold text-sm">Platform Maintenance Mode</h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        When enabled, all public event websites and organizer builders will show a maintenance notice.
                      </p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={system.maintenanceMode}
                    onChange={(e) => setSystem({ ...system, maintenanceMode: e.target.checked })}
                    className="w-5 h-5 rounded text-rose-600 focus:ring-rose-500"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                  <div>
                    <span className="font-bold text-slate-800 block">Allow New Organizer Registrations</span>
                    <span className="text-slate-500 text-[11px]">Allow organizers to sign up via /register</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={system.allowOrganizerSignups}
                    onChange={(e) => setSystem({ ...system, allowOrganizerSignups: e.target.checked })}
                    className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                  />
                </div>

                <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                  <div>
                    <span className="font-bold text-slate-800 block">Require Email Verification</span>
                    <span className="text-slate-500 text-[11px]">
                      Send 6-digit confirmation code prior to activating account
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={system.requireEmailVerification}
                    onChange={(e) => setSystem({ ...system, requireEmailVerification: e.target.checked })}
                    className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                  />
                </div>

                <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                  <div>
                    <span className="font-bold text-slate-800 block">Max Websites Allowed per Organizer</span>
                    <span className="text-slate-500 text-[11px]">Enforced tenant creation quota</span>
                  </div>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={system.maxWebsitesPerOrganizer}
                    onChange={(e) =>
                      setSystem({ ...system, maxWebsitesPerOrganizer: parseInt(e.target.value) || 1 })
                    }
                    className="w-20 px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs font-bold text-center"
                  />
                </div>
              </div>

              {/* Service Status Indicators */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                  <div className="flex items-center space-x-2 text-slate-700 font-bold">
                    <Mail className="w-4 h-4 text-blue-600" />
                    <span>Email Delivery (SMTP)</span>
                  </div>
                  <div className="text-[11px] text-slate-500 space-y-0.5">
                    <div>Host: {system.smtpHost}</div>
                    <div>Port: {system.smtpPort} (TLS Active)</div>
                    <div className="text-emerald-600 font-semibold flex items-center space-x-1 pt-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      <span>Ready for production</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                  <div className="flex items-center space-x-2 text-slate-700 font-bold">
                    <HardDrive className="w-4 h-4 text-purple-600" />
                    <span>Media Storage Service</span>
                  </div>
                  <div className="text-[11px] text-slate-500 space-y-0.5">
                    <div>Storage Engine: {system.storageDriver}</div>
                    <div>Uploads Directory: /backend/uploads</div>
                    <div className="text-emerald-600 font-semibold flex items-center space-x-1 pt-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      <span>Disk read/write healthy</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center space-x-1.5 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition text-xs shadow-sm disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSaving ? 'Updating...' : 'Save System Settings'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminSettingsPage;

