import React from 'react';
import { AppleEmoji } from './AppleEmoji';

export type QanotMood =
  | 'welcome'
  | 'happy'
  | 'supportive'
  | 'cheering'
  | 'proud'
  | 'joyful'
  | 'music'
  | 'thinking'
  | 'sleepy'
  | 'surprised'
  | 'clipboard'
  | 'book'
  | 'shop'
  | 'idle';

export type QanotOutfit =
  | 'none'
  | 'sunglasses'
  | 'scarf'
  | 'crown'
  | 'wizard'
  | 'headphones'
  | 'cape';

interface MascotProps {
  mood?: QanotMood;
  outfit?: QanotOutfit;
  size?: number;
  className?: string;
}

const OUTFIT_BADGES: Record<QanotOutfit, string> = {
  none: '',
  sunglasses: '🕶️',
  scarf: '🧣',
  crown: '👑',
  wizard: '🎩',
  headphones: '🎧',
  cape: '🦸',
};

export const Mascot: React.FC<MascotProps> = ({
  mood = 'idle',
  outfit = 'none',
  size = 104,
  className = '',
}) => {
  const isCheering = mood === 'cheering' || mood === 'joyful' || mood === 'music';
  const outfitBadge = outfit !== 'none' ? OUTFIT_BADGES[outfit] : '';

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative inline-flex items-center justify-center shrink-0 bg-transparent select-none ${
        isCheering ? 'animate-float-bounce' : 'animate-qanot-bob'
      } ${className}`}
      aria-label="Lingoman maskoti"
    >
      <img
        src="/lingoman.png"
        alt="Lingoman maskoti"
        width={size}
        height={size}
        className="w-full h-full object-contain shrink-0 bg-transparent select-none pointer-events-none"
        draggable={false}
      />
      {outfitBadge && (
        <span
          className="absolute -top-1 -right-1 inline-flex items-center justify-center rounded-full bg-white/90 dark:bg-[#1A2C32]/90 shadow-sm border border-slate-200 dark:border-[#37464F] p-1 pointer-events-none"
          aria-hidden="true"
        >
          <AppleEmoji emoji={outfitBadge} size={Math.max(14, Math.round(size * 0.22))} />
        </span>
      )}
    </div>
  );
};
