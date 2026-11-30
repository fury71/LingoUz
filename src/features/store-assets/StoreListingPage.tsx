import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

const LISTING_FIELDS = [
  {
    label: 'Ilova nomi (App Name — max 30 belgi)',
    value: "LingoUz: Tillarni o'rganing",
  },
  {
    label: 'Qisqa tavsif (Short Description — max 80 belgi)',
    value: "O'zbek tilida ingliz va 40+ til, matematika, shaxmat va musiqani bepul o'rganing!",
  },
  {
    label: "To'liq tavsif (Full Description — Uzbek)",
    value: `LingoUz — o'zbek tilida so'zlashuvchilar uchun yaratilgan zamonaviy, o'yinlashtirilgan til va ko'nikmalar platformasi!

NIMALARNI O'RGANISHINGIZ MUMKIN?
• Ingliz tili (A1–A2): 10 ta bo'lim, 180+ noyob mashq, qo'llanmalar, audio darslar va 10 ta qiziqarli mini-hikoya.
• 40+ Jahon tillari: Ispan, fransuz, nemis, italyan, yapon, xitoy, koreys, rus, turk, arab va boshqa ko'plab tillar.
• Matematika va sonlar: Ustoz Zara bilan 12 bo'limli tezkor hisob, kasrlar, algebra va "Son tuzish" jumboqlari.
• Shaxmat jumboqlari: Professor Sher bilan 9 bo'lim, 60+ taktik shaxmat masalalari va 3 darajali AI murabbiy.
• Musiqa va ritm: 7 bo'lim, interaktiv pianino va tushayotgan notalar ritm o'yini.
• Jonli suhbat sahnalari: Kafe, aeroport, mehmonxona va do'konda real dialoglar + AI Rol o'yini.

AFZALLIKLARI:
• Kunlik streak, muzlatgichlar va 10 bosqichli haftalik ligalar
• Oflayn rejim (PWA) — saqlangan darslar internetsiz ham ishlaydi
• Tungi va kunduzgi rejim hamda qulaylik (Accessibility) sozlamalari`,
  },
  {
    label: 'Chiqarish eslatmalari (Release Notes v1.0.0)',
    value: "LingoUz 1.0.0 ilk chiqarilishi: 10 bo'limli Ingliz tili kursi, 40+ til, Matematika, Shaxmat, Musiqa va AI Rol o'yini.",
  },
  {
    label: 'Teglar / Kategoriyalar',
    value: "Ta'lim (Education), Tillar o'rganish, Ingliz tili, Shaxmat, Matematika, Musiqa",
  },
  {
    label: 'Yosh reytingi (Content Rating) va Data Safety',
    value: "Reyting: 3+ (Hamma uchun) | Data Safety: Foydalanuvchi ma'lumotlari qurilmada (localStorage) saqlanadi; AI so'rovlari shifrlangan HTTPS orqali uzatiladi.",
  },
];

export const StoreListingPage: React.FC = () => {
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const handleCopy = (val: string, idx: number) => {
    navigator.clipboard.writeText(val);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1800);
  };

  return (
    <div className="flex flex-col gap-5 pb-10">
      <div>
        <h1 className="text-2xl font-black">Google Play Console Ma’lumotlari</h1>
        <p className="text-sm font-bold text-slate-500">
          Tayyor o‘zbekcha matnlarni bir bosishda nusxalang
        </p>
      </div>

      {LISTING_FIELDS.map((field, idx) => (
        <div
          key={idx}
          className="rounded-3xl border-2 border-slate-200 dark:border-[#37464F] bg-white dark:bg-[#1A2C32] p-4 flex flex-col gap-2"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-black uppercase text-[#1CB0F6]">{field.label}</span>
            <button
              onClick={() => handleCopy(field.value, idx)}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-slate-100 dark:bg-[#131F24] text-xs font-black cursor-pointer"
            >
              {copiedIdx === idx ? <Check className="w-3.5 h-3.5 text-[#22C55E]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedIdx === idx ? 'Nusxalandi' : 'Nusxalash'}</span>
            </button>
          </div>
          <pre className="whitespace-pre-wrap font-sans text-sm font-bold leading-relaxed">
            {field.value}
          </pre>
        </div>
      ))}
    </div>
  );
};
