import React from 'react';
import { Lock } from 'lucide-react';

export const REGISTRATION_UNAVAILABLE_MESSAGE =
  'Registration is currently unavailable. Please check back when the organizer officially publishes this conference website.';

/**
 * Returns true when a template is in preview mode or its tenant website is not yet published.
 */
export function isSiteRegistrationLocked(isLivePreview?: boolean, site?: any): boolean {
  if (isLivePreview) return true;
  if (!site?.isPublished) return true;
  if (site?.status && site.status !== 'PUBLISHED') return true;
  return false;
}

interface RegistrationLockedNoticeProps {
  dark?: boolean;
  onClose?: () => void;
}

export const RegistrationLockedNotice: React.FC<RegistrationLockedNoticeProps> = ({
  dark = false,
  onClose,
}) => {
  return (
    <div
      className={`text-center py-6 px-4 rounded-2xl border space-y-4 ${
        dark
          ? 'bg-white/5 border-white/15 text-slate-100'
          : 'bg-amber-50/70 border-amber-200 text-slate-900'
      }`}
    >
      <div
        className={`w-12 h-12 rounded-2xl flex items-center justify-center mx-auto ${
          dark ? 'bg-amber-500/20 text-amber-400' : 'bg-amber-100 text-amber-700'
        }`}
      >
        <Lock className="w-6 h-6" />
      </div>
      <div className="space-y-1.5">
        <h3 className={`text-lg font-extrabold ${dark ? 'text-white' : 'text-slate-900'}`}>
          Registration Unavailable
        </h3>
        <p className={`text-xs sm:text-sm leading-relaxed max-w-md mx-auto ${dark ? 'text-slate-300' : 'text-slate-600'}`}>
          {REGISTRATION_UNAVAILABLE_MESSAGE}
        </p>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className={`px-6 py-2.5 rounded-full text-xs font-bold transition ${
            dark
              ? 'bg-white/10 hover:bg-white/20 text-white border border-white/20'
              : 'bg-slate-900 hover:bg-slate-800 text-white'
          }`}
        >
          Close
        </button>
      )}
    </div>
  );
};
