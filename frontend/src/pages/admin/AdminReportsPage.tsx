import React, { useState, useEffect } from 'react';
import {
  FileBarChart,
  Download,
  Printer,
  Calendar,
  Users,
  Globe,
  Ticket,
  TrendingUp,
  FileCheck2,
  FileEdit,
  RefreshCw,
  PieChart,
} from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import { useAdminRealtime } from '../../context/AdminRealtimeContext';
import { StatCard, AdminSkeleton } from '../../components/admin/AdminComponents';

export const AdminReportsPage: React.FC = () => {
  const [range, setRange] = useState('30d');
  const [reportData, setReportData] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchReports = async (silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      const res = await adminApi.getReports(range);
      setReportData(res);
    } catch (err: any) {
      console.error('Failed to load reports:', err);
    } finally {
      if (!silent) setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [range]);

  useAdminRealtime(() => {
    fetchReports(true);
  });

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 print:p-0">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Reports & Executive Analytics</h1>
          <p className="text-xs text-slate-500 mt-1">
            Aggregated platform performance, adoption metrics, and data export suite.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Printable view */}
          <button
            onClick={handlePrint}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 shadow-sm transition"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Report</span>
          </button>

          {/* Export Dropdown / Buttons */}
          <div className="flex items-center space-x-1">
            <a
              href={adminApi.getExportUrl('organizers')}
              download
              className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-[#7132f5] hover:bg-[#6020e0] text-white text-xs font-bold shadow-sm transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Organizers</span>
            </a>
            <a
              href={adminApi.getExportUrl('websites')}
              download
              className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Websites</span>
            </a>
          </div>
        </div>
      </div>

      {/* PRINT HEADER ONLY VISIBLE DURING PRINT */}
      <div className="hidden print:block pb-4 border-b border-slate-300">
        <h1 className="text-xl font-bold text-slate-900">Confera Platform - Executive Analytics Report</h1>
        <p className="text-xs text-slate-500">
          Generated on {new Date().toLocaleString()} | Period Scope: {range.toUpperCase()}
        </p>
      </div>

      {/* PERIOD SELECTOR TABS */}
      <div className="flex items-center space-x-1.5 bg-white p-2 rounded-2xl border border-slate-200 text-xs font-bold w-fit print:hidden">
        <span className="px-2 text-slate-400 uppercase tracking-wider text-[10px]">Scope:</span>
        {[
          { key: '7d', label: 'Last 7 Days' },
          { key: '30d', label: 'Last 30 Days' },
          { key: '90d', label: 'Last 90 Days' },
          { key: '1y', label: 'Last 1 Year' },
          { key: 'all', label: 'All-Time' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setRange(tab.key)}
            className={`px-3 py-1.5 rounded-xl transition ${
              range === tab.key ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-28 bg-slate-100 rounded-2xl animate-pulse" />
            ))}
          </div>
          <AdminSkeleton rows={6} />
        </div>
      ) : !reportData ? (
        <div className="p-8 text-center text-slate-400 bg-white rounded-2xl border border-slate-200">
          No reporting data available for this range.
        </div>
      ) : (
        <div className="space-y-6">
          {/* STATS ROW */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              title="Organizers Acquired"
              value={reportData.metrics?.organizersCount || 0}
              subtitle={`In selected period (${range})`}
              icon={<Users className="w-5 h-5" />}
              color="blue"
            />
            <StatCard
              title="Websites Created"
              value={reportData.metrics?.websitesCount || 0}
              subtitle={`${reportData.metrics?.publishedWebsites || 0} published`}
              icon={<Globe className="w-5 h-5" />}
              color="purple"
            />
            <StatCard
              title="Registrations Processed"
              value={reportData.metrics?.registrationsCount || 0}
              subtitle="Attendee tickets booked"
              icon={<Ticket className="w-5 h-5" />}
              color="emerald"
            />
          </div>

          {/* DISTRIBUTION GRIDS */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Website Status Comparison */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-1.5">
                  <Globe className="w-4 h-4 text-blue-600" />
                  <span>Website Publishing Status</span>
                </h3>
                <span className="text-xs text-slate-400">Total: {reportData.metrics?.websitesCount || 0}</span>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <div className="flex justify-between font-bold text-slate-700 mb-1">
                    <span>Published Websites</span>
                    <span>{reportData.metrics?.publishedWebsites || 0}</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                    <div
                      style={{
                        width: `${Math.round(
                          ((reportData.metrics?.publishedWebsites || 0) /
                            (reportData.metrics?.websitesCount || 1)) *
                            100
                        )}%`,
                      }}
                      className="bg-emerald-500 h-full rounded-full transition-all"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-bold text-slate-700 mb-1">
                    <span>Draft Websites</span>
                    <span>{reportData.metrics?.draftWebsites || 0}</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                    <div
                      style={{
                        width: `${Math.round(
                          ((reportData.metrics?.draftWebsites || 0) /
                            (reportData.metrics?.websitesCount || 1)) *
                            100
                        )}%`,
                      }}
                      className="bg-amber-500 h-full rounded-full transition-all"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-bold text-slate-700 mb-1">
                    <span>Suspended / Moderated</span>
                    <span>{reportData.metrics?.suspendedWebsites || 0}</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                    <div
                      style={{
                        width: `${Math.round(
                          ((reportData.metrics?.suspendedWebsites || 0) /
                            (reportData.metrics?.websitesCount || 1)) *
                            100
                        )}%`,
                      }}
                      className="bg-rose-500 h-full rounded-full transition-all"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Event Formats Distribution */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-1.5">
                  <PieChart className="w-4 h-4 text-purple-600" />
                  <span>Hosted Event Formats</span>
                </h3>
                <span className="text-xs text-slate-400">Classifications</span>
              </div>

              <div className="space-y-3 text-xs">
                {(reportData.breakdowns?.eventTypeBreakdown || []).map((item: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
                    <span className="font-bold text-slate-800">{item.eventType}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-700 font-bold text-xs">
                      {item._count?.id || 0} sites
                    </span>
                  </div>
                ))}
                {(!reportData.breakdowns?.eventTypeBreakdown ||
                  reportData.breakdowns.eventTypeBreakdown.length === 0) && (
                  <p className="text-slate-400 text-center py-4">No event format breakdown data available.</p>
                )}
              </div>
            </div>
          </div>

          {/* EXPORT DIRECTORY CARD */}
          <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-3xl p-6 text-white shadow-xl print:hidden">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-black">Download Platform Datasets</h3>
                <p className="text-xs text-slate-300 mt-1">
                  Export complete tabular data into formatted CSV files for BI analysis or auditing.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={adminApi.getExportUrl('organizers')}
                  download
                  className="px-4 py-2 bg-white text-slate-900 hover:bg-slate-100 rounded-xl font-bold text-xs transition inline-flex items-center space-x-1.5"
                >
                  <Download className="w-3.5 h-3.5 text-blue-600" />
                  <span>Organizers CSV</span>
                </a>
                <a
                  href={adminApi.getExportUrl('websites')}
                  download
                  className="px-4 py-2 bg-white text-slate-900 hover:bg-slate-100 rounded-xl font-bold text-xs transition inline-flex items-center space-x-1.5"
                >
                  <Download className="w-3.5 h-3.5 text-purple-600" />
                  <span>Websites CSV</span>
                </a>
                <a
                  href={adminApi.getExportUrl('registrations')}
                  download
                  className="px-4 py-2 bg-white text-slate-900 hover:bg-slate-100 rounded-xl font-bold text-xs transition inline-flex items-center space-x-1.5"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Registrations CSV</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminReportsPage;

