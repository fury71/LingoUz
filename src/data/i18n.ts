import { InterfaceLang } from '../types';

export const UI_TEXT: Record<
  InterfaceLang,
  {
    appName: string;
    tagline: string;
    nav: {
      learn: string;
      practice: string;
      leaderboard: string;
      quests: string;
      profile: string;
    };
    actions: {
      start: string;
      continue: string;
      check: string;
      skip: string;
      back: string;
      close: string;
      save: string;
      cancel: string;
      courses: string;
      guidebook: string;
      explainAi: string;
    };
    feedback: {
      correct: string[];
      typo: string;
      wrongPrefix: string;
      comboPrefix: string;
    };
    energy: {
      title: string;
      heartsTitle: string;
      outOfEnergy: string;
      outOfHearts: string;
      practiceRecharge: string;
      gemRefill: string;
      waitLabel: string;
      superLabel: string;
    };
    streak: {
      daysLabel: string;
      saveBtn: string;
      atRisk: string;
      freezeLabel: string;
    };
  }
> = {
  uz: {
    appName: 'LingoUz',
    tagline: "Til va ko'nikmalarni o'rganish platformasi",
    nav: {
      learn: 'Dars',
      practice: 'Mashq',
      leaderboard: 'Musobaqa',
      quests: 'Vazifalar',
      profile: 'Profil',
    },
    actions: {
      start: 'BOSHLASH',
      continue: 'DAVOM ETISH',
      check: 'TEKSHIRISH',
      skip: "HOZIR GAPIRA OLMAYMAN",
      back: 'Orqaga',
      close: 'Yopish',
      save: 'Saqlash',
      cancel: 'Bekor qilish',
      courses: 'Kurslar',
      guidebook: "Qo'llanma",
      explainAi: 'Javobimni tushuntir (AI)',
    },
    feedback: {
      correct: ['Ajoyib!', "Zo'r!", "To'g'ri!", 'Barakalla!', 'Mukammal!'],
      typo: "Yozuvda kichik xato bor, lekin to'g'ri qabul qilindi!",
      wrongPrefix: "To'g'ri javob:",
      comboPrefix: 'Ketma-ketlik!',
    },
    energy: {
      title: 'Energiya',
      heartsTitle: 'Jonlar',
      outOfEnergy: 'Energiya tugadi!',
      outOfHearts: 'Jonlaringiz tugadi!',
      practiceRecharge: 'Mashq bilan tiklash (+5)',
      gemRefill: "Olmos bilan to'ldirish (50)",
      waitLabel: 'Keyingi tiklanish:',
      superLabel: 'Super LingoUz (Cheksiz)',
    },
    streak: {
      daysLabel: 'kunlik streak',
      saveBtn: 'STREAKNI SAQLASH',
      atRisk: "Bugungi darsni bajaring — streakangiz xavf ostida!",
      freezeLabel: 'Streak muzlatgich',
    },
  },
  en: {
    appName: 'LingoUz',
    tagline: 'Language & Skills Learning Platform',
    nav: {
      learn: 'Learn',
      practice: 'Practice',
      leaderboard: 'Leagues',
      quests: 'Quests',
      profile: 'Profile',
    },
    actions: {
      start: 'START',
      continue: 'CONTINUE',
      check: 'CHECK',
      skip: "CAN'T SPEAK NOW",
      back: 'Back',
      close: 'Close',
      save: 'Save',
      cancel: 'Cancel',
      courses: 'Courses',
      guidebook: 'Guidebook',
      explainAi: 'Explain my answer (AI)',
    },
    feedback: {
      correct: ['Awesome!', 'Great!', 'Correct!', 'Well done!', 'Perfect!'],
      typo: 'You had a small typo, accepted!',
      wrongPrefix: 'Correct answer:',
      comboPrefix: 'Combo!',
    },
    energy: {
      title: 'Energy',
      heartsTitle: 'Hearts',
      outOfEnergy: 'Out of energy!',
      outOfHearts: 'Out of hearts!',
      practiceRecharge: 'Practice to recharge (+5)',
      gemRefill: 'Refill with gems (50)',
      waitLabel: 'Next recharge in:',
      superLabel: 'Super LingoUz (Unlimited)',
    },
    streak: {
      daysLabel: 'day streak',
      saveBtn: 'SAVE STREAK',
      atRisk: 'Complete a lesson today to keep your streak!',
      freezeLabel: 'Streak Freeze',
    },
  },
  ru: {
    appName: 'LingoUz',
    tagline: 'Платформа для изучения языков и навыков',
    nav: {
      learn: 'Урок',
      practice: 'Тренировка',
      leaderboard: 'Лиги',
      quests: 'Задания',
      profile: 'Профиль',
    },
    actions: {
      start: 'НАЧАТЬ',
      continue: 'ДАЛЕЕ',
      check: 'ПРОВЕРИТЬ',
      skip: 'НЕ МОГУ ГОВОРИТЬ СЕЙЧАС',
      back: 'Назад',
      close: 'Закрыть',
      save: 'Сохранить',
      cancel: 'Отмена',
      courses: 'Курсы',
      guidebook: 'Справочник',
      explainAi: 'Объяснить ответ (AI)',
    },
    feedback: {
      correct: ['Отлично!', 'Супер!', 'Верно!', 'Молодец!', 'Идеально!'],
      typo: 'Небольшая опечатка, но ответ засчитан!',
      wrongPrefix: 'Правильный ответ:',
      comboPrefix: 'Серия!',
    },
    energy: {
      title: 'Энергия',
      heartsTitle: 'Жизни',
      outOfEnergy: 'Энергия закончилась!',
      outOfHearts: 'Жизни закончились!',
      practiceRecharge: 'Пополнить практикой (+5)',
      gemRefill: 'Пополнить за алмазы (50)',
      waitLabel: 'Следующее пополнение:',
      superLabel: 'Super LingoUz (Безлимит)',
    },
    streak: {
      daysLabel: 'дней подряд',
      saveBtn: 'СОХРАНИТЬ СЕРИЮ',
      atRisk: 'Пройдите урок сегодня, чтобы не потерять серию!',
      freezeLabel: 'Заморозка серии',
    },
  },
  tr: {
    appName: 'LingoUz',
    tagline: 'Dil ve Beceri Öğrenme Platformu',
    nav: {
      learn: 'Ders',
      practice: 'Pratik',
      leaderboard: 'Ligler',
      quests: 'Görevler',
      profile: 'Profil',
    },
    actions: {
      start: 'BAŞLA',
      continue: 'DEVAM ET',
      check: 'KONTROL ET',
      skip: 'ŞİMDİ KONUŞAMIYORUM',
      back: 'Geri',
      close: 'Kapat',
      save: 'Kaydet',
      cancel: 'İptal',
      courses: 'Kurslar',
      guidebook: 'Rehber',
      explainAi: 'Cevabımı açıkla (AI)',
    },
    feedback: {
      correct: ['Harika!', 'Süper!', 'Doğru!', 'Aferin!', 'Mükemmel!'],
      typo: 'Küçük bir yazım hatası var ama kabul edildi!',
      wrongPrefix: 'Doğru cevap:',
      comboPrefix: 'Seri!',
    },
    energy: {
      title: 'Enerji',
      heartsTitle: 'Canlar',
      outOfEnergy: 'Enerji bitti!',
      outOfHearts: 'Canlar bitti!',
      practiceRecharge: 'Pratik ile doldur (+5)',
      gemRefill: 'Elmas ile doldur (50)',
      waitLabel: 'Sonraki yenileme:',
      superLabel: 'Super LingoUz (Sınırsız)',
    },
    streak: {
      daysLabel: 'günlük seri',
      saveBtn: 'SERİYİ KAYDET',
      atRisk: 'Serini kaybetmemek için bugün bir ders tamamla!',
      freezeLabel: 'Seri Dondurma',
    },
  },
};
