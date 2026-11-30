import React, { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Award,
  Bell,
  BookOpen,
  Dumbbell,
  Flame,
  Gem,
  Heart,
  Home,
  MessageSquare,
  ShoppingBag,
  Trophy,
  User as UserIcon,
  Zap,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { UI_TEXT } from '../data/i18n';
import { ALL_COURSES } from '../data/courses';
import { FlagSvg } from './FlagSvg';
import { AppleEmoji } from './AppleEmoji';
import { OfflineIndicator } from './OfflineIndicator';
import { PWAInstallButton } from './PWAInstallButton';
import { StreakScreen } from '../features/social/StreakScreen';
import { formatCountdown, getEffectiveNow } from '../utils/timeEngine';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navigate = useNavigate();
  const {
    interfaceLang,
    activeCourseId,
    streak,
    activeDates,
    frozenDates,
    gems,
    energy,
    heartsMode,
    hearts,
    nextEnergyTimestamp,
    nextHeartTimestamp,
    user,
    notifications,
    devDayOffset,
    pendingStreakCelebration,
    dismissStreakCelebration,
    markNotificationsRead,
    tickRegen,
    refillResourceWithGems,
    activateSuper,
  } = useAppStore();

  const t = UI_TEXT[interfaceLang];
  const activeCourse = ALL_COURSES.find((c) => c.id === activeCourseId) || ALL_COURSES[0];

  const [showNotifs, setShowNotifs] = useState(false);
  const [showEnergyModal, setShowEnergyModal] = useState(false);
  const [showStreakModal, setShowStreakModal] = useState(false);

  useEffect(() => {
    tickRegen();
    const id = setInterval(tickRegen, 30_000);
    return () => clearInterval(id);
  }, [tickRegen]);

  const safeNotifications = notifications ?? [];
  const unreadCount = safeNotifications.filter((n) => !n.read).length;
  const resourceVal = heartsMode ? hearts : energy;
  const nextTs = heartsMode ? nextHeartTimestamp : nextEnergyTimestamp;

  const navItems = [
    { to: '/', label: t.nav.learn, icon: Home },
    { to: '/practice', label: t.nav.practice, icon: Dumbbell },
    { to: '/leagues', label: t.nav.leaderboard, icon: Trophy },
    { to: '/quests', label: t.nav.quests, icon: Award },
    { to: '/profile', label: t.nav.profile, icon: UserIcon },
  ];

  const extraLinks = [
    { to: '/courses', label: t.actions.courses, icon: BookOpen },
    { to: '/scenes', label: 'Suhbat sahnalari', icon: MessageSquare },
    { to: '/shop', label: "Do'kon", icon: ShoppingBag },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#131F24] text-slate-900 dark:text-white flex flex-col md:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="hidden md:flex flex-col w-64 shrink-0 border-r-2 border-slate-200 dark:border-[#37464F] bg-white dark:bg-[#131F24] p-4 sticky top-0 h-screen justify-between">
        <div className="flex flex-col gap-5">
          <div className="flex items-center gap-2.5 px-2">
            <img
              src="/logo.png"
              alt="LingoUz"
              className="w-11 h-11 rounded-xl bg-white p-0.5 object-contain border border-slate-200 dark:border-[#37464F] shrink-0"
            />
            <div>
              <div className="font-black text-xl tracking-tight text-[#22C55E]">LingoUz</div>
              <div className="text-[10px] font-bold text-slate-400">O‘zbekcha platforma</div>
            </div>
          </div>

          <nav className="flex flex-col gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `px-4 py-3 rounded-2xl font-black text-sm flex items-center gap-3 border-2 transition ${
                      isActive
                        ? 'bg-[#DDF4FF] dark:bg-[#1CB0F6]/20 border-[#1CB0F6] text-[#1CB0F6]'
                        : 'border-transparent hover:bg-slate-100 dark:hover:bg-[#1A2C32]'
                    }`
                  }
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
            <div className="my-2 border-t border-slate-200 dark:border-[#37464F]" />
            {extraLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `px-4 py-2.5 rounded-2xl font-extrabold text-sm flex items-center gap-3 border-2 transition ${
                      isActive
                        ? 'bg-[#22C55E]/15 border-[#22C55E] text-[#22C55E]'
                        : 'border-transparent hover:bg-slate-100 dark:hover:bg-[#1A2C32]'
                    }`
                  }
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col gap-2">
          <PWAInstallButton />
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        <OfflineIndicator />

        {/* Sticky Top Status Header */}
        <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#131F24]/95 backdrop-blur border-b-2 border-slate-200 dark:border-[#37464F]">
          <div className="max-w-3xl mx-auto px-4 py-2.5 flex items-center justify-between gap-2">
            {/* Brand mark (mobile) + Active Course Switcher Pill */}
            <div className="flex items-center gap-2 min-w-0">
              <button
                onClick={() => navigate('/')}
                aria-label="LingoUz bosh sahifa"
                className="md:hidden w-8 h-8 rounded-xl bg-white p-0.5 border border-slate-200 dark:border-[#37464F] shrink-0 overflow-hidden cursor-pointer"
              >
                <img src="/logo.png" alt="LingoUz" className="w-full h-full object-contain" />
              </button>
              <button
                onClick={() => navigate('/courses')}
                className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-2xl bg-slate-100 dark:bg-[#1A2C32] border-2 border-slate-200 dark:border-[#37464F] font-black text-xs sm:text-sm cursor-pointer min-w-0"
              >
                {activeCourse.flagCode ? (
                  <FlagSvg code={activeCourse.flagCode} className="w-6 h-4" />
                ) : (
                  <AppleEmoji
                    emoji={
                      activeCourse.category === 'math'
                        ? '🧮'
                        : activeCourse.category === 'chess'
                        ? '♟️'
                        : '🎵'
                    }
                    size={18}
                  />
                )}
                <span className="truncate max-w-[90px] sm:max-w-none">{activeCourse.nameUz}</span>
              </button>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              {/* Streak */}
              <button
                onClick={() => setShowStreakModal(true)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-[#1A2C32] font-black text-sm text-[#FF9600] cursor-pointer"
              >
                <Flame className="w-5 h-5 fill-[#FF9600]" />
                <span>{streak}</span>
              </button>

              {/* Gems */}
              <button
                onClick={() => navigate('/shop')}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-[#1A2C32] font-black text-sm text-[#1CB0F6] cursor-pointer"
              >
                <Gem className="w-5 h-5 fill-[#1CB0F6]" />
                <span>{gems}</span>
              </button>

              {/* Energy or Hearts */}
              <button
                onClick={() => setShowEnergyModal(true)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-[#1A2C32] font-black text-sm text-[#FF4B4B] cursor-pointer"
              >
                {heartsMode ? (
                  <Heart className="w-5 h-5 fill-[#FF4B4B]" />
                ) : (
                  <Zap className="w-5 h-5 fill-[#FF9600] text-[#FF9600]" />
                )}
                <span>{user.isSuper ? '∞' : resourceVal}</span>
              </button>

              {/* Notifications Bell */}
              <button
                onClick={() => {
                  setShowNotifs((v) => !v);
                  markNotificationsRead();
                }}
                aria-label="Bildirishnomalar"
                className="relative p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-[#1A2C32] cursor-pointer"
              >
                <Bell className="w-5 h-5 text-slate-400" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-[#FF4B4B]" />
                )}
              </button>
            </div>
          </div>

          {showNotifs && (
            <div className="max-w-3xl mx-auto px-4 pb-3">
              <div className="rounded-2xl border-2 border-slate-200 dark:border-[#37464F] bg-white dark:bg-[#1A2C32] p-3 flex flex-col gap-2 max-h-56 overflow-y-auto">
                {safeNotifications.length === 0 ? (
                  <div className="text-xs font-bold text-slate-400 p-2 text-center">
                    Hali boshlanmagan
                  </div>
                ) : (
                  safeNotifications.map((n) => (
                    <div key={n.id} className="text-xs p-2 rounded-xl bg-slate-50 dark:bg-[#131F24]">
                      <div className="font-black">{n.titleUz}</div>
                      <div className="font-bold text-slate-500">{n.bodyUz}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </header>

        <main className="flex-1 max-w-3xl w-full mx-auto px-4 pt-5 pb-24 md:pb-8">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation (5 Tabs) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white dark:bg-[#131F24] border-t-2 border-slate-200 dark:border-[#37464F] px-2 py-1.5 grid grid-cols-5">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-1.5 rounded-2xl text-[10px] font-black transition ${
                  isActive ? 'text-[#22C55E]' : 'text-slate-400'
                }`
              }
            >
              <Icon className="w-6 h-6" />
              <span className="mt-0.5">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Energy / Hearts Info Modal */}
      {showEnergyModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#1A2C32] border-2 border-slate-200 dark:border-[#37464F] p-6 text-center flex flex-col gap-3">
            <h3 className="text-xl font-black">
              {heartsMode ? t.energy.heartsTitle : t.energy.title}: {user.isSuper ? '∞' : resourceVal}
            </h3>
            {nextTs && !user.isSuper && (
              <p className="text-xs font-bold text-slate-400">
                {t.energy.waitLabel} {formatCountdown(nextTs - getEffectiveNow(devDayOffset))}
              </p>
            )}
            <button
              disabled={gems < 50}
              onClick={() => {
                if (refillResourceWithGems()) setShowEnergyModal(false);
              }}
              className={`w-full py-3 rounded-2xl font-black text-sm border-b-4 cursor-pointer ${
                gems >= 50
                  ? 'bg-[#22C55E] border-[#16A34A] text-white'
                  : 'bg-slate-200 dark:bg-[#37464F] text-slate-400 border-transparent'
              }`}
            >
              {t.energy.gemRefill}
            </button>
            <button
              onClick={() => {
                activateSuper();
                setShowEnergyModal(false);
              }}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#CE82FF] to-[#1CB0F6] text-white font-black text-sm cursor-pointer"
            >
              {t.energy.superLabel}
            </button>
            <button
              onClick={() => setShowEnergyModal(false)}
              className="text-xs font-black text-slate-400 cursor-pointer pt-1"
            >
              {t.actions.close}
            </button>
          </div>
        </div>
      )}

      {/* Streak Celebration or Quick View */}
      {(pendingStreakCelebration || showStreakModal) && (
        <StreakScreen
          streakCount={pendingStreakCelebration?.streak ?? streak}
          activeDates={pendingStreakCelebration?.activeDates ?? activeDates ?? []}
          frozenDates={pendingStreakCelebration?.frozenDates ?? frozenDates ?? []}
          onClose={() => {
            dismissStreakCelebration();
            setShowStreakModal(false);
          }}
        />
      )}
    </div>
  );
};
