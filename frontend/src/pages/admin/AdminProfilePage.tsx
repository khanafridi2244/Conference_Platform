import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  User,
  Shield,
  KeyRound,
  Mail,
  Phone,
  Save,
  CheckCircle,
  AlertCircle,
  LogOut,
  Clock,
  Sparkles,
  X,
  Camera,
  Trash2,
  Loader2,
} from 'lucide-react';
import { api, uploadProfileAvatar, deleteProfileAvatar } from '../../services/api';
import { StatusBadge } from '../../components/admin/AdminComponents';

export const AdminProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { logout, updateUser } = useAuth();

  const [profile, setProfile] = useState({
    id: '',
    name: '',
    email: '',
    phone: '',
    bio: '',
    avatarUrl: '',
    role: 'SUPER_ADMIN',
    status: 'ACTIVE',
    createdAt: '',
  });
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchProfile = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/auth/me');
      const u = res.data.data?.user || res.data.user || {};
      setProfile({
        id: u.id || '',
        name: u.name || '',
        email: u.email || '',
        phone: u.phone || '',
        bio: u.bio || '',
        avatarUrl: u.avatarUrl || '',
        role: u.role || 'SUPER_ADMIN',
        status: u.status || 'ACTIVE',
        createdAt: u.createdAt || '',
      });
    } catch (err: any) {
      console.error('Failed to load profile:', err);
      // Fallback from localStorage
      const userStr = localStorage.getItem('user');
      if (userStr) {
        const u = JSON.parse(userStr);
        setProfile((prev) => ({ ...prev, ...u }));
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    setFeedback(null);
    try {
      const res = await api.put('/auth/profile', {
        name: profile.name,
        phone: profile.phone || undefined,
        bio: profile.bio || undefined,
      });

      // Update AuthContext and local storage
      updateUser({ name: profile.name, phone: profile.phone, bio: profile.bio });

      setFeedback({ type: 'success', message: 'Profile information updated successfully.' });
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to update profile.',
      });
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setFeedback({ type: 'error', message: 'New password and confirmation do not match.' });
      return;
    }

    if (passwordData.newPassword.length < 8) {
      setFeedback({ type: 'error', message: 'Password must be at least 8 characters long.' });
      return;
    }

    setIsChangingPassword(true);
    setFeedback(null);
    try {
      await api.post('/auth/change-password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });

      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setFeedback({ type: 'success', message: 'Password changed successfully.' });
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to change password.',
      });
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Super Admin Profile</h1>
          <p className="text-xs text-slate-500 mt-1">
            Account identity, credentials management, and platform administrative credentials.
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-xs font-bold text-rose-700 shadow-sm transition"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT COLUMN: IDENTITY CARD */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between space-y-6">
          <div className="space-y-4 text-center">
            <div className="relative w-24 h-24 mx-auto group">
              {profile.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile.name}
                  className="w-24 h-24 rounded-3xl object-cover shadow-lg border-2 border-blue-100"
                />
              ) : (
                <div className="w-24 h-24 rounded-3xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-black text-2xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                  {profile.name ? profile.name.substring(0, 2).toUpperCase() : 'SA'}
                </div>
              )}
              <label
                className="absolute inset-0 rounded-3xl bg-black/50 flex items-center justify-center cursor-pointer opacity-0 group-hover:opacity-100 transition"
                title="Upload Profile Picture"
              >
                {isUploadingAvatar ? (
                  <Loader2 className="w-6 h-6 text-white animate-spin" />
                ) : (
                  <Camera className="w-6 h-6 text-white" />
                )}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setIsUploadingAvatar(true);
                    setFeedback(null);
                    try {
                      const data = await uploadProfileAvatar(file);
                      setProfile((prev) => ({ ...prev, avatarUrl: data.url }));
                      updateUser({ avatarUrl: data.url });
                      setFeedback({ type: 'success', message: 'Profile picture uploaded successfully.' });
                    } catch (err: any) {
                      setFeedback({ type: 'error', message: err.response?.data?.message || err.message || 'Failed to upload profile picture.' });
                    } finally {
                      setIsUploadingAvatar(false);
                      e.target.value = '';
                    }
                  }}
                />
              </label>
            </div>

            <div className="flex items-center justify-center space-x-2">
              <label className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold cursor-pointer transition">
                <Camera className="w-3 h-3" />
                <span>{profile.avatarUrl ? 'Replace Photo' : 'Upload Photo'}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setIsUploadingAvatar(true);
                    setFeedback(null);
                    try {
                      const data = await uploadProfileAvatar(file);
                      setProfile((prev) => ({ ...prev, avatarUrl: data.url }));
                      updateUser({ avatarUrl: data.url });
                      setFeedback({ type: 'success', message: 'Profile picture uploaded successfully.' });
                    } catch (err: any) {
                      setFeedback({ type: 'error', message: err.response?.data?.message || err.message || 'Failed to upload profile picture.' });
                    } finally {
                      setIsUploadingAvatar(false);
                      e.target.value = '';
                    }
                  }}
                />
              </label>
              {profile.avatarUrl && (
                <button
                  type="button"
                  onClick={async () => {
                    setIsUploadingAvatar(true);
                    try {
                      await deleteProfileAvatar();
                      setProfile((prev) => ({ ...prev, avatarUrl: '' }));
                      updateUser({ avatarUrl: undefined });
                      setFeedback({ type: 'success', message: 'Profile picture removed.' });
                    } catch (err: any) {
                      setFeedback({ type: 'error', message: err.response?.data?.message || 'Failed to remove photo.' });
                    } finally {
                      setIsUploadingAvatar(false);
                    }
                  }}
                  className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 transition"
                  title="Remove Photo"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </div>

            <div>
              <h3 className="text-lg font-black text-slate-900">{profile.name || 'Super Administrator'}</h3>
              <p className="text-xs text-slate-500 mt-0.5">{profile.email}</p>
            </div>

            <div className="inline-flex items-center space-x-2">
              <span className="px-3 py-1 rounded-full text-[11px] font-extrabold bg-blue-50 text-blue-700 border border-blue-200">
                SUPER ADMIN
              </span>
              <StatusBadge status={profile.status} size="sm" />
            </div>
          </div>

          {/* Account Meta List */}
          <div className="space-y-2.5 text-xs border-t border-slate-100 pt-5">
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50">
              <span className="text-slate-500 font-medium">User Identifier</span>
              <span className="font-mono text-slate-700 text-[11px] select-all">
                {profile.id ? `${profile.id.substring(0, 10)}...` : 'System ID'}
              </span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50">
              <span className="text-slate-500 font-medium">Registered Date</span>
              <span className="font-bold text-slate-800">
                {profile.createdAt ? new Date(profile.createdAt).toLocaleDateString() : 'Platform Seed'}
              </span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50">
              <span className="text-slate-500 font-medium">Access Tier</span>
              <span className="font-bold text-emerald-600">Full Unrestricted</span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: FORMS */}
        <div className="lg:col-span-2 space-y-6">
          {/* PROFILE FORM */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
            <div className="pb-4 mb-4 border-b border-slate-100">
              <h3 className="text-sm font-black text-slate-900 flex items-center space-x-2">
                <User className="w-4 h-4 text-blue-600" />
                <span>Profile Information</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Update your administrative display name and telephone contact.
              </p>
            </div>

            <form onSubmit={handleUpdateProfile} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Display Name</label>
                  <input
                    type="text"
                    required
                    value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    disabled
                    value={profile.email}
                    className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-xl text-xs font-medium text-slate-500 cursor-not-allowed"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Phone Number</label>
                <input
                  type="text"
                  placeholder="+1 (555) 000-0000"
                  value={profile.phone}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Biography / Role Summary</label>
                <textarea
                  rows={2}
                  placeholder="Primary executive and security officer..."
                  value={profile.bio}
                  onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
                />
              </div>

              <div className="pt-3 flex justify-end">
                <button
                  type="submit"
                  disabled={isSavingProfile}
                  className="inline-flex items-center space-x-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition text-xs shadow-sm disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isSavingProfile ? 'Saving...' : 'Save Profile'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* CHANGE PASSWORD FORM */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
            <div className="pb-4 mb-4 border-b border-slate-100">
              <h3 className="text-sm font-black text-slate-900 flex items-center space-x-2">
                <KeyRound className="w-4 h-4 text-purple-600" />
                <span>Security & Credentials</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Update your administrative password. Requires your current password.
              </p>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Current Password</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••••••"
                  value={passwordData.currentPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-800"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">New Password</label>
                  <input
                    type="password"
                    required
                    placeholder="At least 8 characters"
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Confirm New Password</label>
                  <input
                    type="password"
                    required
                    placeholder="Re-enter new password"
                    value={passwordData.confirmPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-800"
                  />
                </div>
              </div>

              <div className="pt-3 flex justify-end">
                <button
                  type="submit"
                  disabled={isChangingPassword}
                  className="inline-flex items-center space-x-1.5 px-4 py-2 bg-[#7132f5] hover:bg-[#6020e0] text-white rounded-xl font-bold transition text-xs shadow-sm disabled:opacity-50"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>{isChangingPassword ? 'Updating...' : 'Update Password'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminProfilePage;

