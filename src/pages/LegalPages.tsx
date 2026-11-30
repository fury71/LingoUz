import React from 'react';
import { Link } from 'react-router-dom';

export const PrivacyPage: React.FC = () => (
  <div className="max-w-2xl mx-auto flex flex-col gap-4 pb-10">
    <h1 className="text-2xl font-black">Maxfiylik siyosati (Privacy Policy)</h1>
    <p className="text-sm font-bold text-slate-500 dark:text-slate-300 leading-relaxed">
      LingoUz foydalanuvchilarning shaxsiy maxfiyligini hurmat qiladi. Sizning o‘quv natijalaringiz,
      streak kunlaringiz va lug‘at zaxirangiz qurilmangizdagi mahalliy xotirada (localStorage) saqlanadi.
    </p>
    <p className="text-sm font-bold text-slate-500 dark:text-slate-300 leading-relaxed">
      AI yordamchisi va suhbat funksiyalaridan foydalanganda faqat joriy savol matni xavfsiz server
      orqali qayta ishlanadi va uchinchi shaxslarga sotilmaydi. Mikrofon faqat talaffuz mashqlari
      paytida sizning ruxsatingiz bilan ishlatiladi.
    </p>
    <Link to="/profile" className="text-sm font-black text-[#1CB0F6] hover:underline">
      ← Profilga qaytish
    </Link>
  </div>
);

export const TermsPage: React.FC = () => (
  <div className="max-w-2xl mx-auto flex flex-col gap-4 pb-10">
    <h1 className="text-2xl font-black">Foydalanish shartlari (Terms of Service)</h1>
    <p className="text-sm font-bold text-slate-500 dark:text-slate-300 leading-relaxed">
      LingoUz ta’lim platformasidan foydalanish orqali siz ilovadan faqat shaxsiy o‘rganish va
      bilim oshirish maqsadida foydalanishga rozilik bildirasiz.
    </p>
    <p className="text-sm font-bold text-slate-500 dark:text-slate-300 leading-relaxed">
      Ilovadagi olmoslar, yutuqlar va «Super LingoUz» sinov imkoniyatlari ta’lim jarayonini
      rag‘batlantirish uchun mo‘ljallangan virtual mukofotlardir.
    </p>
    <Link to="/profile" className="text-sm font-black text-[#1CB0F6] hover:underline">
      ← Profilga qaytish
    </Link>
  </div>
);
