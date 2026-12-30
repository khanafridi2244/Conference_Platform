import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Zap } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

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
  const homePath = '/#templates';
  const useTemplatePath = isAuthenticated
    ? `/dashboard?template=${templateKey}`
    : `/register?template=${templateKey}`;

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

        <Link
          to={useTemplatePath}
          className="inline-flex items-center space-x-1.5 px-4 py-1.5 rounded-full bg-[#4CA986] hover:bg-[#9BE3C6] text-white hover:text-[#0D1718] text-xs font-semibold shadow-sm transition-colors shrink-0"
        >
          <Zap className="w-3.5 h-3.5 fill-current" />
          <span>Use This Template</span>
        </Link>
      </div>

      <div className="flex-1">{children}</div>
    </div>
  );
};
