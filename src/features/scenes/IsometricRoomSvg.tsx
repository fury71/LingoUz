import React from 'react';
import { CharacterAvatar } from '../../components/Characters';
import { CharacterId } from '../../types';

interface IsometricRoomSvgProps {
  roomType: 'cafe' | 'airport' | 'hotel' | 'market' | 'doctor' | 'classroom';
  characters: CharacterId[];
  activeCharacter?: CharacterId;
}

export const IsometricRoomSvg: React.FC<IsometricRoomSvgProps> = ({
  roomType,
  characters,
  activeCharacter,
}) => {
  const accentLabel: Record<typeof roomType, string> = {
    cafe: 'KAFE · KASSA',
    airport: 'AEROPORT · GATE 14',
    hotel: 'MEHMONXONA · RECEPTION',
    market: 'BOZOR · RASTALAR',
    doctor: 'SHIFOXONA · QABUL',
    classroom: 'SINFXONA · DARS',
  };

  return (
    <div className="relative w-full h-56 sm:h-64 rounded-3xl border-2 border-[#BAE6FD] dark:border-[#37464F] bg-[#E0F2FE] dark:bg-[#172830] overflow-hidden select-none">
      {/* Isometric Checkered Top-Down Floor SVG */}
      <svg viewBox="0 0 400 220" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id="isoCheck" width="40" height="24" patternUnits="userSpaceOnUse">
            <polygon points="20,0 40,12 20,24 0,12" fill="#FFFFFF" opacity="0.55" />
            <polygon points="0,0 20,12 0,24" fill="#BAE6FD" opacity="0.45" />
            <polygon points="40,0 20,12 40,24" fill="#BAE6FD" opacity="0.45" />
          </pattern>
        </defs>

        {/* Back walls */}
        <polygon points="0,0 200,0 200,82 0,115" fill="#93C5FD" opacity="0.45" />
        <polygon points="200,0 400,0 400,115 200,82" fill="#60A5FA" opacity="0.35" />

        {/* Checkered floor */}
        <polygon points="0,115 200,82 400,115 400,220 0,220" fill="url(#isoCheck)" />

        {/* Room counter / table / prop */}
        {roomType === 'cafe' && (
          <g>
            <polygon points="105,112 295,112 315,136 85,136" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
            <rect x="85" y="136" width="230" height="24" rx="4" fill="#B45309" />
            {/* Pastries dome & cash register */}
            <rect x="115" y="96" width="28" height="22" rx="4" fill="#334155" />
            <rect x="119" y="100" width="20" height="9" rx="2" fill="#38BDF8" />
            <ellipse cx="265" cy="116" rx="18" ry="8" fill="#FDBA74" />
            <path d="M247 116a18 16 0 0 1 36 0Z" fill="#FFFFFF" opacity="0.7" stroke="#94A3B8" strokeWidth="1.5" />
          </g>
        )}
        {roomType === 'airport' && (
          <g>
            <rect x="115" y="24" width="170" height="44" rx="6" fill="#0F172A" />
            <text x="200" y="51" textAnchor="middle" fontSize="14" fontWeight="900" fill="#22C55E">GATE 14 · ON TIME</text>
            <polygon points="95,122 305,122 315,148 85,148" fill="#CBD5E1" stroke="#64748B" strokeWidth="2" />
          </g>
        )}
        {roomType === 'hotel' && (
          <g>
            <rect x="120" y="26" width="160" height="36" rx="6" fill="#1E293B" />
            <circle cx="150" cy="44" r="6" fill="#FFC800" />
            <circle cx="200" cy="44" r="6" fill="#FFC800" />
            <circle cx="250" cy="44" r="6" fill="#FFC800" />
            <polygon points="90,120 310,120 320,152 80,152" fill="#92400E" />
          </g>
        )}
        {roomType === 'market' && (
          <g>
            <polygon points="75,78 325,78 345,104 55,104" fill="#EF4444" />
            <rect x="80" y="104" width="240" height="46" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
            <circle cx="130" cy="126" r="10" fill="#22C55E" />
            <circle cx="165" cy="126" r="10" fill="#F97316" />
            <circle cx="235" cy="126" r="10" fill="#EF4444" />
            <circle cx="270" cy="126" r="10" fill="#FACC15" />
          </g>
        )}
        {roomType === 'doctor' && (
          <g>
            <rect x="145" y="26" width="110" height="52" rx="6" fill="#FFFFFF" stroke="#FCA5A5" strokeWidth="2" />
            <rect x="194" y="36" width="12" height="32" fill="#EF4444" />
            <rect x="184" y="46" width="32" height="12" fill="#EF4444" />
            <rect x="95" y="128" width="210" height="26" rx="6" fill="#93C5FD" />
          </g>
        )}
        {roomType === 'classroom' && (
          <g>
            <rect x="105" y="22" width="190" height="60" rx="4" fill="#166534" stroke="#92400E" strokeWidth="4" />
            <text x="200" y="56" textAnchor="middle" fontSize="15" fontWeight="900" fill="#FFFFFF">ABC · 123</text>
            <rect x="110" y="128" width="180" height="24" rx="4" fill="#D97706" />
          </g>
        )}
      </svg>

      {/* Room tag */}
      <div className="absolute top-3 left-3 px-2.5 py-1 rounded-xl bg-white/85 dark:bg-[#131F24]/85 text-[#0284C7] text-[10px] font-black tracking-wider">
        {accentLabel[roomType]}
      </div>

      {/* Isometric Characters standing inside */}
      <div className="absolute inset-x-0 bottom-4 flex items-end justify-center gap-12 px-6">
        {characters.map((cid) => {
          const isSpeaking = activeCharacter === cid;
          return (
            <div
              key={cid}
              className={`transition-transform duration-300 ${
                isSpeaking ? '-translate-y-2 scale-110 drop-shadow-lg' : 'opacity-90 scale-95'
              }`}
            >
              <CharacterAvatar id={cid} size={78} />
            </div>
          );
        })}
      </div>
    </div>
  );
};
