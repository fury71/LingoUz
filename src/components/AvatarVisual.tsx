import React from 'react';
import { AppleEmoji } from './AppleEmoji';

interface AvatarVisualProps {
  emoji: string;
  size?: number;
  className?: string;
}

export const AvatarVisual: React.FC<AvatarVisualProps> = ({
  emoji,
  size = 24,
  className = '',
}) => {
  if (emoji === '🦉') {
    return (
      <img
        src="/lingoman.png"
        alt="Lingoman"
        width={size}
        height={size}
        style={{ width: size, height: size }}
        className={`object-contain shrink-0 bg-transparent select-none pointer-events-none ${className}`}
        draggable={false}
      />
    );
  }
  return <AppleEmoji emoji={emoji} size={size} className={className} />;
};
