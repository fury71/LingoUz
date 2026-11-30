import React from 'react';
import { CharacterId } from '../types';

interface CharacterProps {
  id: CharacterId;
  size?: number;
  speaking?: boolean;
  className?: string;
}

// Original block-headed isometric-style characters for scenes, math (Zara), and chess (Professor Sher)
export const CharacterAvatar: React.FC<CharacterProps> = ({
  id,
  size = 64,
  speaking = false,
  className = '',
}) => {
  const anim = speaking ? 'animate-float-bounce' : '';

  const configs: Record<
    CharacterId,
    {
      skin: string;
      hair: string;
      shirt: string;
      extra: 'headband' | 'glasses' | 'mustache_chess' | 'bear' | 'bun' | 'cap';
    }
  > = {
    eddi: { skin: '#FDBA74', hair: '#92400E', shirt: '#EF4444', extra: 'headband' },
    lola: { skin: '#FDE68A', hair: '#7C3AED', shirt: '#1E293B', extra: 'bun' },
    oskar: { skin: '#FED7AA', hair: '#374151', shirt: '#1CB0F6', extra: 'glasses' },
    zara: { skin: '#F59E0B', hair: '#1E1B4B', shirt: '#2563EB', extra: 'cap' },
    ayiq: { skin: '#B45309', hair: '#92400E', shirt: '#16A34A', extra: 'bear' },
    sher: { skin: '#FDE047', hair: '#D97706', shirt: '#0D9488', extra: 'mustache_chess' },
  };

  const c = configs[id] || configs.eddi;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      className={`select-none shrink-0 ${anim} ${className}`}
      aria-label={id}
    >
      {/* Shoulders / torso */}
      <path d="M18 76 C18 58, 62 58, 62 76 Z" fill={c.shirt} />

      {/* Block-head isometric silhouette */}
      <rect x="20" y="18" width="40" height="40" rx="11" fill={c.skin} />
      {/* Subtle 3D block shading */}
      <rect x="49" y="18" width="11" height="40" rx="6" fill="#000000" opacity="0.08" />

      {/* Bear ears for Ayiq */}
      {c.extra === 'bear' && (
        <>
          <circle cx="22" cy="20" r="8" fill={c.skin} />
          <circle cx="58" cy="20" r="8" fill={c.skin} />
          <circle cx="22" cy="20" r="4" fill="#FDE68A" />
          <circle cx="58" cy="20" r="4" fill="#FDE68A" />
          {/* Bear snout */}
          <ellipse cx="40" cy="44" rx="11" ry="8" fill="#FDE68A" />
          <ellipse cx="40" cy="41" rx="4" ry="2.8" fill="#451A03" />
          {/* Apron strap */}
          <rect x="28" y="62" width="24" height="14" rx="3" fill="#FFFFFF" />
        </>
      )}

      {/* Lion/Chess Professor Sher */}
      {c.extra === 'mustache_chess' && (
        <>
          {/* Lion mane */}
          <circle cx="40" cy="36" r="24" fill="#D97706" opacity="0.32" />
          {/* Thick mustache */}
          <path d="M27 46 Q34 41 40 45 Q46 41 53 46 Q46 51 40 48 Q34 51 27 46 Z" fill="#F8FAFC" />
          {/* Chess coach cap */}
          <rect x="22" y="12" width="36" height="9" rx="4" fill="#0F766E" />
        </>
      )}

      {/* Hair styles */}
      {c.extra === 'headband' && (
        <>
          <path d="M20 26 C22 14, 58 14, 60 26 Z" fill={c.hair} />
          <rect x="19" y="23" width="42" height="6" rx="2" fill="#22C55E" />
        </>
      )}

      {c.extra === 'bun' && (
        <>
          <circle cx="40" cy="12" r="9" fill={c.hair} />
          <path d="M20 28 C20 15, 60 15, 60 28 Z" fill={c.hair} />
        </>
      )}

      {c.extra === 'glasses' && (
        <>
          <path d="M20 26 C22 14, 58 14, 60 26 Z" fill={c.hair} />
          <rect x="24" y="31" width="13" height="10" rx="3" stroke="#1E293B" strokeWidth="2.5" fill="#FFFFFF" fillOpacity="0.25" />
          <rect x="43" y="31" width="13" height="10" rx="3" stroke="#1E293B" strokeWidth="2.5" fill="#FFFFFF" fillOpacity="0.25" />
          <line x1="37" y1="36" x2="43" y2="36" stroke="#1E293B" strokeWidth="2.5" />
        </>
      )}

      {c.extra === 'cap' && (
        <>
          <path d="M20 26 C22 14, 58 14, 60 26 Z" fill={c.hair} />
          <path d="M18 22 H64 L58 14 H24 Z" fill="#1CB0F6" />
        </>
      )}

      {/* Eyes */}
      <circle cx="31" cy="36" r="3.2" fill="#111827" />
      <circle cx="49" cy="36" r="3.2" fill="#111827" />

      {/* Mouth */}
      {c.extra !== 'mustache_chess' && (
        <path
          d={speaking ? 'M34 47 Q40 54 46 47 Z' : 'M34 47 Q40 52 46 47'}
          stroke="#7C2D12"
          strokeWidth="2.4"
          strokeLinecap="round"
          fill={speaking ? '#991B1B' : 'none'}
        />
      )}
    </svg>
  );
};
