import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Accessibility,
  BookOpen,
  Download,
  Flame,
  Globe,
  Heart,
  Info,
  Moon,
  ShieldCheck,
  Sun,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  Wrench,
  Zap,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { AVATAR_OPTIONS } from '../data/shopAndAchievements';
import { AppleEmoji } from '../components/AppleEmoji';
import { AvatarVisual } from '../components/AvatarVisual';
import { Mascot } from '../components/Mascot';
import { InterfaceLang } from '../types';
import { StreakScreen } from '../features/social/StreakScreen';
import { playPop, playWrong } from '../audio/soundEngine';

export const ProfilePage: React.FC = () => {
  const {
    user,
    xp,
    gems,
    streak,
    words,
    mistakes,
    quests,
    mathCompletedUnits,
    chessSolvedPuzzles,
    musicCompletedUnits,
    completedStories,
    claimedChests,
    ownedOutfits,
    aiLessonCache,
    lessonsCompletedCount,
    darkMode,
    soundEnabled,
    heartsMode,
    interfaceLang,
    accessibility,
    equippedOutfit,
    activeDates,
    frozenDates,
    devDayOffset,
    updateUserProfile,
    toggleDarkMode,
    toggleSound,
    setHeartsMode,
    setInterfaceLang,
    updateAccessibility,
    fastForwardDays,
    triggerLeagueWeekEnd,
    addDevResources,
    exportBackupData,
    importBackupData,
    resetAllProgress,
  } = useAppStore();

  const [editNick, setEditNick] = useState(user.nickname);
  const [showAbout, setShowAbout] = useState(false);
  const [versionTaps, setVersionTaps] = useState(0);
  const [showDevPanel, setShowDevPanel] = useState(false);
  const [showStreakOverlay, setShowStreakOverlay] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [backupFeedback, setBackupFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setEditNick(user.nickname);
  }, [user.nickname]);

  const handleExportJson = () => {
    const payload = exportBackupData();
    const raw = JSON.stringify(payload, null, 2);
    const blob = new Blob([raw], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lingouz-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    playPop();
    setBackupFeedback({ ok: true, text: 'Zaxira fayl (JSON) muvaffaqiyatli yuklab olindi!' });
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const res = importBackupData(text);
      if (res.ok) {
        playPop();
      } else {
        playWrong();
      }
      setBackupFeedback({ ok: res.ok, text: res.messageUz });
    } catch {
      playWrong();
      setBackupFeedback({
        ok: false,
        text: "Faylni o‘qib bo‘lmadi. Iltimos, yaroqli JSON zaxira faylini tanlang.",
      });
    }
  };

  const safeWords = words ?? [];
  const safeMistakes = mistakes ?? [];
  const safeQuests = quests ?? [];
  const safeMath = mathCompletedUnits ?? [];
  const safeChess = chessSolvedPuzzles ?? [];
  const safeMusic = musicCompletedUnits ?? [];
  const safeStories = completedStories ?? [];
  const safeChests = claimedChests ?? [];
  const safeOutfits = (ownedOutfits ?? []).filter((o) => o !== 'none');
  const aiLessonsCount = Object.keys(aiLessonCache ?? {}).length;

  const sectionStatuses = [
    {
      label: 'Ingliz tili hikoyalari',
      count: safeStories.length,
      unitUz: 'ta hikoya',
    },
    {
      label: 'Xazina sandiqlari',
      count: safeChests.length,
      unitUz: 'ta sandiq',
    },
    {
      label: 'Matematika',
      count: safeMath.length,
      unitUz: 'ta bo‘lim',
    },
    {
      label: 'Shaxmat',
      count: safeChess.length,
      unitUz: 'ta jumboq',
    },
    {
      label: 'Musiqa',
      count: safeMusic.length,
      unitUz: 'ta bo‘lim',
    },
    {
      label: 'O‘rganilgan so‘zlar',
      count: safeWords.length,
      unitUz: 'ta so‘z',
    },
    {
      label: 'Xatolar banki',
      count: safeMistakes.length,
      unitUz: 'ta xato',
    },
    {
      label: 'Kunlik vazifalar',
      count: safeQuests.length,
      unitUz: 'ta vazifa',
    },
    {
      label: 'Sotib olingan kiyimlar',
      count: safeOutfits.length,
      unitUz: 'ta kiyim',
    },
    {
      label: 'Saqlangan AI darslar',
      count: aiLessonsCount,
      unitUz: 'ta dars',
    },
  ];

  if (showStreakOverlay) {
    return (
      <StreakScreen
        streakCount={streak}
        activeDates={activeDates}
        frozenDates={frozenDates}
        onClose={() => setShowStreakOverlay(false)}
      />
    );
  }

  return (
    <div className="flex flex-col gap-6 pb-8">
      {/* User Header Card */}
      <div className="rounded-3xl border-2 border-slate-200 dark:border-[#37464F] bg-white dark:bg-[#1A2C32] p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div
            className="w-20 h-20 rounded-3xl flex items-center justify-center border-4 border-[#22C55E] shrink-0 bg-transparent"
            style={{ backgroundColor: user.avatarEmoji === '🦉' ? 'transparent' : user.avatarBg }}
          >
            <AvatarVisual
              emoji={user.avatarEmoji}
              size={user.avatarEmoji === '🦉' ? 68 : 46}
            />
          </div>
          <div>
            <h1 className="text-2xl font-black">{user.nickname}</h1>
            <p className="text-xs font-bold text-slate-500">
              {user.isGuest ? 'Mehmon profili' : user.email} · {user.isSuper ? 'Super LingoUz ✨' : 'Bepul rejim'}
            </p>
            <div className="flex gap-1.5 mt-2 flex-wrap">
              {AVATAR_OPTIONS.map((av) => (
                <button
                  key={av.label}
                  onClick={() => {
                    playPop();
                    updateUserProfile({ avatarEmoji: av.emoji, avatarBg: av.bg });
                  }}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center border shrink-0 cursor-pointer ${
                    user.avatarEmoji === av.emoji ? 'border-[#22C55E] scale-110' : 'border-transparent opacity-75'
                  }`}
                  style={{ backgroundColor: av.emoji === '🦉' ? 'transparent' : av.bg }}
                >
                  <AvatarVisual emoji={av.emoji} size={av.emoji === '🦉' ? 30 : 18} />
                </button>
              ))}
            </div>
          </div>
        </div>
        <Mascot mood="happy" size={82} outfit={equippedOutfit} />
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-2xl border-2 border-slate-200 dark:border-[#37464F] bg-white dark:bg-[#1A2C32] p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-black text-[#FF9600]">
            <Flame className="w-4 h-4 fill-[#FF9600]" />
            <span>Streak</span>
          </div>
          <div className="text-2xl font-black mt-1">{streak} kun</div>
        </div>
        <div className="rounded-2xl border-2 border-slate-200 dark:border-[#37464F] bg-white dark:bg-[#1A2C32] p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-black text-[#FFC800]">
            <Zap className="w-4 h-4 fill-[#FFC800]" />
            <span>Jami XP</span>
          </div>
          <div className="text-2xl font-black mt-1">{xp}</div>
        </div>
        <div className="rounded-2xl border-2 border-slate-200 dark:border-[#37464F] bg-white dark:bg-[#1A2C32] p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-black text-[#1CB0F6]">
            <BookOpen className="w-4 h-4" />
            <span>So‘zlar</span>
          </div>
          <div className="text-2xl font-black mt-1">{safeWords.length}</div>
        </div>
        <div className="rounded-2xl border-2 border-slate-200 dark:border-[#37464F] bg-white dark:bg-[#1A2C32] p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-black text-[#22C55E]">
            <ShieldCheck className="w-4 h-4" />
            <span>Darslar</span>
          </div>
          <div className="text-2xl font-black mt-1">{lessonsCompletedCount}</div>
        </div>
      </div>

      {/* Section Progress Overview (graceful Hali boshlanmagan states) */}
      <section className="rounded-3xl border-2 border-slate-200 dark:border-[#37464F] bg-white dark:bg-[#1A2C32] p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-black">Bo‘limlar holati</h2>
          <span className="text-xs font-black text-[#1CB0F6]">{gems} 💎</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {sectionStatuses.map((sec) => (
            <div
              key={sec.label}
              className="px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-[#131F24] border border-slate-200 dark:border-[#37464F] flex items-center justify-between gap-2"
            >
              <span className="text-xs font-extrabold">{sec.label}</span>
              <span
                className={`text-xs font-black ${
                  sec.count > 0 ? 'text-[#22C55E]' : 'text-slate-400'
                }`}
              >
                {sec.count > 0 ? `${sec.count} ${sec.unitUz}` : 'Hali boshlanmagan'}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Nickname edit */}
      <div className="rounded-3xl border-2 border-slate-200 dark:border-[#37464F] bg-white dark:bg-[#1A2C32] p-4 flex gap-2">
        <input
          type="text"
          value={editNick}
          onChange={(e) => setEditNick(e.target.value)}
          className="flex-1 px-4 py-2.5 rounded-2xl bg-slate-100 dark:bg-[#131F24] font-bold text-sm focus:outline-none"
        />
        <button
          onClick={() => updateUserProfile({ nickname: editNick.trim() || user.nickname })}
          className="px-4 py-2.5 rounded-2xl bg-[#22C55E] border-b-4 border-[#16A34A] text-white font-black text-xs cursor-pointer"
        >
          Saqlash
        </button>
      </div>

      {/* Main Settings */}
      <section className="rounded-3xl border-2 border-slate-200 dark:border-[#37464F] bg-white dark:bg-[#1A2C32] p-5 flex flex-col gap-4">
        <h2 className="text-lg font-black">Sozlamalar</h2>

        <div className="flex items-center justify-between">
          <span className="font-extrabold text-sm flex items-center gap-2">
            {darkMode ? <Moon className="w-4 h-4 text-[#CE82FF]" /> : <Sun className="w-4 h-4 text-[#FFC800]" />}
            <span>Tungi rejim (Dark Mode)</span>
          </span>
          <button
            onClick={toggleDarkMode}
            className={`w-14 h-8 rounded-full p-1 transition cursor-pointer ${
              darkMode ? 'bg-[#22C55E]' : 'bg-slate-300'
            }`}
          >
            <div
              className={`w-6 h-6 rounded-full bg-white transition-transform ${
                darkMode ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between">
          <span className="font-extrabold text-sm flex items-center gap-2">
            {soundEnabled ? <Volume2 className="w-4 h-4 text-[#1CB0F6]" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
            <span>Tovush effektlari</span>
          </span>
          <button
            onClick={toggleSound}
            className={`w-14 h-8 rounded-full p-1 transition cursor-pointer ${
              soundEnabled ? 'bg-[#22C55E]' : 'bg-slate-300'
            }`}
          >
            <div
              className={`w-6 h-6 rounded-full bg-white transition-transform ${
                soundEnabled ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between">
          <span className="font-extrabold text-sm flex items-center gap-2">
            <Heart className="w-4 h-4 text-[#FF4B4B]" />
            <span>Jonlar rejimi (5 ta yurak)</span>
          </span>
          <button
            onClick={() => setHeartsMode(!heartsMode)}
            className={`w-14 h-8 rounded-full p-1 transition cursor-pointer ${
              heartsMode ? 'bg-[#FF4B4B]' : 'bg-slate-300 dark:bg-[#37464F]'
            }`}
          >
            <div
              className={`w-6 h-6 rounded-full bg-white transition-transform ${
                heartsMode ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="font-extrabold text-sm flex items-center gap-2">
            <Globe className="w-4 h-4 text-[#22C55E]" />
            <span>Interfeys tili</span>
          </span>
          <select
            value={interfaceLang}
            onChange={(e) => setInterfaceLang(e.target.value as InterfaceLang)}
            className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-[#131F24] border border-slate-200 dark:border-[#37464F] font-extrabold text-xs"
          >
            <option value="uz">O‘zbekcha</option>
            <option value="en">English</option>
            <option value="ru">Русский</option>
            <option value="tr">Türkçe</option>
          </select>
        </div>
      </section>

      {/* Accessibility Settings */}
      <section className="rounded-3xl border-2 border-slate-200 dark:border-[#37464F] bg-white dark:bg-[#1A2C32] p-5 flex flex-col gap-4">
        <h2 className="text-lg font-black flex items-center gap-2">
          <Accessibility className="w-5 h-5 text-[#1CB0F6]" />
          <span>Qulaylik (Accessibility)</span>
        </h2>

        <label className="flex items-center justify-between text-sm font-extrabold cursor-pointer">
          <span>Disleksiya uchun qulay shrift</span>
          <input
            type="checkbox"
            checked={accessibility.dyslexiaFont}
            onChange={(e) => updateAccessibility({ dyslexiaFont: e.target.checked })}
            className="w-5 h-5 accent-[#22C55E]"
          />
        </label>

        <label className="flex items-center justify-between text-sm font-extrabold cursor-pointer">
          <span>Yuqori kontrast</span>
          <input
            type="checkbox"
            checked={accessibility.highContrast}
            onChange={(e) => updateAccessibility({ highContrast: e.target.checked })}
            className="w-5 h-5 accent-[#22C55E]"
          />
        </label>

        <label className="flex items-center justify-between text-sm font-extrabold cursor-pointer">
          <span>Kamaytirilgan animatsiya</span>
          <input
            type="checkbox"
            checked={accessibility.reducedMotion}
            onChange={(e) => updateAccessibility({ reducedMotion: e.target.checked })}
            className="w-5 h-5 accent-[#22C55E]"
          />
        </label>

        <div className="flex items-center justify-between">
          <span className="text-sm font-extrabold">Matn kattaligi</span>
          <div className="flex gap-1.5">
            {(['normal', 'lg', 'xl'] as const).map((sz) => (
              <button
                key={sz}
                onClick={() => updateAccessibility({ fontSize: sz })}
                className={`px-3 py-1 rounded-xl text-xs font-black cursor-pointer ${
                  accessibility.fontSize === sz
                    ? 'bg-[#1CB0F6] text-white'
                    : 'bg-slate-100 dark:bg-[#131F24]'
                }`}
              >
                {sz === 'normal' ? 'Oddiy' : sz === 'lg' ? 'Katta' : 'Juda katta'}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Data & Store & About */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleImportJson}
        className="hidden"
      />
      {backupFeedback && (
        <div
          className={`px-4 py-3 rounded-2xl border text-xs font-black ${
            backupFeedback.ok
              ? 'bg-[#22C55E]/15 border-[#22C55E] text-[#16A34A] dark:text-[#4ADE80]'
              : 'bg-[#FF4B4B]/15 border-[#FF4B4B] text-[#FF4B4B]'
          }`}
        >
          {backupFeedback.text}
        </div>
      )}
      <div className="flex flex-wrap gap-2.5">
        <button
          onClick={handleExportJson}
          className="flex-1 min-w-[150px] py-3 px-4 rounded-2xl border-2 border-slate-200 dark:border-[#37464F] bg-white dark:bg-[#1A2C32] font-black text-xs flex items-center justify-center gap-2 cursor-pointer"
        >
          <Download className="w-4 h-4 text-[#1CB0F6]" />
          <span>JSON zaxira yuklash</span>
        </button>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex-1 min-w-[150px] py-3 px-4 rounded-2xl border-2 border-slate-200 dark:border-[#37464F] bg-white dark:bg-[#1A2C32] font-black text-xs flex items-center justify-center gap-2 cursor-pointer"
        >
          <Upload className="w-4 h-4 text-[#CE82FF]" />
          <span>JSON zaxira tiklash</span>
        </button>
        <button
          onClick={() => setShowAbout((v) => !v)}
          className="flex-1 min-w-[150px] py-3 px-4 rounded-2xl border-2 border-slate-200 dark:border-[#37464F] bg-white dark:bg-[#1A2C32] font-black text-xs flex items-center justify-center gap-2 cursor-pointer"
        >
          <Info className="w-4 h-4 text-[#22C55E]" />
          <span>Ilova haqida</span>
        </button>
        <button
          onClick={() => setConfirmReset(true)}
          className="py-3 px-4 rounded-2xl border-2 border-[#FF4B4B]/40 bg-[#FF4B4B]/10 text-[#FF4B4B] font-black text-xs flex items-center justify-center gap-2 cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
          <span>Tozalash</span>
        </button>
      </div>

      {/* Play Store / Legal Quick Links */}
      <div className="flex flex-wrap gap-3 text-xs font-extrabold text-[#1CB0F6]">
        <Link to="/store-assets" className="hover:underline">Play Store Skrinshotlar</Link>
        <Link to="/store-listing" className="hover:underline">Store Tavsifi</Link>
        <Link to="/privacy" className="hover:underline">Maxfiylik siyosati</Link>
        <Link to="/terms" className="hover:underline">Foydalanish shartlari</Link>
      </div>

      {showAbout && (
        <div className="rounded-3xl border-2 border-[#22C55E]/40 bg-white dark:bg-[#1A2C32] p-5 flex flex-col items-center text-center gap-3">
          <img
            src="/logo.png"
            alt="LingoUz"
            className="w-36 rounded-2xl bg-white p-2 object-contain border border-slate-200 dark:border-[#37464F] shadow-sm"
          />
          <div className="font-black text-lg">LingoUz — Til va ko‘nikmalarni o‘rganish platformasi</div>
          <p className="text-xs font-bold text-slate-500">
            O‘zbekistonlik o‘quvchilar uchun 40+ til, Matematika, Shaxmat va Musiqa kurslari.
          </p>
          <button
            onClick={() => {
              const next = versionTaps + 1;
              setVersionTaps(next);
              if (next >= 5) {
                setShowDevPanel(true);
              }
            }}
            className="text-xs font-black text-slate-400 cursor-pointer"
          >
            Versiya 1.0.0 ({versionTaps < 5 ? `Ishlab chiquvchi rejimi: ${5 - versionTaps}` : 'Faol'})
          </button>
        </div>
      )}

      {/* Hidden Developer Testing Panel */}
      {showDevPanel && (
        <div className="rounded-3xl border-2 border-[#CE82FF] bg-[#131F24] text-white p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="font-black text-sm flex items-center gap-2 text-[#CE82FF]">
              <Wrench className="w-4 h-4" />
              <span>Ishlab chiquvchi paneli (Vaqt siljishi: +{devDayOffset} kun)</span>
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            <button
              onClick={() => fastForwardDays(1)}
              className="py-2 px-3 rounded-xl bg-[#1A2C32] border border-[#37464F] font-black text-xs cursor-pointer"
            >
              +1 kun oldinga
            </button>
            <button
              onClick={() => fastForwardDays(7)}
              className="py-2 px-3 rounded-xl bg-[#1A2C32] border border-[#37464F] font-black text-xs cursor-pointer"
            >
              +7 kun oldinga
            </button>
            <button
              onClick={triggerLeagueWeekEnd}
              className="py-2 px-3 rounded-xl bg-[#FFC800] text-[#131F24] font-black text-xs cursor-pointer"
            >
              Liga haftasini tugatish
            </button>
            <button
              onClick={() => addDevResources(500, 200)}
              className="py-2 px-3 rounded-xl bg-[#22C55E] text-white font-black text-xs cursor-pointer"
            >
              +500 XP va +200 💎
            </button>
            <button
              onClick={() => setShowStreakOverlay(true)}
              className="py-2 px-3 rounded-xl bg-[#FF9600] text-white font-black text-xs cursor-pointer"
            >
              Streak ekranini ochish
            </button>
          </div>
        </div>
      )}

      {confirmReset && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#1A2C32] p-6 text-center flex flex-col gap-3">
            <h3 className="text-xl font-black text-[#FF4B4B]">Barcha natijalarni o‘chirasizmi?</h3>
            <p className="text-xs font-bold text-slate-500">Bu amalni orqaga qaytarib bo‘lmaydi.</p>
            <button
              onClick={() => {
                resetAllProgress();
                setConfirmReset(false);
              }}
              className="w-full py-3 rounded-2xl bg-[#FF4B4B] text-white font-black cursor-pointer"
            >
              HA, TOZALASH
            </button>
            <button
              onClick={() => setConfirmReset(false)}
              className="w-full py-2.5 rounded-2xl font-black text-slate-400 cursor-pointer"
            >
              BEKOR QILISH
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
