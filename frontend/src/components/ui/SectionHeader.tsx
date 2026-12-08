import React from 'react';
import { EyebrowLabel } from './Buttons';

interface SectionHeaderProps {
  icon?: React.ReactNode;
  eyebrow: string;
  title: string;
  centered?: boolean;
  dark?: boolean;
  children?: React.ReactNode;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  icon,
  eyebrow,
  title,
  centered = false,
  dark = false,
  children,
}) => {
  if (centered) {
    return (
      <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
        <EyebrowLabel icon={icon} label={eyebrow} dark={dark} />
        <h2
          className={`mt-4 text-3xl sm:text-4xl font-bold tracking-tight leading-[1.22] ${
            dark ? 'text-white' : 'text-[#101114]'
          }`}
        >
          {title}
        </h2>
        {children && (
          <div
            className={`mt-3.5 text-sm sm:text-base leading-relaxed ${
              dark ? 'text-[#9497a9]' : 'text-[#686b82]'
            }`}
          >
            {children}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr] items-start mb-12 sm:mb-16">
      <div>
        <EyebrowLabel icon={icon} label={eyebrow} dark={dark} />
        <h2
          className={`mt-4 text-3xl sm:text-4xl font-bold tracking-tight leading-[1.22] ${
            dark ? 'text-white' : 'text-[#101114]'
          }`}
        >
          {title}
        </h2>
      </div>
      {children && (
        <div
          className={`lg:pt-8 text-sm sm:text-base leading-relaxed ${
            dark ? 'text-[#9497a9]' : 'text-[#686b82]'
          }`}
        >
          {children}
        </div>
      )}
    </div>
  );
};
