import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Globe,
  FileCheck2,
  FileEdit,
  UserCheck,
  Ticket,
  TrendingUp,
  Activity,
  Server,
  ArrowRight,
  RefreshCw,
  ExternalLink,
  ShieldAlert,
  Calendar,
  Layers,
  Clock,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { adminApi, OverviewMetrics } from '../../services/adminApi';
import { useAdminRealtime } from '../../context/AdminRealtimeContext';
import { StatCard, StatusBadge, AdminSkeleton } from '../../components/admin/AdminComponents';

export const AdminOverviewPage: React.FC = () => {
  const [data, setData] = useState<OverviewMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchOverview = async (showRefresh = false, silent = false) => {
    if (showRefresh) setIsRefreshing(true);
    else if (!silent) setIsLoading(true);
    if (!silent) setError(null);

    try {
      const res = await adminApi.getOverview();
      setData(res);
    } catch (err: any) {
      console.error('Failed to load overview:', err);
      if (!silent) {
        setError(err.response?.data?.message || err.message || 'Failed to fetch platform metrics.');
      }
    } finally {
      if (!silent) setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  useAdminRealtime(() => {
    fetchOverview(false, true);
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="h-8 bg-[#dedee5] rounded-[10px] w-48 animate-pulse" />
          <div className="h-9 bg-[#dedee5] rounded-[10px] w-28 animate-pulse" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-28 bg-white border border-[#dedee5] rounded-[14px] animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-80 bg-white border border-[#dedee5] rounded-[14px] animate-pulse" />
          <div className="h-80 bg-white border border-[#dedee5] rounded-[14px] animate-pulse" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-[14px] p-6 text-center text-red-800">
        <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-2" />
        <h3 className="font-bold text-base">Unable to load dashboard data</h3>
        <p className="text-xs text-red-600 mt-1">{error || 'Unknown error occurred.'}</p>
        <button
          onClick={() => fetchOverview()}
          className="mt-4 px-4 py-2 bg-red-600 text-white text-xs font-semibold rounded-[12px] hover:bg-red-700 transition"
        >
          Try Again
        </button>
      </div>
    );
  }

  const { totals, growthTrend, recent, system } = data;

  const maxGrowth = Math.max(
    ...growthTrend.map((g) => Math.max(g.organizers, g.registrations)),
    10
  );

  return (
    <div className="space-y-6">
      {/* PAGE HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#101114] tracking-tight">Platform Command Center</h1>
          <p className="text-xs text-[#686b82] mt-1">
            Real-time telemetry, multi-tenant statistics, and platform operations.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => fetchOverview(true)}
            disabled={isRefreshing}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-[12px] border border-[#dedee5] bg-white hover:bg-[#fafafc] text-xs font-semibold text-[#101114] shadow-[0px_1px_4px_rgba(16,24,40,0.04)] transition disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-[#7132f5]' : ''}`} />
            <span>{isRefreshing ? 'Refreshing...' : 'Refresh'}</span>
          </button>
          <Link
            to="/admin/reports"
            className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-[12px] bg-[#7132f5] hover:bg-[#5741d8] text-xs font-semibold text-white shadow-[0px_1px_4px_rgba(16,24,40,0.04)] transition"
          >
            <span>Full Analytics</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* STAT CARDS ROW */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          title="Total Organizers"
          value={totals.totalOrganizers}
          subtitle="Platform creators"
          icon={<Users className="w-5 h-5 text-[#7132f5]" />}
        />
        <StatCard
          title="Total Websites"
          value={totals.totalWebsites}
          subtitle="Tenants hosted"
          icon={<Globe className="w-5 h-5 text-[#7132f5]" />}
        />
        <StatCard
          title="Published Sites"
          value={totals.publishedWebsites}
          subtitle={`${Math.round((totals.publishedWebsites / (totals.totalWebsites || 1)) * 100)}% of total`}
          icon={<FileCheck2 className="w-5 h-5 text-[#149e61]" />}
        />
        <StatCard
          title="Draft Websites"
          value={totals.draftWebsites}
          subtitle="Under composition"
          icon={<FileEdit className="w-5 h-5 text-[#686b82]" />}
        />
        <StatCard
          title="Total Attendees"
          value={totals.totalAttendees}
          subtitle="Registered accounts"
          icon={<UserCheck className="w-5 h-5 text-[#7132f5]" />}
        />
        <StatCard
          title="Registrations"
          value={totals.totalRegistrations}
          subtitle={`${totals.confirmedRegistrations} confirmed`}
          icon={<Ticket className="w-5 h-5 text-[#149e61]" />}
        />
      </div>

      {/* CHARTS & HEALTH ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* GROWTH & REGISTRATION TREND CHART */}
        <div className="lg:col-span-2 bg-white rounded-[14px] border border-[#dedee5] p-5 shadow-[0px_4px_24px_rgba(0,0,0,0.03)]">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#101114] flex items-center space-x-1.5">
                <TrendingUp className="w-4 h-4 text-[#7132f5]" />
                <span>6-Month Platform Velocity</span>
              </h3>
              <p className="text-xs text-[#686b82] mt-0.5">
                Organizers onboarded vs. Attendee event registrations
              </p>
            </div>
            <div className="flex items-center space-x-4 text-xs font-semibold">
              <span className="flex items-center space-x-1.5 text-[#7132f5]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#7132f5]" />
                <span>Organizers</span>
              </span>
              <span className="flex items-center space-x-1.5 text-[#149e61]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#149e61]" />
                <span>Registrations</span>
              </span>
            </div>
          </div>

          {/* SVG Bar Chart Visualization */}
          <div className="h-64 flex items-end justify-between gap-2 pt-6 pb-2 px-2 border-b border-[#dedee5]">
            {growthTrend.map((item, idx) => {
              const orgHeight = Math.max(Math.round((item.organizers / maxGrowth) * 180), 6);
              const regHeight = Math.max(Math.round((item.registrations / maxGrowth) * 180), 6);

              return (
                <div key={idx} className="flex-1 flex flex-col items-center justify-end h-full group">
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity mb-2 text-[10px] bg-[#101114] text-white rounded-[6px] px-2 py-1 pointer-events-none whitespace-nowrap shadow">
                    Org: {item.organizers} | Reg: {item.registrations}
                  </div>
                  <div className="w-full flex items-end justify-center space-x-1.5 max-w-[48px]">
                    <div
                      style={{ height: `${orgHeight}px` }}
                      className="w-1/2 bg-[#7132f5] hover:bg-[#5741d8] rounded-t-[4px] transition-all"
                      title={`Organizers: ${item.organizers}`}
                    />
                    <div
                      style={{ height: `${regHeight}px` }}
                      className="w-1/2 bg-[#149e61] hover:bg-[#026b3f] rounded-t-[4px] transition-all"
                      title={`Registrations: ${item.registrations}`}
                    />
                  </div>
                  <span className="text-[10px] font-semibold text-[#686b82] mt-2 truncate w-full text-center">
                    {item.month}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="flex items-center justify-between pt-3 text-[11px] text-[#9497a9]">
            <span>Historical trends updated in real time</span>
            <span>Current peak scale: {maxGrowth} units</span>
          </div>
        </div>

        {/* SYSTEM STATUS & HEALTH OVERVIEW */}
        <div className="bg-white rounded-[14px] border border-[#dedee5] p-5 shadow-[0px_4px_24px_rgba(0,0,0,0.03)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-[#101114] flex items-center space-x-1.5">
                <Server className="w-4 h-4 text-[#149e61]" />
                <span>System Operations</span>
              </h3>
              <span className="badge-success px-2 py-0.5 text-[10px] font-semibold">
                ONLINE
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-[10px] bg-[#fafafc] border border-[#dedee5]/60">
                <span className="text-[#686b82] font-medium">Database Host</span>
                <span className="font-bold text-[#101114]">{system?.database || 'PostgreSQL 18'}</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-[10px] bg-[#fafafc] border border-[#dedee5]/60">
                <span className="text-[#686b82] font-medium">Node Runtime</span>
                <span className="font-bold text-[#101114]">{system?.nodeVersion || 'v20+'}</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-[10px] bg-[#fafafc] border border-[#dedee5]/60">
                <span className="text-[#686b82] font-medium">Environment</span>
                <span className="font-bold uppercase tracking-wider text-[#7132f5]">{system?.environment || 'development'}</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-[10px] bg-[#fafafc] border border-[#dedee5]/60">
                <span className="text-[#686b82] font-medium">Memory Footprint</span>
                <span className="font-bold text-[#101114]">
                  {system?.memoryUsedMB} MB / {system?.memoryTotalMB} MB
                </span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-[10px] bg-[#fafafc] border border-[#dedee5]/60">
                <span className="text-[#686b82] font-medium">Uptime</span>
                <span className="font-bold text-[#101114]">
                  {Math.floor((system?.uptimeSeconds || 0) / 3600)}h {Math.floor(((system?.uptimeSeconds || 0) % 3600) / 60)}m
                </span>
              </div>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-[#dedee5] flex items-center justify-between">
            <Link
              to="/admin/settings"
              className="text-xs font-semibold text-[#7132f5] hover:text-[#5741d8] flex items-center space-x-1"
            >
              <span>Platform Config</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <span className="text-[10px] text-[#9497a9]">99.99% target</span>
          </div>
        </div>
      </div>

      {/* BREAKDOWN & RECENT LISTS ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* RECENTLY REGISTERED ORGANIZERS */}
        <div className="bg-white rounded-[14px] border border-[#dedee5] p-5 shadow-[0px_4px_24px_rgba(0,0,0,0.03)]">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#101114] flex items-center space-x-1.5">
                <Users className="w-4 h-4 text-[#7132f5]" />
                <span>Recently Registered Organizers</span>
              </h3>
              <p className="text-xs text-[#686b82] mt-0.5">Newly joined event hosts</p>
            </div>
            <Link
              to="/admin/organizers"
              className="text-xs font-semibold text-[#7132f5] hover:text-[#5741d8] flex items-center space-x-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-[#dedee5]/60">
            {recent.organizers?.length > 0 ? (
              recent.organizers.slice(0, 5).map((org) => (
                <div key={org.id} className="py-3 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-[10px] bg-[rgba(133,91,251,0.12)] text-[#7132f5] font-bold flex items-center justify-center text-xs">
                      {org.name ? org.name.substring(0, 2).toUpperCase() : 'OR'}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#101114]">{org.name || 'Unnamed Organizer'}</h4>
                      <p className="text-[11px] text-[#686b82]">{org.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <StatusBadge status={org.status} size="sm" />
                    <span className="text-[10px] text-[#9497a9]">
                      {new Date(org.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-[#9497a9] py-6 text-center">No recent organizers found.</p>
            )}
          </div>
        </div>

        {/* RECENTLY CREATED WEBSITES */}
        <div className="bg-white rounded-[14px] border border-[#dedee5] p-5 shadow-[0px_4px_24px_rgba(0,0,0,0.03)]">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#101114] flex items-center space-x-1.5">
                <Globe className="w-4 h-4 text-[#7132f5]" />
                <span>Recently Created Websites</span>
              </h3>
              <p className="text-xs text-[#686b82] mt-0.5">Tenant websites created across platform</p>
            </div>
            <Link
              to="/admin/websites"
              className="text-xs font-semibold text-[#7132f5] hover:text-[#5741d8] flex items-center space-x-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-[#dedee5]/60">
            {recent.websites?.length > 0 ? (
              recent.websites.slice(0, 5).map((site) => (
                <div key={site.id} className="py-3 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-[10px] bg-[rgba(133,91,251,0.12)] text-[#7132f5] font-bold flex items-center justify-center text-xs">
                      {site.name ? site.name.substring(0, 2).toUpperCase() : 'WS'}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#101114]">{site.name}</h4>
                      <p className="text-[11px] text-[#686b82]">
                        /{site.slug} • Owner: {site.owner?.name || 'Organizer'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <StatusBadge status={site.status} size="sm" />
                    {site.status === 'PUBLISHED' && (
                      <a
                        href={`/sites/${site.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1 rounded-lg hover:bg-[#fafafc] text-[#686b82] hover:text-[#7132f5] transition"
                        title="View live website"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-[#9497a9] py-6 text-center">No recent websites found.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminOverviewPage;

