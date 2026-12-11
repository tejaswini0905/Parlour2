import { useState } from 'react';

export function BrandCrest({ size = 34 }: { size?: number }) {
  const sizeClass =
    size === 42
      ? 'h-[42px] w-[42px]'
      : size === 36
        ? 'h-9 w-9'
        : size === 32
          ? 'h-8 w-8'
          : 'h-[34px] w-[34px]';

  return (
    <img
      src="/assets/aistudio/logo_1ee55d94.png"
      alt="The Glaamm Room logo"
      width={size}
      height={size}
      className={`${sizeClass} shrink-0 rounded-full object-cover shadow-xs`}
    />
  );
}

interface StaffAvatarProps {
  name: string;
  src?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function StaffAvatar({ name, src, size = 'md' }: StaffAvatarProps) {
  const [failed, setFailed] = useState(false);

  const dims =
    size === 'sm'
      ? 'h-8 w-8 text-xs'
      : size === 'lg'
        ? 'h-14 w-14 text-base'
        : 'h-11 w-11 text-sm';

  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  if (!src || failed) {
    return (
      <div
        className={`${dims} shrink-0 rounded-full bg-[#F4E9E7] dark:bg-[#382B32] border border-[#E8DCD8] dark:border-[#493740] flex items-center justify-center font-display font-semibold text-[#9A5C6B] dark:text-[#D49AA8]`}
        aria-label={name}
      >
        {initials || '?'}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${dims} shrink-0 rounded-full object-cover border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]`}
    />
  );
}
