import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Zap, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

interface TemplatePreviewShellProps {
  templateKey: string;
  templateName: string;
  children: React.ReactNode;
}

/**
 * Shared wrapper for standalone /templates/* previews.
 * Provides a direct "Back to Home" link (to organizer /dashboard when signed in,
 * or / otherwise) without relying on browser history or altering template layouts.
 */
export const TemplatePreviewShell: React.FC<TemplatePreviewShellProps> = ({
  templateKey,
  templateName,
  children,
}) => {
  const { isAuthenticated } = useAuth();
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
  const homePath = '/#templates';
  const useTemplatePath = isAuthenticated
    ? `/dashboard?template=${templateKey}`
    : `/register?template=${templateKey}`;

  useEffect(() => {
    let mounted = true;
    api.get('/templates?activeOnly=true')
      .then((res) => {
        const list = res.data?.data;
        if (mounted && Array.isArray(list)) {
          const found = list.some((t: any) => t.key === templateKey);
          setIsAvailable(found);
        }
      })
      .catch(() => {
        if (mounted) setIsAvailable(true);
      });
    return () => {
      mounted = false;
    };
  }, [templateKey]);

  return (
    <div className="min-h-screen flex flex-col">
      <div className="bg-[#16423C]/95 backdrop-blur-md text-white border-b border-[#9BE3C6]/20 px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3 z-50 shadow-md">
        <Link
          to={homePath}
          className="inline-flex items-center space-x-2 text-xs sm:text-sm font-semibold text-[#D7EBE4] hover:text-[#9BE3C6] transition-colors shrink-0"
        >
          <ArrowLeft className="w-4 h-4 text-[#9BE3C6]" />
          <span>Back to Home</span>
        </Link>

        <span className="hidden sm:inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#0D1718]/40 border border-[#9BE3C6]/20 text-xs font-medium text-[#D7EBE4] truncate">
          <span>Template Preview:</span>
          <strong className="text-[#9BE3C6] font-semibold">{templateName}</strong>
        </span>

        {isAvailable === null ? (
        <div className="flex-1 bg-[#F2F6F7] flex items-center justify-center p-6">
          <div className="w-8 h-8 border-2 border-[#16423C] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : isAvailable === false ? (
          <span className="px-3.5 py-1.5 rounded-full bg-white/10 text-[#D7EBE4] text-xs font-semibold">
            Disabled
          </span>
        ) : (
          <Link
            to={useTemplatePath}
            className="inline-flex items-center space-x-1.5 px-4 py-1.5 rounded-full bg-[#4CA986] hover:bg-[#9BE3C6] text-white hover:text-[#0D1718] text-xs font-semibold shadow-sm transition-colors shrink-0"
          >
            <Zap className="w-3.5 h-3.5 fill-current" />
            <span>Use This Template</span>
          </Link>
        )}
      </div>

      {isAvailable === null ? (
        <div className="flex-1 bg-[#F2F6F7] flex items-center justify-center p-6">
          <div className="w-8 h-8 border-2 border-[#16423C] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : isAvailable === false ? (
        <div className="flex-1 bg-[#F2F6F7] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-sm space-y-4">
            <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-[#0D1718]">Template Currently Unavailable</h2>
            <p className="text-sm text-[#4F5757] leading-relaxed">
              The <strong>{templateName}</strong> template has been disabled by platform administration and is not available for new websites.
            </p>
            <Link
              to={homePath}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#16423C] hover:bg-[#4CA986] text-white text-xs font-semibold transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Browse Available Templates</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="flex-1">{children}</div>
      )}
    </div>
  );
};
