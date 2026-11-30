import React from 'react';

interface FlagSvgProps {
  code: string;
  size?: number;
  className?: string;
}

// Inline SVG flags for 40+ courses so flags render crisply offline on every browser/OS
export const FlagSvg: React.FC<FlagSvgProps> = ({ code, size = 32, className = '' }) => {
  const w = size;
  const h = Math.round(size * 0.72);
  const c = code.toLowerCase();

  const renderFlagContent = () => {
    switch (c) {
      case 'uz':
        return (
          <>
            <rect width="36" height="9" fill="#0099B5" />
            <rect y="9" width="36" height="1" fill="#CE1126" />
            <rect y="10" width="36" height="6" fill="#FFFFFF" />
            <rect y="16" width="36" height="1" fill="#CE1126" />
            <rect y="17" width="36" height="9" fill="#1EB53A" />
            <circle cx="6.5" cy="4.5" r="2.6" fill="#FFFFFF" />
            <circle cx="7.4" cy="4.5" r="2.1" fill="#0099B5" />
          </>
        );
      case 'en':
      case 'gb':
        return (
          <>
            <rect width="36" height="26" fill="#012169" />
            <path d="M0,0 L36,26 M36,0 L0,26" stroke="#FFFFFF" strokeWidth="4.5" />
            <path d="M0,0 L36,26 M36,0 L0,26" stroke="#C8102E" strokeWidth="2.2" />
            <path d="M18,0 V26 M0,13 H36" stroke="#FFFFFF" strokeWidth="7" />
            <path d="M18,0 V26 M0,13 H36" stroke="#C8102E" strokeWidth="4" />
          </>
        );
      case 'es':
        return (
          <>
            <rect width="36" height="6.5" fill="#AA151B" />
            <rect y="6.5" width="36" height="13" fill="#F1BF00" />
            <rect y="19.5" width="36" height="6.5" fill="#AA151B" />
            <circle cx="11" cy="13" r="3" fill="#AA151B" opacity="0.8" />
          </>
        );
      case 'fr':
        return (
          <>
            <rect width="12" height="26" fill="#0055A4" />
            <rect x="12" width="12" height="26" fill="#FFFFFF" />
            <rect x="24" width="12" height="26" fill="#EF4135" />
          </>
        );
      case 'de':
        return (
          <>
            <rect width="36" height="8.6" fill="#111111" />
            <rect y="8.6" width="36" height="8.8" fill="#DD0000" />
            <rect y="17.4" width="36" height="8.6" fill="#FFCE00" />
          </>
        );
      case 'it':
        return (
          <>
            <rect width="12" height="26" fill="#009246" />
            <rect x="12" width="12" height="26" fill="#FFFFFF" />
            <rect x="24" width="12" height="26" fill="#CE2B37" />
          </>
        );
      case 'pt':
        return (
          <>
            <rect width="14" height="26" fill="#006600" />
            <rect x="14" width="22" height="26" fill="#FF0000" />
            <circle cx="14" cy="13" r="4.5" fill="#FFCC00" />
          </>
        );
      case 'nl':
        return (
          <>
            <rect width="36" height="8.6" fill="#AE1C28" />
            <rect y="8.6" width="36" height="8.8" fill="#FFFFFF" />
            <rect y="17.4" width="36" height="8.6" fill="#21468B" />
          </>
        );
      case 'sv':
        return (
          <>
            <rect width="36" height="26" fill="#006AA7" />
            <rect x="10" width="5" height="26" fill="#FECC00" />
            <rect y="10.5" width="36" height="5" fill="#FECC00" />
          </>
        );
      case 'no':
        return (
          <>
            <rect width="36" height="26" fill="#BA0C2F" />
            <rect x="9" width="6" height="26" fill="#FFFFFF" />
            <rect y="10" width="36" height="6" fill="#FFFFFF" />
            <rect x="10.5" width="3" height="26" fill="#00205B" />
            <rect y="11.5" width="36" height="3" fill="#00205B" />
          </>
        );
      case 'da':
        return (
          <>
            <rect width="36" height="26" fill="#C60C30" />
            <rect x="10" width="4.5" height="26" fill="#FFFFFF" />
            <rect y="10.8" width="36" height="4.5" fill="#FFFFFF" />
          </>
        );
      case 'fi':
        return (
          <>
            <rect width="36" height="26" fill="#FFFFFF" />
            <rect x="10" width="5" height="26" fill="#003580" />
            <rect y="10.5" width="36" height="5" fill="#003580" />
          </>
        );
      case 'pl':
        return (
          <>
            <rect width="36" height="13" fill="#FFFFFF" />
            <rect y="13" width="36" height="13" fill="#DC143C" />
          </>
        );
      case 'cs':
        return (
          <>
            <rect width="36" height="13" fill="#FFFFFF" />
            <rect y="13" width="36" height="13" fill="#D7141A" />
            <polygon points="0,0 17,13 0,26" fill="#11457E" />
          </>
        );
      case 'ro':
        return (
          <>
            <rect width="12" height="26" fill="#002B7F" />
            <rect x="12" width="12" height="26" fill="#FCD116" />
            <rect x="24" width="12" height="26" fill="#CE1126" />
          </>
        );
      case 'hu':
        return (
          <>
            <rect width="36" height="8.6" fill="#CD2A3E" />
            <rect y="8.6" width="36" height="8.8" fill="#FFFFFF" />
            <rect y="17.4" width="36" height="8.6" fill="#436F4D" />
          </>
        );
      case 'el':
        return (
          <>
            <rect width="36" height="26" fill="#0D5EAF" />
            <rect y="3.5" width="36" height="3" fill="#FFFFFF" />
            <rect y="9.5" width="36" height="3" fill="#FFFFFF" />
            <rect y="15.5" width="36" height="3" fill="#FFFFFF" />
            <rect y="21.5" width="36" height="3" fill="#FFFFFF" />
            <rect width="14" height="14" fill="#0D5EAF" />
            <rect x="5.5" width="3" height="14" fill="#FFFFFF" />
            <rect y="5.5" width="14" height="3" fill="#FFFFFF" />
          </>
        );
      case 'uk':
        return (
          <>
            <rect width="36" height="13" fill="#005BBB" />
            <rect y="13" width="36" height="13" fill="#FFD500" />
          </>
        );
      case 'ru':
        return (
          <>
            <rect width="36" height="8.6" fill="#FFFFFF" />
            <rect y="8.6" width="36" height="8.8" fill="#0039A6" />
            <rect y="17.4" width="36" height="8.6" fill="#D52B1E" />
          </>
        );
      case 'tr':
        return (
          <>
            <rect width="36" height="26" fill="#E30A17" />
            <circle cx="14" cy="13" r="6" fill="#FFFFFF" />
            <circle cx="15.8" cy="13" r="4.8" fill="#E30A17" />
            <circle cx="21.5" cy="13" r="2" fill="#FFFFFF" />
          </>
        );
      case 'ar':
        return (
          <>
            <rect width="36" height="26" fill="#006C35" />
            <rect x="8" y="10" width="20" height="2.5" rx="1" fill="#FFFFFF" />
            <rect x="11" y="15" width="14" height="1.8" rx="1" fill="#FFFFFF" />
          </>
        );
      case 'he':
        return (
          <>
            <rect width="36" height="26" fill="#FFFFFF" />
            <rect y="3" width="36" height="3.5" fill="#0038B8" />
            <rect y="19.5" width="36" height="3.5" fill="#0038B8" />
            <polygon points="18,8 22.5,16 13.5,16" fill="none" stroke="#0038B8" strokeWidth="1.4" />
            <polygon points="18,18 22.5,10 13.5,10" fill="none" stroke="#0038B8" strokeWidth="1.4" />
          </>
        );
      case 'fa':
        return (
          <>
            <rect width="36" height="8.6" fill="#239F40" />
            <rect y="8.6" width="36" height="8.8" fill="#FFFFFF" />
            <rect y="17.4" width="36" height="8.6" fill="#DA0000" />
            <circle cx="18" cy="13" r="2.6" fill="#DA0000" />
          </>
        );
      case 'hi':
        return (
          <>
            <rect width="36" height="8.6" fill="#FF9933" />
            <rect y="8.6" width="36" height="8.8" fill="#FFFFFF" />
            <rect y="17.4" width="36" height="8.6" fill="#138808" />
            <circle cx="18" cy="13" r="3" fill="none" stroke="#000080" strokeWidth="1.3" />
          </>
        );
      case 'bn':
        return (
          <>
            <rect width="36" height="26" fill="#006A4E" />
            <circle cx="16" cy="13" r="6" fill="#F42A41" />
          </>
        );
      case 'ur':
        return (
          <>
            <rect width="9" height="26" fill="#FFFFFF" />
            <rect x="9" width="27" height="26" fill="#01411C" />
            <circle cx="22" cy="13" r="5" fill="#FFFFFF" />
            <circle cx="23.8" cy="12" r="4.2" fill="#01411C" />
          </>
        );
      case 'id':
        return (
          <>
            <rect width="36" height="13" fill="#CE1126" />
            <rect y="13" width="36" height="13" fill="#FFFFFF" />
          </>
        );
      case 'ms':
        return (
          <>
            <rect width="36" height="26" fill="#FFFFFF" />
            <rect y="0" width="36" height="3.5" fill="#CC0001" />
            <rect y="7" width="36" height="3.5" fill="#CC0001" />
            <rect y="14" width="36" height="3.5" fill="#CC0001" />
            <rect y="21" width="36" height="3.5" fill="#CC0001" />
            <rect width="17" height="14" fill="#010066" />
            <circle cx="8" cy="7" r="4" fill="#FFCC00" />
            <circle cx="9.5" cy="7" r="3.4" fill="#010066" />
          </>
        );
      case 'vi':
        return (
          <>
            <rect width="36" height="26" fill="#DA251D" />
            <polygon points="18,6 20,12 26,12 21,15.5 23,21 18,17.5 13,21 15,15.5 10,12 16,12" fill="#FFFF00" />
          </>
        );
      case 'th':
        return (
          <>
            <rect width="36" height="26" fill="#A51931" />
            <rect y="4.5" width="36" height="17" fill="#F4F5F8" />
            <rect y="8.5" width="36" height="9" fill="#2D2A4A" />
          </>
        );
      case 'tl':
      case 'fil':
        return (
          <>
            <rect width="36" height="13" fill="#0038A8" />
            <rect y="13" width="36" height="13" fill="#CE1126" />
            <polygon points="0,0 16,13 0,26" fill="#FFFFFF" />
            <circle cx="6" cy="13" r="2.8" fill="#FCD116" />
          </>
        );
      case 'ko':
        return (
          <>
            <rect width="36" height="26" fill="#FFFFFF" />
            <circle cx="18" cy="13" r="6" fill="#CD2E3A" />
            <path d="M12,13 A6,6 0 0,0 24,13 Z" fill="#0047A0" />
            <rect x="6" y="4" width="4" height="1.5" fill="#111111" />
            <rect x="26" y="4" width="4" height="1.5" fill="#111111" />
            <rect x="6" y="20" width="4" height="1.5" fill="#111111" />
            <rect x="26" y="20" width="4" height="1.5" fill="#111111" />
          </>
        );
      case 'ja':
        return (
          <>
            <rect width="36" height="26" fill="#FFFFFF" />
            <circle cx="18" cy="13" r="6.5" fill="#BC002D" />
          </>
        );
      case 'zh':
        return (
          <>
            <rect width="36" height="26" fill="#DE2910" />
            <polygon points="7,4 8.2,7.5 11.8,7.5 8.8,9.6 10,13 7,11 4,13 5.2,9.6 2.2,7.5 5.8,7.5" fill="#FFDE00" />
            <circle cx="13.5" cy="4.5" r="1" fill="#FFDE00" />
            <circle cx="15" cy="7.5" r="1" fill="#FFDE00" />
            <circle cx="13.5" cy="10.5" r="1" fill="#FFDE00" />
          </>
        );
      case 'yue':
        return (
          <>
            <rect width="36" height="26" fill="#DE2910" />
            <circle cx="18" cy="13" r="5" fill="#FFFFFF" />
            <circle cx="18" cy="13" r="2" fill="#DE2910" />
          </>
        );
      case 'sw':
        return (
          <>
            <rect width="36" height="26" fill="#1EB53A" />
            <polygon points="0,26 36,0 36,6 6,26" fill="#FCD116" />
            <polygon points="0,26 36,2 36,26" fill="#00A3DD" opacity="0.9" />
            <path d="M0,26 L36,0" stroke="#111111" strokeWidth="6" />
          </>
        );
      case 'ga':
        return (
          <>
            <rect width="12" height="26" fill="#169B62" />
            <rect x="12" width="12" height="26" fill="#FFFFFF" />
            <rect x="24" width="12" height="26" fill="#FF883E" />
          </>
        );
      case 'cy':
        return (
          <>
            <rect width="36" height="13" fill="#FFFFFF" />
            <rect y="13" width="36" height="13" fill="#00AB39" />
            <circle cx="18" cy="13" r="5" fill="#D30731" />
          </>
        );
      case 'ca':
        return (
          <>
            <rect width="36" height="26" fill="#FCDD09" />
            <rect y="3" width="36" height="3" fill="#DA121A" />
            <rect y="9" width="36" height="3" fill="#DA121A" />
            <rect y="15" width="36" height="3" fill="#DA121A" />
            <rect y="21" width="36" height="3" fill="#DA121A" />
          </>
        );
      case 'la':
        return (
          <>
            <rect width="18" height="26" fill="#FFE000" />
            <rect x="18" width="18" height="26" fill="#FFFFFF" />
            <circle cx="27" cy="13" r="4" fill="#D4AF37" />
          </>
        );
      case 'eo':
        return (
          <>
            <rect width="36" height="26" fill="#009900" />
            <rect width="14" height="14" fill="#FFFFFF" />
            <polygon points="7,3 8.2,6.2 11.5,6.2 8.8,8.2 9.8,11.4 7,9.4 4.2,11.4 5.2,8.2 2.5,6.2 5.8,6.2" fill="#009900" />
          </>
        );
      case 'kk':
        return (
          <>
            <rect width="36" height="26" fill="#00AFCA" />
            <circle cx="18" cy="13" r="4.5" fill="#FEC50C" />
            <rect x="2" y="2" width="2" height="22" fill="#FEC50C" />
          </>
        );
      case 'ka':
        return (
          <>
            <rect width="36" height="26" fill="#FFFFFF" />
            <rect x="15.5" width="5" height="26" fill="#FF0000" />
            <rect y="10.5" width="36" height="5" fill="#FF0000" />
            <rect x="6" y="4" width="3" height="3" fill="#FF0000" />
            <rect x="27" y="4" width="3" height="3" fill="#FF0000" />
            <rect x="6" y="19" width="3" height="3" fill="#FF0000" />
            <rect x="27" y="19" width="3" height="3" fill="#FF0000" />
          </>
        );
      case 'gd':
        return (
          <>
            <rect width="36" height="26" fill="#005EB8" />
            <path d="M0,0 L36,26 M36,0 L0,26" stroke="#FFFFFF" strokeWidth="4.5" />
          </>
        );
      default:
        return (
          <>
            <rect width="36" height="26" fill="#1CB0F6" />
            <circle cx="18" cy="13" r="6" fill="#FFFFFF" opacity="0.85" />
          </>
        );
    }
  };

  return (
    <svg
      width={w}
      height={h}
      viewBox="0 0 36 26"
      className={`rounded-md border border-black/15 dark:border-white/15 shrink-0 shadow-xs ${className}`}
      aria-hidden="true"
    >
      {renderFlagContent()}
    </svg>
  );
};
