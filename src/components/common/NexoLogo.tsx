import React from 'react';

interface NexoLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  variant?: 'light' | 'dark';
}

export const NexoLogo: React.FC<NexoLogoProps> = ({
  size = 'md',
  showText = true,
  variant = 'light',
}) => {
  const iconSize = size === 'sm' ? 'w-7 h-7' : size === 'lg' ? 'w-12 h-12' : 'w-8 h-8';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-3xl' : 'text-xl';
  const textColor = variant === 'light' ? 'text-white' : 'text-[#163B65]';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      {/* Connected infinity/link mark inspired by the NEXO visual identity */}
      <svg
        viewBox="0 0 64 38"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconSize} shrink-0`}
        aria-hidden="true"
      >
        <path
          d="M17.5 31C10.5964 31 5 25.4036 5 18.5C5 11.5964 10.5964 6 17.5 6C23.5 6 27.5 11 32 18.5C36.5 26 40.5 31 46.5 31C53.4036 31 59 25.4036 59 18.5C59 11.5964 53.4036 6 46.5 6C40.5 6 36.5 11 32 18.5"
          stroke={variant === 'light' ? '#56A3F5' : '#2878C8'}
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <path
          d="M32 18.5C27.5 26 23.5 31 17.5 31"
          stroke={variant === 'light' ? '#2878C8' : '#163B65'}
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <circle
          cx="46.5"
          cy="6"
          r="4"
          fill={variant === 'light' ? '#93C5FD' : '#2878C8'}
        />
      </svg>
      {showText && (
        <span className={`${textSize} font-extrabold tracking-tight leading-none ${textColor}`}>
          NEXO
        </span>
      )}
    </div>
  );
};
