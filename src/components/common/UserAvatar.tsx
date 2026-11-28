import React from 'react';
import { UserRole } from '../../types';

interface UserAvatarProps {
  name: string;
  role?: UserRole;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const AVATAR_PALETTES = [
  'from-[#163B65] to-[#2878C8] text-white',
  'from-[#1E4D82] to-[#3B82F6] text-white',
  'from-[#0F766E] to-[#16A36A] text-white',
  'from-[#3730A3] to-[#4F46E5] text-white',
];

export const UserAvatar: React.FC<UserAvatarProps> = ({
  name,
  role,
  size = 'md',
  className = '',
}) => {
  const cleanName = name.replace(/^(Profª\.|Prof\.|Coord\.)\s*/i, '').trim();
  const parts = cleanName.split(/\s+/);
  const initials =
    parts.length >= 2
      ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
      : cleanName.slice(0, 2).toUpperCase();

  // Deterministic color based on name + role
  const hash = name.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const paletteClass =
    role === 'monitor'
      ? 'from-[#163B65] to-[#2878C8] text-white'
      : role === 'teacher'
      ? 'from-[#1E3A8A] to-[#2563EB] text-white'
      : role === 'admin'
      ? 'from-[#0F172A] to-[#163B65] text-white'
      : AVATAR_PALETTES[hash % AVATAR_PALETTES.length];

  const sizeClass =
    size === 'xs'
      ? 'w-7 h-7 text-[11px]'
      : size === 'sm'
      ? 'w-9 h-9 text-xs'
      : size === 'md'
      ? 'w-11 h-11 text-sm'
      : size === 'lg'
      ? 'w-16 h-16 text-xl'
      : 'w-20 h-20 text-2xl';

  return (
    <div
      className={`rounded-full bg-gradient-to-br ${paletteClass} ${sizeClass} font-bold flex items-center justify-center shrink-0 shadow-xs select-none ${className}`}
      aria-hidden="true"
    >
      {initials}
    </div>
  );
};
