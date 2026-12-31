import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  Globe,
  LayoutTemplate,
  FileBarChart,
  ShieldAlert,
  Bell,
  Settings,
  User,
  LogOut,
  Search,
  Menu,
  X,
  ExternalLink,
  ChevronRight,
  Shield,
  Sparkles,
  CreditCard,
} from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import { AdminRealtimeProvider, useAdminRealtime } from '../../context/AdminRealtimeContext';

interface AdminLayoutProps {
  children?: React.ReactNode;
}

const AdminLayoutInner: React.FC<AdminLayoutProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Navigation Items
  const navItems = [
    { label: 'Overview', path: '/admin', icon: <LayoutDashboard className="w-4 h-4" /> },
    { label: 'Organizers', path: '/admin/organizers', icon: <Users className="w-4 h-4" /> },
    { label: 'Websites', path: '/admin/websites', icon: <Globe className="w-4 h-4" /> },
    { label: 'Templates', path: '/admin/templates', icon: <LayoutTemplate className="w-4 h-4" /> },
    { label: 'Reports & Analytics', path: '/admin/reports', icon: <FileBarChart className="w-4 h-4" /> },
    { label: 'Payments', path: '/admin/payments', icon: <CreditCard className="w-4 h-4" /> },
    { label: 'Audit Logs', path: '/admin/audit-logs', icon: <ShieldAlert className="w-4 h-4" /> },
    { label: 'Notifications', path: '/admin/notifications', icon: <Bell className="w-4 h-4" />, badge: unreadCount },
    { label: 'Platform Settings', path: '/admin/settings', icon: <Settings className="w-4 h-4" /> },
    { label: 'Admin Profile', path: '/admin/profile', icon: <User className="w-4 h-4" /> },
  ];

  const fetchNotificationBadge = async () => {
    try {
      const data = await adminApi.getNotifications({ limit: 5, unreadOnly: true });
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (err) {
      // Non-blocking
    }
  };

  useEffect(() => {
    fetchNotificationBadge();
  }, []);

  useAdminRealtime(() => {
    fetchNotificationBadge();
  });

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleGlobalSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!globalSearch.trim()) return;
    navigate(`/admin/organizers?search=${encodeURIComponent(globalSearch.trim())}`);
  };

  // Breadcrumbs Generator
  const getBreadcrumbs = () => {
    const parts = location.pathname.split('/').filter(Boolean);
    if (parts.length <= 1) return [{ label: 'Console', path: '/admin' }];

    const breadcrumbs = [{ label: 'Console', path: '/admin' }];
    let currentPath = '/admin';

    for (let i = 1; i < parts.length; i++) {
      currentPath += `/${parts[i]}`;
      const label = parts[i].charAt(0).toUpperCase() + parts[i].slice(1).replace(/-/g, ' ');
      breadcrumbs.push({ label, path: currentPath });
    }
    return breadcrumbs;
  };

  return (
    <div className="min-h-screen bg-[#fafafc] flex text-[#101114] font-sans selection:bg-[#7132f5] selection:text-white">
      {/* 1. SIDEBAR (DESKTOP) */}
      <aside className="hidden lg:flex flex-col w-64 bg-[#101114] text-[#9497a9] border-r border-[#262935] shrink-0 select-none">
        {/* Brand Header */}
        <div className="h-16 flex items-center px-6 border-b border-[#262935] justify-between">
          <Link to="/admin" className="flex items-center space-x-2.5 group">
            <div className="w-8 h-8 rounded-[10px] bg-[#7132f5] flex items-center justify-center text-white shadow-[0px_2px_8px_rgba(113,50,245,0.25)] group-hover:bg-[#5741d8] transition-colors">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="font-bold text-white text-sm tracking-tight block">CONFERA</span>
              <span className="text-[10px] text-[#7132f5] font-semibold uppercase tracking-wider block -mt-0.5">
                SUPER ADMIN
              </span>
            </div>
          </Link>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 py-5 px-3 space-y-1 overflow-y-auto">
          <div className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-wider text-[#686b82]">
            Platform Governance
          </div>

          {navItems.map((item) => {
            const isActive =
              item.path === '/admin'
                ? location.pathname === '/admin'
                : location.pathname.startsWith(item.path);

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-[12px] text-xs font-semibold transition-all ${isActive
                  ? 'bg-[#7132f5] text-white shadow-[0px_1px_4px_rgba(16,24,40,0.04)]'
                  : 'text-[#9497a9] hover:text-white hover:bg-[rgba(148,151,169,0.08)]'
                  }`}
              >
                <div className="flex items-center space-x-3">
                  <span className={isActive ? 'text-white' : 'text-[#9497a9]'}>{item.icon}</span>
                  <span>{item.label}</span>
                </div>
                {item.badge && item.badge > 0 ? (
                  <span className="px-1.5 py-0.5 rounded-[6px] text-[10px] font-bold bg-red-600 text-white">
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        {/* Quick Workspace Switcher & Status */}
        <div className="p-4 border-t border-[#262935] space-y-3">
          <Link
            to="/dashboard"
            className="w-full flex items-center justify-between px-3 py-2 rounded-[12px] bg-[#181a20] border border-[#262935] text-xs text-[#9497a9] hover:text-white hover:border-[#dedee5]/20 transition"
            title="Switch to Organizer Portal"
          >
            <div className="flex items-center space-x-2 truncate">
              <Sparkles className="w-3.5 h-3.5 text-[#7132f5]" />
              <span className="truncate">Organizer Workspace</span>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-[#686b82] shrink-0" />
          </Link>

          <div className="flex items-center justify-between px-2 text-[11px] text-[#686b82]">
            <span>Confera v2.4</span>
            <span className="flex items-center space-x-1 text-[#149e61]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#149e61]" />
              <span>Multi-Tenant Online</span>
            </span>
          </div>
        </div>
      </aside>

      {/* 2. MOBILE DRAWER SIDEBAR */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#101114]/70 backdrop-blur-sm transition-opacity"
            onClick={() => setSidebarOpen(false)}
          />

          <div className="relative w-72 max-w-full bg-[#101114] text-[#9497a9] flex flex-col z-50 shadow-2xl">
            <div className="h-16 flex items-center px-6 border-b border-[#262935] justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-[10px] bg-[#7132f5] flex items-center justify-center text-white">
                  <Shield className="w-4 h-4" />
                </div>
                <span className="font-bold text-white text-sm">SUPER ADMIN</span>
              </div>
              <button
                onClick={() => setSidebarOpen(false)}
                className="p-1 rounded-[8px] text-[#9497a9] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 py-5 px-3 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const isActive =
                  item.path === '/admin'
                    ? location.pathname === '/admin'
                    : location.pathname.startsWith(item.path);

                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center justify-between px-3.5 py-3 rounded-[12px] text-xs font-semibold ${isActive ? 'bg-[#7132f5] text-white' : 'text-[#9497a9] hover:text-white hover:bg-[rgba(148,151,169,0.08)]'
                      }`}
                  >
                    <div className="flex items-center space-x-3">
                      <span>{item.icon}</span>
                      <span>{item.label}</span>
                    </div>
                    {item.badge && item.badge > 0 && (
                      <span className="px-1.5 py-0.5 rounded-[6px] text-[10px] font-bold bg-red-600 text-white">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>

            <div className="p-4 border-t border-[#262935]">
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center space-x-2 py-2.5 rounded-[12px] bg-red-950/40 border border-red-800/50 text-red-400 hover:bg-red-900/40 text-xs font-semibold"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. MAIN CONTENT WRAPPER */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* TOP NAVBAR */}
        <header className="h-16 bg-white border-b border-[#dedee5] px-4 sm:px-6 lg:px-8 flex items-center justify-between sticky top-0 z-30">
          {/* Left: Mobile hamburger & Global Search */}
          <div className="flex items-center space-x-3 sm:space-x-4 flex-1 max-w-lg">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 rounded-[12px] text-[#686b82] hover:text-[#101114] hover:bg-[rgba(148,151,169,0.08)] lg:hidden"
            >
              <Menu className="w-5 h-5" />
            </button>

            <form onSubmit={handleGlobalSearchSubmit} className="relative w-full max-w-sm">
              <Search className="w-4 h-4 text-[#9497a9] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search organizers, websites..."
                className="w-full pl-9 pr-3.5 py-2 rounded-[12px] border border-[#dedee5] bg-white text-xs text-[#101114] placeholder-[#9497a9] focus:outline-none focus:border-[#7132f5] transition"
              />
            </form>
          </div>

          {/* Right Controls: Notifications & Profile */}
          <div className="flex items-center space-x-3">
            {/* Notifications Popover */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  setShowProfileMenu(false);
                }}
                className="relative p-2 rounded-[12px] text-[#686b82] hover:text-[#101114] hover:bg-[rgba(148,151,169,0.08)] transition"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-600 ring-2 ring-white" />
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-[calc(100vw-2rem)] sm:w-80 max-w-sm bg-white rounded-[14px] shadow-[0px_12px_32px_rgba(16,17,20,0.08)] border border-[#dedee5] py-3 z-50">
                  <div className="px-4 pb-2 border-b border-[#dedee5] flex items-center justify-between">
                    <span className="font-bold text-xs text-[#101114]">Platform Alerts</span>
                    <Link
                      to="/admin/notifications"
                      onClick={() => setShowNotifications(false)}
                      className="text-[11px] font-semibold text-[#7132f5] hover:underline"
                    >
                      View All
                    </Link>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#dedee5]/50">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-center text-xs text-[#686b82]">
                        No new notifications
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div key={n.id} className="p-3 hover:bg-[#fafafc] text-xs transition">
                          <p className="font-bold text-[#101114]">{n.title}</p>
                          <p className="text-[#686b82] text-[11px] mt-0.5 line-clamp-2">{n.body}</p>
                          <span className="text-[10px] text-[#9497a9] mt-1 block">
                            {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowProfileMenu(!showProfileMenu);
                  setShowNotifications(false);
                }}
                className="flex items-center space-x-2.5 p-1.5 rounded-[12px] hover:bg-[rgba(148,151,169,0.08)] transition select-none"
              >
                <div className="w-8 h-8 rounded-full bg-[#7132f5] text-white font-bold flex items-center justify-center text-xs shadow-sm">
                  {user?.name?.[0]?.toUpperCase() || 'A'}
                </div>
                <div className="hidden sm:block text-left">
                  <div className="font-bold text-xs text-[#101114] leading-tight">
                    {user?.name || 'Super Admin'}
                  </div>
                  <div className="text-[10px] font-semibold text-[#7132f5] uppercase">Platform Admin</div>
                </div>
              </button>

              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-52 bg-white rounded-[14px] shadow-[0px_12px_32px_rgba(16,17,20,0.08)] border border-[#dedee5] py-2 z-50 divide-y divide-[#dedee5]/60">
                  <div className="px-4 py-2.5">
                    <p className="text-xs font-bold text-[#101114] truncate">{user?.name}</p>
                    <p className="text-[11px] text-[#686b82] truncate">{user?.email}</p>
                  </div>
                  <div className="py-1">
                    <Link
                      to="/admin/profile"
                      onClick={() => setShowProfileMenu(false)}
                      className="flex items-center space-x-2.5 px-4 py-2 text-xs font-medium text-[#101114] hover:bg-[#fafafc]"
                    >
                      <User className="w-3.5 h-3.5 text-[#686b82]" />
                      <span>Admin Profile</span>
                    </Link>
                    <Link
                      to="/admin/settings"
                      onClick={() => setShowProfileMenu(false)}
                      className="flex items-center space-x-2.5 px-4 py-2 text-xs font-medium text-[#101114] hover:bg-[#fafafc]"
                    >
                      <Settings className="w-3.5 h-3.5 text-[#686b82]" />
                      <span>Platform Settings</span>
                    </Link>
                    <Link
                      to="/dashboard"
                      onClick={() => setShowProfileMenu(false)}
                      className="flex items-center space-x-2.5 px-4 py-2 text-xs font-medium text-[#7132f5] hover:bg-[rgba(133,91,251,0.06)]"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#7132f5]" />
                      <span>Organizer Workspace</span>
                    </Link>
                  </div>
                  <div className="py-1">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center space-x-2.5 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 transition"
                    >
                      <LogOut className="w-3.5 h-3.5 text-red-600" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* BREADCRUMB BAR */}
        <div className="bg-white border-b border-[#dedee5] px-4 sm:px-6 lg:px-8 py-2.5 flex items-center text-xs text-[#686b82]">
          <div className="flex items-center space-x-1.5 flex-wrap">
            {getBreadcrumbs().map((b, idx, arr) => (
              <React.Fragment key={b.path}>
                {idx > 0 && <ChevronRight className="w-3 h-3 text-[#9497a9] shrink-0" />}
                {idx === arr.length - 1 ? (
                  <span className="font-bold text-[#101114]">{b.label}</span>
                ) : (
                  <Link to={b.path} className="hover:text-[#7132f5] transition font-medium">
                    {b.label}
                  </Link>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* MAIN PAGE CONTENT */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children || <Outlet />}
        </main>
      </div>
    </div>
  );
};

export const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => (
  <AdminRealtimeProvider>
    <AdminLayoutInner>{children}</AdminLayoutInner>
  </AdminRealtimeProvider>
);

export default AdminLayout;
