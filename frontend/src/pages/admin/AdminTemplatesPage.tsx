import React, { useState, useEffect } from 'react';
import {
  LayoutTemplate,
  Plus,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  ExternalLink,
  Layers,
  Sparkles,
  Search,
  Filter,
  X,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import { useAdminRealtime } from '../../context/AdminRealtimeContext';
import { ConfirmModal, AdminSkeleton, EmptyState } from '../../components/admin/AdminComponents';

export const AdminTemplatesPage: React.FC = () => {
  const [templates, setTemplates] = useState<any[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Modal State for Add / Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<any | null>(null);
  const [formData, setFormData] = useState({
    key: '',
    name: '',
    category: 'Conference',
    description: '',
    thumbnailUrl: '',
    previewUrl: '',
    features: '',
    isActive: true,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete modal
  const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; id: string; name: string }>({
    isOpen: false,
    id: '',
    name: '',
  });

  const fetchTemplates = async (silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      const res = await adminApi.getTemplates({ category: selectedCategory || undefined });
      const list = Array.isArray(res) ? res : (res?.templates || []);
      setTemplates(list);

      // Extract unique categories
      const cats: string[] = Array.from(new Set(list.map((t: any) => t.category).filter(Boolean)));
      if (cats.length > 0) setCategories(cats);
      if (!silent) setFeedback(null);
    } catch (err: any) {
      console.error('Failed to load templates:', err);
      if (!silent) {
        setFeedback({ type: 'error', message: err.response?.data?.message || 'Failed to fetch templates' });
      }
    } finally {
      if (!silent) setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, [selectedCategory]);

  useAdminRealtime(() => {
    fetchTemplates(true);
  });

  const handleOpenAdd = () => {
    setEditingTemplate(null);
    setFormData({
      key: '',
      name: '',
      category: 'Conference',
      description: '',
      thumbnailUrl: '',
      previewUrl: '',
      features: 'Hero Header, Speaker Showcase, Interactive Agenda, Registration Gateway',
      isActive: true,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (t: any) => {
    setEditingTemplate(t);
    const featStr = Array.isArray(t.features) ? t.features.join(', ') : t.features || '';
    setFormData({
      key: t.key,
      name: t.name,
      category: t.category || 'Conference',
      description: t.description || '',
      thumbnailUrl: t.thumbnailUrl || '',
      previewUrl: t.previewUrl || '',
      features: featStr,
      isActive: t.isActive !== false,
    });
    setIsModalOpen(true);
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFeedback(null);

    const featuresList = formData.features
      .split(',')
      .map((f) => f.trim())
      .filter(Boolean);

    try {
      if (editingTemplate) {
        // Update
        await adminApi.updateTemplate(editingTemplate.id, {
          name: formData.name,
          category: formData.category,
          description: formData.description,
          thumbnailUrl: formData.thumbnailUrl,
          previewUrl: formData.previewUrl,
          features: featuresList,
          isActive: formData.isActive,
        });
        setFeedback({ type: 'success', message: `Template "${formData.name}" updated successfully.` });
      } else {
        // Create
        await adminApi.createTemplate({
          key: formData.key.toLowerCase().trim().replace(/\s+/g, '-'),
          name: formData.name,
          category: formData.category,
          description: formData.description,
          thumbnailUrl: formData.thumbnailUrl,
          previewUrl: formData.previewUrl,
          features: featuresList,
          isActive: formData.isActive,
        });
        setFeedback({ type: 'success', message: `Template "${formData.name}" created successfully.` });
      }

      setIsModalOpen(false);
      fetchTemplates();
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to save template configuration.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleActive = async (t: any) => {
    try {
      const newStatus = !t.isActive;
      await adminApi.updateTemplate(t.id, { isActive: newStatus });
      setTemplates((prev) => prev.map((item) => (item.id === t.id ? { ...item, isActive: newStatus } : item)));
      setFeedback({
        type: 'success',
        message: `Template "${t.name}" marked as ${newStatus ? 'Active' : 'Inactive'}.`,
      });
    } catch (err: any) {
      setFeedback({ type: 'error', message: 'Failed to toggle template status.' });
    }
  };

  const handleDeleteTemplate = async () => {
    setIsSubmitting(true);
    try {
      await adminApi.deleteTemplate(deleteConfirm.id);
      setFeedback({ type: 'success', message: `Template "${deleteConfirm.name}" removed.` });
      setTemplates((prev) => prev.filter((t) => t.id !== deleteConfirm.id));
      setDeleteConfirm({ isOpen: false, id: '', name: '' });
    } catch (err: any) {
      setFeedback({ type: 'error', message: 'Failed to delete template.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Template Management</h1>
          <p className="text-xs text-slate-500 mt-1">
            Publish, curate, and configure theme presets made available to organizers during website creation.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => fetchTemplates()}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 shadow-sm transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-bold text-white shadow-sm transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add Template</span>
          </button>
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

      {/* CATEGORY FILTER TABS */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-1 text-xs">
        <button
          onClick={() => setSelectedCategory('')}
          className={`px-3.5 py-1.5 rounded-xl font-bold transition whitespace-nowrap ${
            selectedCategory === ''
              ? 'bg-[#7132f5] text-white shadow-sm'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          All Categories ({templates.length})
        </button>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-1.5 rounded-xl font-bold transition whitespace-nowrap ${
              selectedCategory === cat
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* TEMPLATE GRID */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-72 bg-slate-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : templates.length === 0 ? (
        <EmptyState
          icon={<LayoutTemplate className="w-8 h-8" />}
          title="No templates found"
          description="No design templates are currently available in this category."
          action={
            <button
              onClick={handleOpenAdd}
              className="px-4 py-2 bg-[#7132f5] hover:bg-[#5741d8] text-white text-xs font-semibold rounded-[12px] transition"
            >
              Add First Template
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {templates.map((tpl) => {
            let features: string[] = [];
            if (Array.isArray(tpl.features)) {
              features = tpl.features;
            } else if (typeof tpl.features === 'string' && tpl.features.trim()) {
              try {
                const parsed = JSON.parse(tpl.features);
                features = Array.isArray(parsed) ? parsed : [];
              } catch {
                features = tpl.features.split(',').map((s: string) => s.trim()).filter(Boolean);
              }
            }

            return (
              <div
                key={tpl.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between group"
              >
                <div>
                  {/* Thumbnail / Header */}
                  <div className="h-36 bg-[#7132f5] relative overflow-hidden flex items-center justify-center">
                    {tpl.thumbnailUrl ? (
                      <img
                        src={tpl.thumbnailUrl}
                        alt={tpl.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-slate-400 space-y-2 p-4 text-center">
                        <Sparkles className="w-8 h-8 text-blue-400/80" />
                        <span className="text-xs font-bold text-slate-200">{tpl.name}</span>
                        <span className="text-[10px] text-slate-500 font-mono">key: {tpl.key}</span>
                      </div>
                    )}

                    {/* Category pill */}
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-white/80 backdrop-blur-md text-[10px] font-bold text-[#101114] uppercase tracking-wider">
                      {tpl.category || 'Theme'}
                    </span>

                    {/* Active/Inactive badge */}
                    <span
                      className={`absolute top-3 right-3 px-2 py-0.5 rounded-full text-[10px] font-bold shadow-sm ${
                        tpl.isActive
                          ? 'bg-emerald-500 text-white'
                          : 'bg-[#f0f0f5] text-[#686b82]'
                      }`}
                    >
                      {tpl.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>

                  {/* Body Content */}
                  <div className="p-3.5 space-y-2 text-xs">
                    <div>
                      <h3 className="font-black text-sm text-slate-900">{tpl.name}</h3>
                      <p className="text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                        {tpl.description || 'Pre-configured event website theme template.'}
                      </p>
                    </div>

                    {/* Features list */}
                    {features.length > 0 && (
                      <div className="pt-2 flex flex-wrap gap-1.5">
                        {features.slice(0, 3).map((f: string, idx: number) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-semibold"
                          >
                            ✓ {f}
                          </span>
                        ))}
                        {features.length > 3 && (
                          <span className="px-1.5 py-0.5 rounded text-slate-400 text-[10px]">
                            +{features.length - 3} more
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer Controls */}
                <div className="px-3.5 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs">
                  <button
                    onClick={() => handleToggleActive(tpl)}
                    className={`text-[11px] font-bold transition ${
                      tpl.isActive ? 'text-amber-600 hover:text-amber-700' : 'text-emerald-600 hover:text-emerald-700'
                    }`}
                  >
                    {tpl.isActive ? 'Disable' : 'Enable'}
                  </button>

                  <div className="flex items-center space-x-1.5">
                    <a
                      href={tpl.previewUrl || `/templates/${tpl.key}`}
                      target="_blank"
                      rel="noreferrer"
                      className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-600 transition"
                      title="Live Preview"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <button
                      onClick={() => handleOpenEdit(tpl)}
                      className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-600 transition"
                      title="Edit Details"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteConfirm({ isOpen: true, id: tpl.id, name: tpl.name })}
                      className="p-1.5 rounded-lg hover:bg-rose-100 text-rose-600 transition"
                      title="Delete Template"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ADD / EDIT TEMPLATE MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 relative animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-black text-slate-900">
                {editingTemplate ? `Edit Template "${editingTemplate.name}"` : 'Add New Theme Template'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitForm} className="py-4 space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Template Key (Unique Identifier)</label>
                <input
                  type="text"
                  required
                  disabled={!!editingTemplate}
                  placeholder="e.g. tech-summit-dark"
                  value={formData.key}
                  onChange={(e) => setFormData({ ...formData, key: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-800 disabled:opacity-60"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Display Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Modern Tech Summit"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Category</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Conference, Webinar, Tech"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Short summary of this template style and recommended use cases..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Thumbnail Image URL</label>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/..."
                    value={formData.thumbnailUrl}
                    onChange={(e) => setFormData({ ...formData, thumbnailUrl: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Preview Demo URL</label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={formData.previewUrl}
                    onChange={(e) => setFormData({ ...formData, previewUrl: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Key Features (comma-separated)</label>
                <input
                  type="text"
                  placeholder="Hero Section, Speaker Grid, Countdown Timer, Schedule"
                  value={formData.features}
                  onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
                />
              </div>

              <div className="flex items-center space-x-2 pt-2">
                <input
                  type="checkbox"
                  id="tplActive"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300"
                />
                <label htmlFor="tplActive" className="text-xs font-bold text-slate-700 cursor-pointer">
                  Activate template immediately for organizer selection
                </label>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition text-xs disabled:opacity-50"
                >
                  {isSubmitting ? 'Saving...' : editingTemplate ? 'Save Changes' : 'Create Template'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      <ConfirmModal
        isOpen={deleteConfirm.isOpen}
        title="Delete Theme Template?"
        message={`Are you sure you want to permanently delete "${deleteConfirm.name}"? Existing websites created with this template will not be broken, but it will be removed from future selection.`}
        confirmLabel="Yes, Delete Template"
        isDanger={true}
        isLoading={isSubmitting}
        onConfirm={handleDeleteTemplate}
        onCancel={() => setDeleteConfirm({ isOpen: false, id: '', name: '' })}
      />
    </div>
  );
};

export default AdminTemplatesPage;

