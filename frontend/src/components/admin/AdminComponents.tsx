import React from 'react';
import { AlertTriangle, CheckCircle, Clock, XCircle, ArrowUpRight, ArrowDownRight } from 'lucide-react';

// =============================================================================
// Status Badge Component
// =============================================================================
export const StatusBadge: React.FC<{ status: string; size?: 'sm' | 'md' }> = ({ status, size = 'md' }) => {
  const s = (status || '').toUpperCase();

  const styles: Record<string, { bg: string; text: string; dot: string; radius: string }> = {
    ACTIVE: { bg: 'bg-[rgba(20,158,97,0.16)]', text: 'text-[#026b3f]', dot: 'bg-[#149e61]', radius: 'rounded-[6px]' },
    PUBLISHED: { bg: 'bg-[rgba(20,158,97,0.16)]', text: 'text-[#026b3f]', dot: 'bg-[#149e61]', radius: 'rounded-[6px]' },
    CONFIRMED: { bg: 'bg-[rgba(20,158,97,0.16)]', text: 'text-[#026b3f]', dot: 'bg-[#149e61]', radius: 'rounded-[6px]' },

    DRAFT: { bg: 'bg-[rgba(104,107,130,0.12)]', text: 'text-[#484b5e]', dot: 'bg-[#686b82]', radius: 'rounded-[8px]' },
    PENDING: { bg: 'bg-[rgba(104,107,130,0.12)]', text: 'text-[#484b5e]', dot: 'bg-[#686b82]', radius: 'rounded-[8px]' },
    UPCOMING: { bg: 'bg-[rgba(133,91,251,0.12)]', text: 'text-[#5741d8]', dot: 'bg-[#7132f5]', radius: 'rounded-[6px]' },

    SUSPENDED: { bg: 'bg-red-50', text: 'text-red-700', dot: 'bg-red-500', radius: 'rounded-[6px]' },
    CANCELLED: { bg: 'bg-red-50', text: 'text-red-700', dot: 'bg-red-500', radius: 'rounded-[6px]' },

    ARCHIVED: { bg: 'bg-[#f5f5f8]', text: 'text-[#686b82]', dot: 'bg-[#9497a9]', radius: 'rounded-[8px]' },
    COMPLETED: { bg: 'bg-[rgba(133,91,251,0.12)]', text: 'text-[#5741d8]', dot: 'bg-[#7132f5]', radius: 'rounded-[6px]' },
  };

  const current = styles[s] || { bg: 'bg-[#f5f5f8]', text: 'text-[#686b82]', dot: 'bg-[#686b82]', radius: 'rounded-[6px]' };
  const sizeClasses = size === 'sm' ? 'text-[10px] px-2 py-0.5' : 'text-xs px-2.5 py-1';

  return (
    <span className={`inline-flex items-center space-x-1.5 font-semibold ${current.radius} ${current.bg} ${current.text} ${sizeClasses}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${current.dot}`} />
      <span>{status}</span>
    </span>
  );
};

// =============================================================================
// Metric Stat Card Component
// =============================================================================
export const StatCard: React.FC<{
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  trend?: { value: string; isPositive: boolean };
  color?: 'blue' | 'orange' | 'emerald' | 'purple' | 'amber' | 'rose';
}> = ({ title, value, subtitle, icon, trend }) => {
  return (
    <div className="bg-white rounded-[14px] border border-[#dedee5] p-5 shadow-[0px_4px_24px_rgba(0,0,0,0.03)] hover:border-[#7132f5]/40 transition-colors">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <span className="text-xs font-medium text-[#686b82] uppercase tracking-wider">{title}</span>
          <div className="text-2xl font-bold text-[#101114] tracking-tight">{value}</div>
        </div>
        <div className="w-10 h-10 rounded-[10px] bg-[rgba(133,91,251,0.10)] text-[#7132f5] flex items-center justify-center">
          {icon}
        </div>
      </div>

      {(subtitle || trend) && (
        <div className="mt-3 pt-3 border-t border-[#dedee5]/70 flex items-center justify-between text-xs text-[#686b82]">
          {subtitle && <span>{subtitle}</span>}
          {trend && (
            <span
              className={`inline-flex items-center font-semibold space-x-0.5 ${
                trend.isPositive ? 'text-[#026b3f]' : 'text-red-600'
              }`}
            >
              {trend.isPositive ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
              <span>{trend.value}</span>
            </span>
          )}
        </div>
      )}
    </div>
  );
};

// =============================================================================
// Confirmation Modal Component
// =============================================================================
export const ConfirmModal: React.FC<{
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isDanger?: boolean;
  isLoading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}> = ({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirm Action',
  cancelLabel = 'Cancel',
  isDanger = false,
  isLoading = false,
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#101114]/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-[16px] max-w-md w-full p-6 shadow-[0px_12px_32px_rgba(16,17,20,0.12)] border border-[#dedee5] relative">
        <div className="flex items-start space-x-3.5 mb-4">
          <div
            className={`w-10 h-10 rounded-[10px] flex items-center justify-center shrink-0 ${
              isDanger ? 'bg-red-50 text-red-600' : 'bg-[rgba(133,91,251,0.12)] text-[#7132f5]'
            }`}
          >
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#101114]">{title}</h3>
            <p className="text-xs text-[#686b82] mt-1 leading-relaxed">{message}</p>
          </div>
        </div>

        <div className="flex items-center justify-end space-x-2.5 pt-4 border-t border-[#dedee5]">
          <button
            type="button"
            disabled={isLoading}
            onClick={onCancel}
            className="px-4 py-2 text-xs font-semibold text-[#686b82] hover:text-[#101114] hover:bg-[rgba(148,151,169,0.08)] rounded-[12px] transition"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={isLoading}
            onClick={onConfirm}
            className={`px-4 py-2 text-xs font-semibold text-white rounded-[12px] transition disabled:opacity-50 ${
              isDanger
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-[#7132f5] hover:bg-[#5741d8]'
            }`}
          >
            {isLoading ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

// =============================================================================
// Admin Skeleton Loader
// =============================================================================
export const AdminSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => {
  return (
    <div className="bg-white rounded-[14px] border border-[#dedee5] p-6 space-y-4 animate-pulse">
      <div className="h-5 bg-[#dedee5] rounded-[6px] w-1/4" />
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="h-10 bg-[#fafafc] rounded-[10px] border border-[#dedee5]/40" />
        ))}
      </div>
    </div>
  );
};

// =============================================================================
// Empty State Component
// =============================================================================
export const EmptyState: React.FC<{
  icon?: React.ReactNode;
  title: string;
  description?: string;
  message?: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, message, action }) => {
  const text = description || message;
  return (
    <div className="bg-white rounded-[14px] border border-[#dedee5] p-10 text-center shadow-[0px_4px_24px_rgba(0,0,0,0.03)]">
      {icon && (
        <div className="w-12 h-12 rounded-[12px] bg-[rgba(133,91,251,0.10)] text-[#7132f5] flex items-center justify-center mx-auto mb-3">
          {icon}
        </div>
      )}
      <h3 className="text-base font-bold text-[#101114]">{title}</h3>
      {text && <p className="text-xs text-[#686b82] mt-1 max-w-sm mx-auto leading-relaxed">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
};
