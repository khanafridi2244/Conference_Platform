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
      <div className="bg-[#0f172a] text-white border-b border-white/10 px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3 z-50">
        <Link
          to={homePath}
          className="inline-flex items-center space-x-2 text-xs sm:text-sm font-bold text-slate-200 hover:text-[#f97316] transition-colors shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>

        <span className="hidden sm:inline-block text-xs font-semibold text-slate-400 truncate">
          Template Preview: <strong className="text-white">{templateName}</strong>
        </span>

        <Link
          to={useTemplatePath}
          className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full bg-[#f97316] hover:bg-[#ea580c] text-white text-xs font-bold shadow-sm transition shrink-0"
        >
          <Zap className="w-3.5 h-3.5 fill-white" />
          <span>Use This Template</span>
        </Link>
      </div>

      <div className="flex-1">{children}</div>
    </div>
  );
};
