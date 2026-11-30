import React from 'react';

interface PictureArtProps {
  artKey: string;
  className?: string;
}

export const PictureArt: React.FC<PictureArtProps> = ({ artKey, className = 'w-20 h-20' }) => {
  const wrap = (bg: string, children: React.ReactNode) => (
    <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
      <rect x="4" y="4" width="72" height="72" rx="18" fill={bg} />
      {children}
    </svg>
  );

  switch (artKey) {
    case 'tea':
      return wrap('#ECFDF5', (
        <>
          <path d="M22 35h32v16a14 14 0 0 1-14 14h-4a14 14 0 0 1-14-14V35Z" fill="#22C55E" />
          <path d="M54 39h6a6 6 0 0 1 0 12h-6" fill="none" stroke="#16A34A" strokeWidth="4" />
          <ellipse cx="38" cy="35" rx="16" ry="4" fill="#86EFAC" />
          <path d="M30 22c-2 4 2 6 0 10M38 19c-2 4 2 6 0 10M46 22c-2 4 2 6 0 10" stroke="#64748B" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <rect x="18" y="64" width="40" height="4" rx="2" fill="#CBD5E1" />
        </>
      ));
    case 'coffee':
      return wrap('#FEF3C7', (
        <>
          <path d="M22 34h30v17a14 14 0 0 1-14 14h-2a14 14 0 0 1-14-14V34Z" fill="#78350F" />
          <path d="M52 38h7a6 6 0 0 1 0 12h-7" fill="none" stroke="#92400E" strokeWidth="4" />
          <ellipse cx="37" cy="34" rx="15" ry="4" fill="#D97706" />
          <path d="M31 20c-2 4 2 6 0 9M41 19c-2 4 2 6 0 9" stroke="#B45309" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </>
      ));
    case 'milk':
      return wrap('#EFF6FF', (
        <>
          <polygon points="28,22 40,14 52,22 52,64 28,64" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="2.5" />
          <rect x="28" y="36" width="24" height="14" fill="#3B82F6" />
          <circle cx="40" cy="43" r="4" fill="#FFFFFF" />
          <polygon points="28,22 40,14 52,22" fill="#BFDBFE" />
        </>
      ));
    case 'water':
      return wrap('#E0F2FE', (
        <>
          <polygon points="26,24 54,24 50,64 30,64" fill="#BAE6FD" stroke="#38BDF8" strokeWidth="2.5" />
          <polygon points="28,36 52,36 49,62 31,62" fill="#0EA5E9" />
          <ellipse cx="40" cy="36" rx="12" ry="3" fill="#7DD3FC" />
          <circle cx="36" cy="48" r="2.2" fill="#E0F2FE" />
          <circle cx="44" cy="54" r="1.6" fill="#E0F2FE" />
        </>
      ));
    case 'juice':
      return wrap('#FFF7ED', (
        <>
          <polygon points="27,26 53,26 49,64 31,64" fill="#FB923C" />
          <path d="M44 26L52 13l6 2" stroke="#22C55E" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <circle cx="29" cy="25" r="7" fill="#F97316" />
          <circle cx="29" cy="25" r="4.5" fill="#FDBA74" />
        </>
      ));
    case 'bread':
      return wrap('#FEF9C3', (
        <>
          <path d="M16 42c0-11 10-18 24-18s24 7 24 18v14a6 6 0 0 1-6 6H22a6 6 0 0 1-6-6V42Z" fill="#D97706" />
          <path d="M22 40c0-8 8-12 18-12s18 4 18 12v16H22V40Z" fill="#FBBF24" />
          <path d="M30 31l4 7M40 29l4 7M50 32l3 6" stroke="#B45309" strokeWidth="2.5" strokeLinecap="round" />
        </>
      ));
    case 'cheese':
      return wrap('#FEF9C3', (
        <>
          <polygon points="16,54 64,54 58,28 16,42" fill="#FACC15" stroke="#EAB308" strokeWidth="2.5" />
          <circle cx="32" cy="46" r="4" fill="#CA8A04" />
          <circle cx="46" cy="43" r="3" fill="#CA8A04" />
          <circle cx="54" cy="49" r="2.5" fill="#CA8A04" />
        </>
      ));
    case 'apple':
      return wrap('#FEE2E2', (
        <>
          <path d="M40 28c-11-3-20 6-18 20 1 11 9 18 15 18 2 0 3-1 3-1s1 1 3 1c6 0 14-7 15-18 2-14-7-23-18-20Z" fill="#EF4444" />
          <path d="M40 28c0-6 2-10 5-12" stroke="#78350F" strokeWidth="3" strokeLinecap="round" fill="none" />
          <ellipse cx="47" cy="21" rx="6" ry="3.2" transform="rotate(-20 47 21)" fill="#22C55E" />
          <ellipse cx="31" cy="39" rx="3" ry="5" fill="#FCA5A5" opacity="0.6" />
        </>
      ));
    case 'rice':
      return wrap('#F1F5F9', (
        <>
          <path d="M18 42h44a22 22 0 0 1-44 0Z" fill="#1CB0F6" />
          <path d="M22 42c0-10 8-17 18-17s18 7 18 17H22Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          <circle cx="34" cy="34" r="2" fill="#F59E0B" />
          <circle cx="44" cy="32" r="2" fill="#EF4444" />
          <circle cx="40" cy="37" r="2" fill="#22C55E" />
          <rect x="30" y="61" width="20" height="4" rx="2" fill="#0284C7" />
        </>
      ));
    case 'house':
      return wrap('#ECFDF5', (
        <>
          <polygon points="14,38 40,16 66,38" fill="#EF4444" />
          <rect x="20" y="38" width="40" height="26" rx="2" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2" />
          <rect x="34" y="47" width="12" height="17" rx="2" fill="#78350F" />
          <rect x="24" y="44" width="7" height="7" rx="1" fill="#38BDF8" />
          <rect x="49" y="44" width="7" height="7" rx="1" fill="#38BDF8" />
        </>
      ));
    case 'school':
      return wrap('#EFF6FF', (
        <>
          <polygon points="14,34 40,16 66,34" fill="#2563EB" />
          <rect x="16" y="34" width="48" height="30" fill="#DBEAFE" stroke="#3B82F6" strokeWidth="2" />
          <circle cx="40" cy="27" r="5" fill="#FFFFFF" />
          <path d="M40 24v3l2 1" stroke="#1E40AF" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          <rect x="34" y="48" width="12" height="16" fill="#1D4ED8" />
          <rect x="21" y="40" width="8" height="8" fill="#60A5FA" />
          <rect x="51" y="40" width="8" height="8" fill="#60A5FA" />
        </>
      ));
    case 'hospital':
      return wrap('#FEF2F2', (
        <>
          <rect x="18" y="22" width="44" height="44" rx="4" fill="#FFFFFF" stroke="#FCA5A5" strokeWidth="2.5" />
          <rect x="36" y="29" width="8" height="18" rx="1.5" fill="#EF4444" />
          <rect x="31" y="34" width="18" height="8" rx="1.5" fill="#EF4444" />
          <rect x="34" y="52" width="12" height="14" fill="#93C5FD" />
        </>
      ));
    case 'bus':
      return wrap('#FEF9C3', (
        <>
          <rect x="14" y="24" width="52" height="30" rx="6" fill="#FACC15" stroke="#CA8A04" strokeWidth="2" />
          <rect x="19" y="29" width="12" height="10" rx="2" fill="#38BDF8" />
          <rect x="34" y="29" width="12" height="10" rx="2" fill="#38BDF8" />
          <rect x="49" y="29" width="12" height="10" rx="2" fill="#38BDF8" />
          <circle cx="25" cy="56" r="6" fill="#1E293B" />
          <circle cx="55" cy="56" r="6" fill="#1E293B" />
          <circle cx="25" cy="56" r="2.5" fill="#94A3B8" />
          <circle cx="55" cy="56" r="2.5" fill="#94A3B8" />
        </>
      ));
    case 'train':
      return wrap('#E0F2FE', (
        <>
          <rect x="22" y="16" width="36" height="40" rx="8" fill="#0284C7" />
          <rect x="27" y="22" width="26" height="14" rx="3" fill="#BAE6FD" />
          <circle cx="29" cy="46" r="3" fill="#FACC15" />
          <circle cx="51" cy="46" r="3" fill="#FACC15" />
          <path d="M24 58l-6 8M56 58l6 8M22 62h36" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
        </>
      ));
    case 'car':
      return wrap('#FEE2E2', (
        <>
          <path d="M20 38l7-12h26l7 12H20Z" fill="#EF4444" />
          <rect x="13" y="38" width="54" height="15" rx="5" fill="#DC2626" />
          <rect x="25" y="29" width="13" height="8" rx="1.5" fill="#BAE6FD" />
          <rect x="42" y="29" width="13" height="8" rx="1.5" fill="#BAE6FD" />
          <circle cx="24" cy="54" r="6" fill="#1E293B" />
          <circle cx="56" cy="54" r="6" fill="#1E293B" />
        </>
      ));
    case 'plane':
      return wrap('#E0F2FE', (
        <>
          <path d="M16 42l20-6 12-18 6 2-5 16 14-2 3 5-15 4-4 15-5-1 1-14-22 3-5-4Z" fill="#0284C7" />
          <circle cx="48" cy="36" r="2" fill="#FFFFFF" />
        </>
      ));
    case 'sun':
      return wrap('#FEF9C3', (
        <>
          <circle cx="40" cy="40" r="15" fill="#FACC15" />
          <path d="M40 14v7M40 59v7M14 40h7M59 40h7M21 21l5 5M54 54l5 5M59 21l-5 5M26 54l-5 5" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
        </>
      ));
    case 'rain':
      return wrap('#E0F2FE', (
        <>
          <path d="M24 44a10 10 0 0 1 2-20 14 14 0 0 1 27 2 9 9 0 0 1 2 18H24Z" fill="#64748B" />
          <path d="M28 52l-3 8M40 52l-3 8M52 52l-3 8" stroke="#0EA5E9" strokeWidth="3.5" strokeLinecap="round" />
        </>
      ));
    case 'book':
      return wrap('#F3E8FF', (
        <>
          <rect x="19" y="18" width="42" height="44" rx="4" fill="#9333EA" />
          <rect x="24" y="18" width="37" height="44" rx="3" fill="#A855F7" />
          <rect x="29" y="26" width="26" height="8" rx="2" fill="#F3E8FF" />
          <rect x="22" y="54" width="36" height="6" rx="2" fill="#FFFFFF" />
        </>
      ));
    case 'doctor':
      return wrap('#ECFDF5', (
        <>
          <circle cx="40" cy="28" r="11" fill="#FDBA74" />
          <path d="M22 64c0-11 8-18 18-18s18 7 18 18H22Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          <rect x="37" y="50" width="6" height="11" fill="#EF4444" />
          <rect x="34.5" y="52.5" width="11" height="6" fill="#EF4444" />
          <circle cx="36" cy="27" r="1.5" fill="#1E293B" />
          <circle cx="44" cy="27" r="1.5" fill="#1E293B" />
        </>
      ));
    case 'cat':
      return wrap('#FFF7ED', (
        <>
          <polygon points="22,34 25,17 36,27" fill="#FB923C" />
          <polygon points="58,34 55,17 44,27" fill="#FB923C" />
          <circle cx="40" cy="43" r="18" fill="#FDBA74" />
          <circle cx="33" cy="40" r="2.8" fill="#1E293B" />
          <circle cx="47" cy="40" r="2.8" fill="#1E293B" />
          <polygon points="37,46 43,46 40,49" fill="#EC4899" />
        </>
      ));
    case 'dog':
      return wrap('#FEF3C7', (
        <>
          <ellipse cx="22" cy="38" rx="6" ry="12" fill="#92400E" />
          <ellipse cx="58" cy="38" rx="6" ry="12" fill="#92400E" />
          <circle cx="40" cy="42" r="17" fill="#D97706" />
          <circle cx="33" cy="38" r="2.8" fill="#1E293B" />
          <circle cx="47" cy="38" r="2.8" fill="#1E293B" />
          <ellipse cx="40" cy="46" rx="4" ry="3" fill="#1E293B" />
        </>
      ));
    case 'clock':
      return wrap('#EFF6FF', (
        <>
          <circle cx="40" cy="40" r="22" fill="#FFFFFF" stroke="#3B82F6" strokeWidth="4" />
          <path d="M40 26v14l9 6" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <circle cx="40" cy="40" r="2.5" fill="#EF4444" />
        </>
      ));
    case 'phone':
      return wrap('#F1F5F9', (
        <>
          <rect x="25" y="13" width="30" height="54" rx="6" fill="#1E293B" />
          <rect x="28" y="19" width="24" height="40" rx="2" fill="#38BDF8" />
          <circle cx="40" cy="63" r="2" fill="#94A3B8" />
        </>
      ));
    case 'bag':
      return wrap('#FEF3C7', (
        <>
          <path d="M31 28v-5a9 9 0 0 1 18 0v5" fill="none" stroke="#92400E" strokeWidth="4" />
          <rect x="20" y="28" width="40" height="34" rx="6" fill="#F59E0B" />
          <rect x="20" y="38" width="40" height="5" fill="#B45309" />
        </>
      ));
    case 'key':
      return wrap('#FEF9C3', (
        <>
          <circle cx="28" cy="40" r="11" fill="none" stroke="#EAB308" strokeWidth="5" />
          <path d="M39 40h25M54 40v8M62 40v6" stroke="#EAB308" strokeWidth="5" strokeLinecap="round" />
        </>
      ));
    case 'ticket':
      return wrap('#ECFDF5', (
        <>
          <rect x="14" y="27" width="52" height="26" rx="4" fill="#22C55E" />
          <line x1="48" y1="27" x2="48" y2="53" stroke="#FFFFFF" strokeWidth="2.5" strokeDasharray="4 3" />
          <rect x="21" y="35" width="20" height="4" rx="2" fill="#FFFFFF" />
          <rect x="21" y="42" width="14" height="3" rx="1.5" fill="#BBF7D0" />
        </>
      ));
    case 'shirt':
      return wrap('#E0F2FE', (
        <>
          <path d="M26 20l8 4h12l8-4 10 10-7 8-5-4v28H28V34l-5 4-7-8 10-10Z" fill="#0EA5E9" />
        </>
      ));
    case 'shoes':
      return wrap('#FEE2E2', (
        <>
          <path d="M16 46c0-6 6-12 12-12h10l6 10h16c4 0 6 3 6 7v5H16V46Z" fill="#EF4444" />
          <rect x="16" y="54" width="50" height="5" rx="2" fill="#FFFFFF" />
        </>
      ));
    case 'money':
    default:
      return wrap('#ECFDF5', (
        <>
          <rect x="14" y="24" width="52" height="32" rx="5" fill="#22C55E" stroke="#16A34A" strokeWidth="2.5" />
          <circle cx="40" cy="40" r="8" fill="#BBF7D0" />
          <text x="40" y="44" textAnchor="middle" fontSize="13" fontWeight="900" fill="#15803D">$</text>
        </>
      ));
  }
};
