import React, { useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { Download, Image as ImageIcon } from 'lucide-react';
import { Mascot } from '../../components/Mascot';
import { CharacterAvatar } from '../../components/Characters';

interface FrameSpec {
  id: string;
  bg: string;
  caption: string;
  subtitle: string;
  renderInner: () => React.ReactNode;
}

const FRAMES: FrameSpec[] = [
  {
    id: 'frame-1-welcome',
    bg: 'linear-gradient(160deg, #131F24 0%, #16A34A 100%)',
    caption: '40+ til va ko‘nikmalar o‘zbek tilida',
    subtitle: 'Ingliz, ispan, yapon, matematika, shaxmat va musiqa',
    renderInner: () => (
      <div className="flex flex-col items-center justify-center h-full text-white text-center gap-4 px-4">
        <img src="/logo.png" alt="LingoUz" className="w-36 rounded-2xl bg-white p-2 object-contain shadow-lg" />
        <Mascot mood="welcome" size={130} />
        <div className="px-4 py-2 rounded-2xl bg-[#22C55E] font-black text-sm border-b-4 border-[#16A34A]">
          BOSHLASH
        </div>
      </div>
    ),
  },
  {
    id: 'frame-2-path',
    bg: 'linear-gradient(160deg, #1CB0F6 0%, #131F24 100%)',
    caption: '10 bo‘limli bosqichma-bosqich yo‘l',
    subtitle: 'A1 dan A2 gacha qo‘llanma va hikoyalar bilan',
    renderInner: () => (
      <div className="flex flex-col items-center justify-center h-full gap-3 px-4 text-white">
        <div className="w-full rounded-2xl bg-[#22C55E] p-3 text-left font-black text-xs">
          1-BO‘LIM · Salomlashish va tanishuv
        </div>
        {[0, 22, 34, 16, -18].map((x, i) => (
          <div
            key={i}
            style={{ transform: `translateX(${x}px)` }}
            className={`w-12 h-12 rounded-full border-b-4 flex items-center justify-center font-black ${
              i === 0 ? 'bg-[#FFC800] border-[#E5B400]' : 'bg-[#22C55E] border-[#16A34A]'
            }`}
          >
            {i === 2 ? '🎁' : '★'}
          </div>
        ))}
      </div>
    ),
  },
  {
    id: 'frame-3-exercise',
    bg: 'linear-gradient(160deg, #22C55E 0%, #131F24 100%)',
    caption: 'Qiziqarli mashqlar va jonli audio',
    subtitle: 'So‘zlardan gap tuzing, tinglang va gapiring',
    renderInner: () => (
      <div className="flex flex-col justify-between h-full p-4 text-white">
        <div className="h-2.5 rounded-full bg-[#22C55E] w-4/5" />
        <div className="rounded-2xl bg-[#1A2C32] p-3 text-xs font-black">
          «I am from Uzbekistan»
        </div>
        <div className="flex flex-wrap gap-1.5 justify-center">
          {['Men', 'O‘zbekistondanman', 'Salom', 'Choy'].map((w) => (
            <span key={w} className="px-2.5 py-1.5 rounded-xl bg-[#1A2C32] border border-[#37464F] text-[11px] font-black">
              {w}
            </span>
          ))}
        </div>
        <div className="py-2 rounded-xl bg-[#22C55E] text-center font-black text-xs">TEKSHIRISH</div>
      </div>
    ),
  },
  {
    id: 'frame-4-math',
    bg: 'linear-gradient(160deg, #1CB0F6 0%, #0284C7 100%)',
    caption: 'Matematika va son tuzish',
    subtitle: 'Ustoz Zara bilan 12 ta interaktiv bo‘lim',
    renderInner: () => (
      <div className="flex flex-col items-center justify-center h-full gap-4 text-white px-4">
        <CharacterAvatar id="zara" size={64} />
        <div className="px-5 py-2 rounded-2xl bg-white text-[#1CB0F6] font-black text-2xl">24</div>
        <div className="flex gap-1.5">
          {['6', '×', '4'].map((t, i) => (
            <span key={i} className="w-9 h-10 rounded-xl bg-white/20 flex items-center justify-center font-black">
              {t}
            </span>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 'frame-5-chess',
    bg: 'linear-gradient(160deg, #00CD9C 0%, #131F24 100%)',
    caption: '60+ Shaxmat jumboqlari va AI',
    subtitle: 'Professor Sher bilan taktika va mat sirlari',
    renderInner: () => (
      <div className="flex flex-col items-center justify-center h-full gap-3 px-4 text-white">
        <CharacterAvatar id="sher" size={56} />
        <div className="grid grid-cols-4 w-36 h-36 rounded-xl overflow-hidden border-2 border-white">
          {Array.from({ length: 16 }).map((_, i) => (
            <div
              key={i}
              className={`flex items-center justify-center text-sm ${
                (Math.floor(i / 4) + (i % 4)) % 2 === 0 ? 'bg-[#F1F5F9]' : 'bg-[#CBD5E1]'
              } text-slate-800`}
            >
              {i === 2 ? '♚' : i === 10 ? '♛' : ''}
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 'frame-6-music',
    bg: 'linear-gradient(160deg, #CE82FF 0%, #581C87 100%)',
    caption: 'Musiqa, notalar va pianino',
    subtitle: 'Ritm o‘yinlari va WebAudio sintezator',
    renderInner: () => (
      <div className="flex flex-col items-center justify-between h-full p-4 text-white">
        <Mascot mood="music" size={90} />
        <div className="px-3 py-1 rounded-xl bg-[#22C55E] font-black text-xs">Mukammal!</div>
        <div className="grid grid-cols-5 gap-1 w-full h-14">
          {['#CE82FF', '#FF9600', '#22C55E', '#CC348D', '#1CB0F6'].map((bg, i) => (
            <div key={i} className="rounded-lg" style={{ backgroundColor: bg }} />
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 'frame-7-scenes',
    bg: 'linear-gradient(160deg, #FF4B4B 0%, #131F24 100%)',
    caption: 'Hayotiy suhbat sahnalari va AI',
    subtitle: 'Kafe, aeroport va mehmonxonada jonli dialoglar',
    renderInner: () => (
      <div className="flex flex-col items-center justify-center h-full gap-3 px-4 text-white">
        <CharacterAvatar id="ayiq" size={72} />
        <div className="rounded-2xl bg-[#1A2C32] p-3 text-xs font-extrabold border border-[#37464F]">
          <div className="text-[#1CB0F6] text-[10px] font-black">AYIQ</div>
          Welcome! Tea or coffee?
        </div>
      </div>
    ),
  },
  {
    id: 'frame-8-streak',
    bg: 'linear-gradient(160deg, #FF9600 0%, #131F24 100%)',
    caption: 'Kunlik streak va haftalik ligalar',
    subtitle: 'O‘rganishni har kungi odatga aylantiring',
    renderInner: () => (
      <div className="flex flex-col items-center justify-center h-full gap-2 px-4 text-white">
        <Mascot mood="proud" size={115} />
        <div className="text-4xl font-black text-[#FFC800]">🔥 30</div>
        <div className="font-black text-sm">kunlik streak!</div>
      </div>
    ),
  },
];

export const StoreAssetsPage: React.FC = () => {
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const refs = useRef<Record<string, HTMLDivElement | null>>({});

  const downloadNode = async (id: string, filename: string, width: number, height: number) => {
    const el = refs.current[id];
    if (!el) return;
    setDownloadingId(id);
    try {
      const dataUrl = await toPng(el, {
        width,
        height,
        pixelRatio: 1,
        style: {
          transform: 'none',
        },
      });
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = filename;
      a.click();
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="flex flex-col gap-8 pb-12">
      <div>
        <h1 className="text-2xl font-black flex items-center gap-2">
          <ImageIcon className="w-6 h-6 text-[#22C55E]" />
          <span>Google Play Store Grafik Aktivlari</span>
        </h1>
        <p className="text-sm font-bold text-slate-500">
          8 ta marketing skrinshoti (1080×1920), 512×512 ilova ikonkasi, 1024×500 banner va Adaptive Icon qatlamlari
        </p>
      </div>

      {/* 8 Marketing Screenshots */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {FRAMES.map((frame) => (
          <div key={frame.id} className="flex flex-col gap-2">
            <div
              ref={(el) => {
                refs.current[frame.id] = el;
              }}
              className="aspect-[9/16] rounded-3xl overflow-hidden p-4 flex flex-col justify-between shadow-lg border-2 border-slate-200 dark:border-[#37464F]"
              style={{ background: frame.bg }}
            >
              <div className="text-center text-white pt-1">
                <div className="font-black text-base leading-tight">{frame.caption}</div>
                <div className="text-[11px] font-bold opacity-85 mt-1">{frame.subtitle}</div>
              </div>
              <div className="flex-1 mt-3 rounded-2xl bg-[#131F24]/90 border-2 border-white/20 overflow-hidden">
                {frame.renderInner()}
              </div>
            </div>
            <button
              onClick={() => downloadNode(frame.id, `${frame.id}-1080x1920.png`, 360, 640)}
              disabled={downloadingId === frame.id}
              className="py-2 rounded-xl bg-[#22C55E] text-white font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{downloadingId === frame.id ? 'Yuklanmoqda...' : 'PNG yuklab olish'}</span>
            </button>
          </div>
        ))}
      </div>

      {/* App Icon 512x512 & Feature Graphic 1024x500 & Adaptive Layers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="flex flex-col gap-2">
          <h2 className="font-black text-lg">Ilova ikonkasi (512×512)</h2>
          <div
            ref={(el) => {
              refs.current['icon-512'] = el;
            }}
            className="w-52 h-52 rounded-[44px] bg-white border-4 border-[#22C55E] flex items-center justify-center p-3"
          >
            <img src="/logo.png" alt="LingoUz Icon" className="w-full h-full object-contain" />
          </div>
          <button
            onClick={() => downloadNode('icon-512', 'lingouz-icon-512.png', 512, 512)}
            className="w-52 py-2 rounded-xl bg-[#1CB0F6] text-white font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>512×512 PNG yuklab olish</span>
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <h2 className="font-black text-lg">Feature Graphic (1024×500)</h2>
          <div
            ref={(el) => {
              refs.current['feature-1024'] = el;
            }}
            className="w-full aspect-[1024/500] rounded-3xl bg-gradient-to-r from-[#131F24] via-[#173626] to-[#22C55E] p-6 text-white flex items-center justify-between gap-4 border-2 border-[#37464F]"
          >
            <div className="flex items-center gap-4">
              <img
                src="/logo.png"
                alt="LingoUz"
                className="w-24 h-24 rounded-2xl bg-white p-1.5 object-contain shadow-md shrink-0"
              />
              <div className="flex flex-col gap-1.5">
                <div className="text-2xl sm:text-3xl font-black">LingoUz</div>
                <div className="text-xs sm:text-sm font-bold text-slate-200 max-w-xs">
                  Til va ko‘nikmalarni o‘rganish platformasi — 40+ til, Matematika, Shaxmat va Musiqa!
                </div>
              </div>
            </div>
            <Mascot mood="cheering" size={115} />
          </div>
          <button
            onClick={() => downloadNode('feature-1024', 'lingouz-feature-1024x500.png', 1024, 500)}
            className="py-2 rounded-xl bg-[#1CB0F6] text-white font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>1024×500 Feature PNG yuklab olish</span>
          </button>
        </div>
      </div>
    </div>
  );
};
