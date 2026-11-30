import React, { useState } from 'react';

import e1f1ec_1f1e7 from 'emoji-datasource-apple/img/apple/64/1f1ec-1f1e7.png';
import e1f44b from 'emoji-datasource-apple/img/apple/64/1f44b.png';
import e1f6aa from 'emoji-datasource-apple/img/apple/64/1f6aa.png';
import e1f64f from 'emoji-datasource-apple/img/apple/64/1f64f.png';
import e2728 from 'emoji-datasource-apple/img/apple/64/2728.png';
import e1f305 from 'emoji-datasource-apple/img/apple/64/1f305.png';
import e1f319 from 'emoji-datasource-apple/img/apple/64/1f319.png';
import e1f91d from 'emoji-datasource-apple/img/apple/64/1f91d.png';
import e1f4ac from 'emoji-datasource-apple/img/apple/64/1f4ac.png';
import e2600 from 'emoji-datasource-apple/img/apple/64/2600-fe0f.png';
import e1f389 from 'emoji-datasource-apple/img/apple/64/1f389.png';
import e1f30d from 'emoji-datasource-apple/img/apple/64/1f30d.png';
import e1faaa from 'emoji-datasource-apple/img/apple/64/1faaa.png';
import e1f60a from 'emoji-datasource-apple/img/apple/64/1f60a.png';
import e1f306 from 'emoji-datasource-apple/img/apple/64/1f306.png';
import e1f4c5 from 'emoji-datasource-apple/img/apple/64/1f4c5.png';
import e1f490 from 'emoji-datasource-apple/img/apple/64/1f490.png';
import e1f9d1 from 'emoji-datasource-apple/img/apple/64/1f9d1.png';
import e2753 from 'emoji-datasource-apple/img/apple/64/2753.png';
import e1f468_family3 from 'emoji-datasource-apple/img/apple/64/1f468-200d-1f469-200d-1f467.png';
import e1f468_family4 from 'emoji-datasource-apple/img/apple/64/1f468-200d-1f469-200d-1f467-200d-1f466.png';
import e1f46c from 'emoji-datasource-apple/img/apple/64/1f46c.png';
import e1f46d from 'emoji-datasource-apple/img/apple/64/1f46d.png';
import e1f393 from 'emoji-datasource-apple/img/apple/64/1f393.png';
import e1f469 from 'emoji-datasource-apple/img/apple/64/1f469.png';
import e1f468 from 'emoji-datasource-apple/img/apple/64/1f468.png';
import e1f467 from 'emoji-datasource-apple/img/apple/64/1f467.png';
import e1f392 from 'emoji-datasource-apple/img/apple/64/1f392.png';
import e1f469_teacher from 'emoji-datasource-apple/img/apple/64/1f469-200d-1f3eb.png';
import e1f468_teacher from 'emoji-datasource-apple/img/apple/64/1f468-200d-1f3eb.png';
import e1f64c from 'emoji-datasource-apple/img/apple/64/1f64c.png';
import e1f4da from 'emoji-datasource-apple/img/apple/64/1f4da.png';
import e1f956 from 'emoji-datasource-apple/img/apple/64/1f956.png';
import e1f35e from 'emoji-datasource-apple/img/apple/64/1f35e.png';
import e2615 from 'emoji-datasource-apple/img/apple/64/2615.png';
import e1fad6 from 'emoji-datasource-apple/img/apple/64/1fad6.png';
import e1f375 from 'emoji-datasource-apple/img/apple/64/1f375.png';
import e1f34e from 'emoji-datasource-apple/img/apple/64/1f34e.png';
import e1f34f from 'emoji-datasource-apple/img/apple/64/1f34f.png';
import e1f35a from 'emoji-datasource-apple/img/apple/64/1f35a.png';
import e1f9ca from 'emoji-datasource-apple/img/apple/64/1f9ca.png';
import e1f95b from 'emoji-datasource-apple/img/apple/64/1f95b.png';
import e1f60b from 'emoji-datasource-apple/img/apple/64/1f60b.png';
import e1f950 from 'emoji-datasource-apple/img/apple/64/1f950.png';
import e1f4a7 from 'emoji-datasource-apple/img/apple/64/1f4a7.png';
import e1f4bc from 'emoji-datasource-apple/img/apple/64/1f4bc.png';
import e1f4d6 from 'emoji-datasource-apple/img/apple/64/1f4d6.png';
import e1f3eb from 'emoji-datasource-apple/img/apple/64/1f3eb.png';
import e1f4bb from 'emoji-datasource-apple/img/apple/64/1f4bb.png';
import e1f4cd from 'emoji-datasource-apple/img/apple/64/1f4cd.png';
import e1f422 from 'emoji-datasource-apple/img/apple/64/1f422.png';
import e1f31f from 'emoji-datasource-apple/img/apple/64/1f31f.png';
import e1f98a from 'emoji-datasource-apple/img/apple/64/1f98a.png';
import e1f981 from 'emoji-datasource-apple/img/apple/64/1f981.png';
import e1f43c from 'emoji-datasource-apple/img/apple/64/1f43c.png';
import e1f42f from 'emoji-datasource-apple/img/apple/64/1f42f.png';
import e1f98b from 'emoji-datasource-apple/img/apple/64/1f98b.png';
import e1f985 from 'emoji-datasource-apple/img/apple/64/1f985.png';
import e1f430 from 'emoji-datasource-apple/img/apple/64/1f430.png';
import e1f43a from 'emoji-datasource-apple/img/apple/64/1f43a.png';
import e1f989 from 'emoji-datasource-apple/img/apple/64/1f989.png';
import e1f43b from 'emoji-datasource-apple/img/apple/64/1f43b.png';
import e1f331 from 'emoji-datasource-apple/img/apple/64/1f331.png';
import e1f525 from 'emoji-datasource-apple/img/apple/64/1f525.png';
import e26a1 from 'emoji-datasource-apple/img/apple/64/26a1.png';
import e1f451 from 'emoji-datasource-apple/img/apple/64/1f451.png';
import e2764 from 'emoji-datasource-apple/img/apple/64/2764-fe0f.png';
import e1f48e from 'emoji-datasource-apple/img/apple/64/1f48e.png';
import e1f3c6 from 'emoji-datasource-apple/img/apple/64/1f3c6.png';
import e1f381 from 'emoji-datasource-apple/img/apple/64/1f381.png';
import e1f38a from 'emoji-datasource-apple/img/apple/64/1f38a.png';
import e1f3af from 'emoji-datasource-apple/img/apple/64/1f3af.png';
import e1f4aa from 'emoji-datasource-apple/img/apple/64/1f4aa.png';
import e1f3c5 from 'emoji-datasource-apple/img/apple/64/1f3c5.png';
import e1f9c0 from 'emoji-datasource-apple/img/apple/64/1f9c0.png';
import e1f9c3 from 'emoji-datasource-apple/img/apple/64/1f9c3.png';
import e265f from 'emoji-datasource-apple/img/apple/64/265f-fe0f.png';
import e1f3b5 from 'emoji-datasource-apple/img/apple/64/1f3b5.png';
import e1f3b9 from 'emoji-datasource-apple/img/apple/64/1f3b9.png';
import e1f9ee from 'emoji-datasource-apple/img/apple/64/1f9ee.png';
import e1f50b from 'emoji-datasource-apple/img/apple/64/1f50b.png';
import e2744 from 'emoji-datasource-apple/img/apple/64/2744-fe0f.png';
import e1f9e3 from 'emoji-datasource-apple/img/apple/64/1f9e3.png';
import e1f576 from 'emoji-datasource-apple/img/apple/64/1f576-fe0f.png';
import e1f3a7 from 'emoji-datasource-apple/img/apple/64/1f3a7.png';
import e1f9d9 from 'emoji-datasource-apple/img/apple/64/1f9d9.png';
import e2708 from 'emoji-datasource-apple/img/apple/64/2708-fe0f.png';
import e1f3e8 from 'emoji-datasource-apple/img/apple/64/1f3e8.png';
import e1f3e5 from 'emoji-datasource-apple/img/apple/64/1f3e5.png';
import e1f6cd from 'emoji-datasource-apple/img/apple/64/1f6cd-fe0f.png';
import e1f68c from 'emoji-datasource-apple/img/apple/64/1f68c.png';
import e1f697 from 'emoji-datasource-apple/img/apple/64/1f697.png';
import e1f327 from 'emoji-datasource-apple/img/apple/64/1f327-fe0f.png';
import e1f949 from 'emoji-datasource-apple/img/apple/64/1f949.png';
import e1f948 from 'emoji-datasource-apple/img/apple/64/1f948.png';
import e1f947 from 'emoji-datasource-apple/img/apple/64/1f947.png';

const LOCAL_EMOJI_MAP: Record<string, string> = {
  '🇬🇧': e1f1ec_1f1e7,
  '👋': e1f44b,
  '🚪': e1f6aa,
  '🙏': e1f64f,
  '✨': e2728,
  '🌅': e1f305,
  '🌙': e1f319,
  '🤝': e1f91d,
  '💬': e1f4ac,
  '☀️': e2600,
  '🎉': e1f389,
  '🌍': e1f30d,
  '🪪': e1faaa,
  '😊': e1f60a,
  '🌆': e1f306,
  '📅': e1f4c5,
  '💐': e1f490,
  '🧑': e1f9d1,
  '❓': e2753,
  '👨‍👩‍👧': e1f468_family3,
  '👨‍👩‍👧‍👦': e1f468_family4,
  '👬': e1f46c,
  '👭': e1f46d,
  '🎓': e1f393,
  '👩': e1f469,
  '👨': e1f468,
  '👧': e1f467,
  '🎒': e1f392,
  '👩‍🏫': e1f469_teacher,
  '👨‍🏫': e1f468_teacher,
  '🙌': e1f64c,
  '📚': e1f4da,
  '🥖': e1f956,
  '🍞': e1f35e,
  '☕': e2615,
  '🫖': e1fad6,
  '🍵': e1f375,
  '🍎': e1f34e,
  '🍏': e1f34f,
  '🍚': e1f35a,
  '🧊': e1f9ca,
  '🥛': e1f95b,
  '😋': e1f60b,
  '🥐': e1f950,
  '💧': e1f4a7,
  '💼': e1f4bc,
  '📖': e1f4d6,
  '🏫': e1f3eb,
  '💻': e1f4bb,
  '📍': e1f4cd,
  '🐢': e1f422,
  '🌟': e1f31f,
  '🦊': e1f98a,
  '🦁': e1f981,
  '🐼': e1f43c,
  '🐯': e1f42f,
  '🦋': e1f98b,
  '🦅': e1f985,
  '🐰': e1f430,
  '🐺': e1f43a,
  '🦉': e1f989,
  '🐻': e1f43b,
  '🌱': e1f331,
  '🔥': e1f525,
  '⚡': e26a1,
  '👑': e1f451,
  '❤️': e2764,
  '💎': e1f48e,
  '🏆': e1f3c6,
  '🎁': e1f381,
  '🎊': e1f38a,
  '🎯': e1f3af,
  '💪': e1f4aa,
  '🏅': e1f3c5,
  '🧀': e1f9c0,
  '🧃': e1f9c3,
  '♟️': e265f,
  '🎵': e1f3b5,
  '🎹': e1f3b9,
  '🧮': e1f9ee,
  '🔋': e1f50b,
  '❄️': e2744,
  '🧣': e1f9e3,
  '🕶️': e1f576,
  '🎧': e1f3a7,
  '🧙': e1f9d9,
  '✈️': e2708,
  '🏨': e1f3e8,
  '🏥': e1f3e5,
  '🛍️': e1f6cd,
  '🚌': e1f68c,
  '🚗': e1f697,
  '🌧️': e1f327,
  '🥉': e1f949,
  '🥈': e1f948,
  '🥇': e1f947,
};

function emojiToTwemojiHex(emoji: string): string {
  return Array.from(emoji)
    .map((ch) => ch.codePointAt(0)?.toString(16))
    .filter((hex): hex is string => Boolean(hex) && hex !== 'fe0f')
    .join('-');
}

interface AppleEmojiProps {
  emoji: string;
  size?: number;
  alt?: string;
  className?: string;
}

export const AppleEmoji: React.FC<AppleEmojiProps> = ({
  emoji,
  size = 24,
  alt = '',
  className = '',
}) => {
  const [stage, setStage] = useState<'primary' | 'twemoji' | 'text'>(() =>
    LOCAL_EMOJI_MAP[emoji] ? 'primary' : 'twemoji'
  );

  const localSrc = LOCAL_EMOJI_MAP[emoji];
  const hex = emojiToTwemojiHex(emoji);
  const twemojiUrl = `https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/${hex}.svg`;

  if (stage === 'text' || (!localSrc && !hex)) {
    return (
      <span
        className={`inline-flex items-center justify-center leading-none select-none shrink-0 ${className}`}
        style={{ width: size, height: size, fontSize: Math.round(size * 0.82) }}
        aria-hidden={alt === ''}
      >
        {emoji}
      </span>
    );
  }

  const src = stage === 'primary' && localSrc ? localSrc : twemojiUrl;

  return (
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      draggable={false}
      referrerPolicy="no-referrer"
      onError={() => {
        if (stage === 'primary') setStage('twemoji');
        else setStage('text');
      }}
      className={`inline-block object-contain select-none shrink-0 ${className}`}
      style={{ width: size, height: size }}
    />
  );
};
