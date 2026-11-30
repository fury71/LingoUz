import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  AccessibilitySettings,
  CourseProgress,
  InterfaceLang,
  League,
  LeagueUser,
  Lesson,
  Mistake,
  Notification,
  OnboardingAnswers,
  Quest,
  User,
  Word,
} from '../types';
import { QanotOutfit } from '../components/Mascot';
import {
  diffDays,
  ENERGY_MAX,
  ENERGY_REGEN_MS,
  getDayOffsetDateKey,
  getEffectiveNow,
  getIsoWeekKey,
  HEART_REGEN_MS,
  HEARTS_MAX,
  reconcileRegenCounter,
} from '../utils/timeEngine';
import { setSoundEnabled } from '../audio/soundEngine';

export const LEAGUES: League[] = [
  { id: 'bronze', tierIndex: 0, nameUz: 'Bronza ligasi', badgeEmoji: '🥉', color: '#CD7F32' },
  { id: 'silver', tierIndex: 1, nameUz: 'Kumush ligasi', badgeEmoji: '🥈', color: '#94A3B8' },
  { id: 'gold', tierIndex: 2, nameUz: 'Oltin ligasi', badgeEmoji: '🥇', color: '#FFC800' },
  { id: 'sapphire', tierIndex: 3, nameUz: 'Sapfir ligasi', badgeEmoji: '💎', color: '#1CB0F6' },
  { id: 'ruby', tierIndex: 4, nameUz: 'Yoqut ligasi', badgeEmoji: '❤️', color: '#FF4B4B' },
  { id: 'emerald', tierIndex: 5, nameUz: 'Zumrad ligasi', badgeEmoji: '🌱', color: '#22C55E' },
  { id: 'amethyst', tierIndex: 6, nameUz: 'Ametist ligasi', badgeEmoji: '🌟', color: '#CE82FF' },
  { id: 'pearl', tierIndex: 7, nameUz: 'Marvarid ligasi', badgeEmoji: '✨', color: '#FF86D0' },
  { id: 'obsidian', tierIndex: 8, nameUz: 'Obsidian ligasi', badgeEmoji: '⚡', color: '#475569' },
  { id: 'diamond', tierIndex: 9, nameUz: 'Olmos ligasi', badgeEmoji: '👑', color: '#00CD9C' },
];

export const STREAK_MILESTONES = [3, 7, 14, 30, 50, 100, 200, 365];

const SIMULATED_NAMES = [
  { name: 'Aziza Karimova', emoji: '🦊', bg: '#FFE4C4' },
  { name: 'Javohir Toshmatov', emoji: '🦁', bg: '#FEF08A' },
  { name: 'Madina Rustamova', emoji: '🐼', bg: '#E2E8F0' },
  { name: 'Sardorbek Alimov', emoji: '🐯', bg: '#FED7AA' },
  { name: 'Dilnoza Qodirova', emoji: '🦋', bg: '#E0F2FE' },
  { name: 'Boburmirzo Tursunov', emoji: '🦅', bg: '#DCFCE7' },
  { name: 'Sevara Mirzayeva', emoji: '🐰', bg: '#FCE7F3' },
  { name: 'Jasurbek Umarov', emoji: '🐺', bg: '#F1F5F9' },
  { name: 'Mohinur Abdullayeva', emoji: '🦉', bg: '#EDE9FE' },
  { name: 'Bekzod Ergashev', emoji: '🐻', bg: '#FDE68A' },
  { name: 'Zarina Xolmatova', emoji: '🌟', bg: '#FEF9C3' },
  { name: 'Alisher Navoiyev', emoji: '🦅', bg: '#DBEAFE' },
  { name: 'Kamola Saidova', emoji: '🦋', bg: '#FCE7F3' },
  { name: 'Temur Malik', emoji: '🦁', bg: '#FFEDD5' },
  { name: 'Nigora Rahimova', emoji: '🐰', bg: '#E0E7FF' },
  { name: 'Diyorbek Hasanov', emoji: '🐯', bg: '#DCFCE7' },
  { name: 'Laylo Sobirova', emoji: '🐼', bg: '#F3E8FF' },
  { name: 'Umidjon Ismoilov', emoji: '🦊', bg: '#FEF3C7' },
  { name: 'Malika Normatova', emoji: '🌱', bg: '#D1FAE5' },
  { name: 'Rustam Akbarov', emoji: '🐺', bg: '#E2E8F0' },
  { name: 'Nargiza Yusupova', emoji: '🌟', bg: '#FCE7F3' },
  { name: 'Sanjarbek Olimov', emoji: '🐻', bg: '#FED7AA' },
  { name: 'Shahnoza Karimova', emoji: '🦋', bg: '#DBEAFE' },
  { name: 'Farrux Murodov', emoji: '🦅', bg: '#ECFCCB' },
  { name: 'Gulnoza Turobova', emoji: '🐰', bg: '#FAE8FF' },
  { name: 'Otabek Qosimov', emoji: '🐯', bg: '#FFE4E6' },
  { name: 'Iroda Raxmatova', emoji: '🦉', bg: '#E0F2FE' },
  { name: 'Sherzod Turdiyev', emoji: '🦁', bg: '#FEF08A' },
  { name: 'Muazzam Nazarova', emoji: '🐼', bg: '#F1F5F9' },
  { name: 'Behruz Abdurahmonov', emoji: '🦊', bg: '#FFEDD5' },
];

export function generateSimulatedLeagueUsers(tierIndex: number): LeagueUser[] {
  const baseMultiplier = 1 + tierIndex * 0.35;
  return SIMULATED_NAMES.map((n, idx) => {
    // Realistic exponential/curved XP distribution
    const curve = Math.pow(30 - idx, 1.45) * 3.8 * baseMultiplier;
    return {
      id: `sim-u-${idx + 1}`,
      name: n.name,
      avatarEmoji: n.emoji,
      avatarBg: n.bg,
      weeklyXp: Math.max(10, Math.round(curve + ((idx * 17) % 25))),
    };
  }).sort((a, b) => b.weeklyXp - a.weeklyXp || a.name.localeCompare(b.name));
}

export function createDefaultQuests(): Quest[] {
  return [
    {
      id: 'quest-xp',
      titleUz: "50 XP to'plang",
      descriptionUz: "Bugungi darslar va mashqlardan kamida 50 XP yig'ing",
      type: 'xp',
      target: 50,
      progress: 0,
      rewardGems: 25,
      claimed: false,
    },
    {
      id: 'quest-perfect',
      titleUz: '1 ta darsni xatosiz tugating',
      descriptionUz: 'Birorta xato qilmasdan darsni yakunlang',
      type: 'perfect_lesson',
      target: 1,
      progress: 0,
      rewardGems: 35,
      claimed: false,
    },
    {
      id: 'quest-correct',
      titleUz: "10 ta savolga to'g'ri javob bering",
      descriptionUz: "Istalgan kursda 10 ta topshiriqni to'g'ri bajaring",
      type: 'correct_answers',
      target: 10,
      progress: 0,
      rewardGems: 30,
      claimed: false,
    },
  ];
}

export function computeStreakOnCompletion(params: {
  streak: number;
  lastActiveDate: string | null;
  today: string;
  streakFreezes: number;
  frozenDates: string[];
}): {
  newStreak: number;
  usedFreeze: boolean;
  newFreezes: number;
  newFrozenDates: string[];
  brokenPrevStreak: number | null;
  showStreakScreen: boolean;
} {
  const { streak, lastActiveDate, today, streakFreezes, frozenDates } = params;
  if (!lastActiveDate) {
    return {
      newStreak: 1,
      usedFreeze: false,
      newFreezes: streakFreezes,
      newFrozenDates: frozenDates,
      brokenPrevStreak: null,
      showStreakScreen: true,
    };
  }
  if (lastActiveDate === today) {
    return {
      newStreak: streak,
      usedFreeze: false,
      newFreezes: streakFreezes,
      newFrozenDates: frozenDates,
      brokenPrevStreak: null,
      showStreakScreen: false,
    };
  }
  const gap = diffDays(lastActiveDate, today);
  if (gap === 1) {
    return {
      newStreak: streak + 1,
      usedFreeze: false,
      newFreezes: streakFreezes,
      newFrozenDates: frozenDates,
      brokenPrevStreak: null,
      showStreakScreen: true,
    };
  }
  if (gap === 2 && streakFreezes > 0) {
    const missedDateObj = new Date(`${lastActiveDate}T00:00:00Z`);
    missedDateObj.setUTCDate(missedDateObj.getUTCDate() + 1);
    const missedDate = missedDateObj.toISOString().slice(0, 10);
    return {
      newStreak: streak + 1,
      usedFreeze: true,
      newFreezes: streakFreezes - 1,
      newFrozenDates: [...frozenDates, missedDate],
      brokenPrevStreak: null,
      showStreakScreen: true,
    };
  }
  return {
    newStreak: 1,
    usedFreeze: false,
    newFreezes: streakFreezes,
    newFrozenDates: frozenDates,
    brokenPrevStreak: streak > 1 ? streak : null,
    showStreakScreen: true,
  };
}

export function computeLeagueStandings(
  simulated: LeagueUser[] | null | undefined,
  currentUser: { id: string; name: string; avatarEmoji: string; avatarBg: string; weeklyXp: number }
): { list: LeagueUser[]; rank: number } {
  const safeSimulated = Array.isArray(simulated) ? simulated : [];
  const currentXp = Number.isFinite(Number(currentUser.weeklyXp)) ? Number(currentUser.weeklyXp) : 0;
  const merged: LeagueUser[] = [
    ...safeSimulated
      .filter((u) => u && u.id !== currentUser.id)
      .map((u) => ({
        ...u,
        weeklyXp: Number.isFinite(Number(u.weeklyXp)) ? Number(u.weeklyXp) : 0,
      })),
    {
      id: currentUser.id,
      name: currentUser.name || "O'zbekistonlik o'quvchi",
      avatarEmoji: currentUser.avatarEmoji || '🦉',
      avatarBg: currentUser.avatarBg || 'transparent',
      weeklyXp: currentXp,
      isCurrentUser: true,
    },
  ].sort((a, b) => b.weeklyXp - a.weeklyXp || a.name.localeCompare(b.name));
  const rank = merged.findIndex((u) => u.isCurrentUser) + 1;
  return { list: merged, rank };
}

export interface AppState {
  user: User;
  onboarding: OnboardingAnswers;
  activeCourseId: string;
  interfaceLang: InterfaceLang;
  darkMode: boolean;
  soundEnabled: boolean;
  accessibility: AccessibilitySettings;

  // Resource systems
  energy: number;
  nextEnergyTimestamp: number | null;
  heartsMode: boolean;
  hearts: number;
  nextHeartTimestamp: number | null;

  // Currency & XP
  gems: number;
  gemHistory: { id: string; amount: number; reasonUz: string; createdAt: number }[];
  xp: number;
  weeklyXp: number;
  dailyXp: number;
  xpBoostUntil: number | null;

  // Streak
  streak: number;
  lastActiveDate: string | null;
  streakFreezes: number;
  frozenDates: string[];
  activeDates: string[];
  lastBrokenStreak: { count: number; brokenAt: number } | null;
  pendingStreakCelebration: {
    streak: number;
    activeDates: string[];
    frozenDates: string[];
  } | null;

  // Course & skill progress
  courseProgress: Record<string, CourseProgress>;
  words: Word[];
  mistakes: Mistake[];
  quests: Quest[];
  questsDate: string;
  unlockedAchievements: string[];
  lessonsCompletedCount: number;
  perfectLessonsCount: number;
  mathCompletedUnits: string[];
  chessSolvedPuzzles: string[];
  musicCompletedUnits: string[];
  completedStories: string[];
  claimedChests: string[];

  // Shop / Outfits
  ownedOutfits: string[];
  equippedOutfit: QanotOutfit;

  // Leagues
  leagueIndex: number;
  leagueWeekKey: string;
  simulatedLeagueUsers: LeagueUser[];
  pendingLeagueResult: {
    oldLeague: string;
    newLeague: string;
    rank: number;
    rewardGems: number;
    promoted: boolean;
    demoted: boolean;
  } | null;

  // Notifications & AI Cache & Dev Time
  notifications: Notification[];
  aiLessonCache: Record<string, Lesson>;
  devDayOffset: number;

  // Actions
  setInterfaceLang: (lang: InterfaceLang) => void;
  toggleDarkMode: () => void;
  toggleSound: () => void;
  setHeartsMode: (enabled: boolean) => void;
  updateAccessibility: (patch: Partial<AccessibilitySettings>) => void;
  setActiveCourse: (courseId: string) => void;
  completeOnboarding: (answers: OnboardingAnswers, userPatch?: Partial<User>) => void;
  updateUserProfile: (patch: Partial<User>) => void;
  activateSuper: () => void;
  spendResourceOnMistake: () => number; // returns remaining energy or hearts
  rechargeByPractice: () => void;
  refillResourceWithGems: () => boolean;
  addGems: (amount: number, reasonUz: string) => void;
  spendGems: (amount: number, reasonUz: string) => boolean;
  buyOutfit: (outfitKey: QanotOutfit, price: number, nameUz: string) => boolean;
  equipOutfit: (outfitKey: QanotOutfit) => void;
  buyStreakFreeze: () => boolean;
  repairBrokenStreak: () => boolean;
  activateXpBoost: () => boolean;
  recordLessonCompletion: (payload: {
    courseId: string;
    sectionId?: string;
    nodeId?: string;
    nextNodeId?: string;
    baseXp: number;
    isPerfect: boolean;
    correctCount: number;
    taughtWords?: { term: string; uz: string }[];
    newMistakes?: Omit<Mistake, 'id' | 'createdAt'>[];
    resolvedMistakeIds?: string[];
    storyId?: string;
    mathUnitId?: string;
    chessPuzzleId?: string;
    musicUnitId?: string;
  }) => { earnedXp: number; showStreak: boolean };
  claimChest: (courseId: string, chestId: string, gems: number) => void;
  claimQuest: (questId: string) => void;
  dismissStreakCelebration: () => void;
  dismissLeagueResult: () => void;
  triggerLeagueWeekEnd: () => void;
  fastForwardDays: (days: number) => void;
  addDevResources: (xpAmount: number, gemsAmount: number) => void;
  markNotificationsRead: () => void;
  cacheAiLesson: (key: string, lesson: Lesson) => void;
  tickRegen: () => void;
  exportBackupData: () => Record<string, unknown>;
  importBackupData: (raw: unknown) => { ok: boolean; messageUz: string };
  resetAllProgress: () => void;
}

const DEFAULT_ENGLISH_PROGRESS: CourseProgress = {
  xp: 0,
  completedStages: {},
  unlockedNodes: ['sec-01-n1'],
  claimedChests: [],
  completedStories: [],
  crowns: 0,
};

function makeInitialState() {
  const today = getDayOffsetDateKey(0);
  const weekKey = getIsoWeekKey(getEffectiveNow(0));
  return {
    user: {
      id: 'user-local-' + Math.random().toString(36).slice(2, 8),
      nickname: "O'zbekistonlik o'quvchi",
      email: '',
      isGuest: true,
      avatarEmoji: '🦉',
      avatarBg: 'transparent',
      isSuper: false,
      createdAt: Date.now(),
    },
    onboarding: {
      completed: false,
      selectedCourseId: 'en',
      source: '',
      proficiencyLevel: 0,
      reasons: [],
      dailyGoalMinutes: 10 as const,
      reminderTime: '19:00',
    },
    activeCourseId: 'en',
    interfaceLang: 'uz' as InterfaceLang,
    darkMode: true,
    soundEnabled: true,
    accessibility: {
      dyslexiaFont: false,
      highContrast: false,
      fontSize: 'normal' as const,
      reducedMotion: false,
    },
    energy: ENERGY_MAX,
    nextEnergyTimestamp: null,
    heartsMode: false,
    hearts: HEARTS_MAX,
    nextHeartTimestamp: null,
    gems: 150,
    gemHistory: [
      {
        id: 'gem-init',
        amount: 150,
        reasonUz: "Xush kelibsiz bonusi",
        createdAt: Date.now(),
      },
    ],
    xp: 0,
    weeklyXp: 0,
    dailyXp: 0,
    xpBoostUntil: null,
    streak: 0,
    lastActiveDate: null,
    streakFreezes: 1,
    frozenDates: [],
    activeDates: [],
    lastBrokenStreak: null,
    pendingStreakCelebration: null,
    courseProgress: {
      en: { ...DEFAULT_ENGLISH_PROGRESS },
    },
    words: [],
    mistakes: [],
    quests: createDefaultQuests(),
    questsDate: today,
    unlockedAchievements: [],
    lessonsCompletedCount: 0,
    perfectLessonsCount: 0,
    mathCompletedUnits: [],
    chessSolvedPuzzles: [],
    musicCompletedUnits: [],
    completedStories: [],
    claimedChests: [],
    ownedOutfits: ['none'],
    equippedOutfit: 'none' as QanotOutfit,
    leagueIndex: 0,
    leagueWeekKey: weekKey,
    simulatedLeagueUsers: generateSimulatedLeagueUsers(0),
    pendingLeagueResult: null,
    notifications: [
      {
        id: 'notif-welcome',
        titleUz: 'LingoUz ga xush kelibsiz!',
        bodyUz: 'Bugun birinchi darsingizni yakunlang va kunlik streak boshlang.',
        createdAt: Date.now(),
        read: false,
        type: 'system' as const,
      },
    ],
    aiLessonCache: {},
    devDayOffset: 0,
  };
}

const VALID_OUTFITS: QanotOutfit[] = [
  'none',
  'sunglasses',
  'scarf',
  'crown',
  'wizard',
  'headphones',
  'cape',
];

function asStringArray(val: unknown): string[] {
  return Array.isArray(val) ? val.filter((x): x is string => typeof x === 'string') : [];
}

function asNumber(val: unknown, fallback: number): number {
  return typeof val === 'number' && Number.isFinite(val) ? Math.max(0, val) : fallback;
}

function normalizeCourseProgressMap(
  rawMap: unknown,
  topStories: string[],
  topChests: string[]
): Record<string, CourseProgress> {
  const result: Record<string, CourseProgress> = {
    en: { ...DEFAULT_ENGLISH_PROGRESS, unlockedNodes: [...DEFAULT_ENGLISH_PROGRESS.unlockedNodes], claimedChests: [], completedStories: [] },
  };
  if (rawMap && typeof rawMap === 'object' && !Array.isArray(rawMap)) {
    for (const [courseId, entry] of Object.entries(rawMap as Record<string, unknown>)) {
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
      const e = entry as Record<string, unknown>;
      const rawStages =
        e.completedStages && typeof e.completedStages === 'object' && !Array.isArray(e.completedStages)
          ? (e.completedStages as Record<string, number>)
          : {};
      result[courseId] = {
        xp: asNumber(e.xp, 0),
        completedStages: rawStages,
        unlockedNodes: asStringArray(e.unlockedNodes),
        claimedChests: asStringArray(e.claimedChests),
        completedStories: asStringArray(e.completedStories),
        crowns: asNumber(e.crowns, 0),
      };
    }
  }
  if (!result.en) {
    result.en = { ...DEFAULT_ENGLISH_PROGRESS, unlockedNodes: [...DEFAULT_ENGLISH_PROGRESS.unlockedNodes], claimedChests: [], completedStories: [] };
  }
  if (result.en.unlockedNodes.length === 0) {
    result.en.unlockedNodes = ['sec-01-n1'];
  }
  if (topStories.length > 0) {
    result.en.completedStories = Array.from(new Set([...result.en.completedStories, ...topStories]));
  }
  if (topChests.length > 0) {
    result.en.claimedChests = Array.from(new Set([...result.en.claimedChests, ...topChests]));
  }
  return result;
}

function collectStoriesAndChests(
  cp: Record<string, CourseProgress>,
  explicitStories: unknown,
  explicitChests: unknown
): { completedStories: string[]; claimedChests: string[] } {
  const fromCpStories = Object.values(cp).flatMap((p) => asStringArray(p.completedStories));
  const fromCpChests = Object.values(cp).flatMap((p) => asStringArray(p.claimedChests));
  return {
    completedStories: Array.from(new Set([...asStringArray(explicitStories), ...fromCpStories])),
    claimedChests: Array.from(new Set([...asStringArray(explicitChests), ...fromCpChests])),
  };
}

function normalizePersistedOrBackupData(
  rawObj: Record<string, unknown>,
  fallbackBase: ReturnType<typeof makeInitialState>
) {
  const rawUser =
    rawObj.user && typeof rawObj.user === 'object' && !Array.isArray(rawObj.user)
      ? (rawObj.user as Partial<User>)
      : {};
  const user: User = {
    ...fallbackBase.user,
    ...rawUser,
    nickname:
      typeof rawUser.nickname === 'string' && rawUser.nickname.trim()
        ? rawUser.nickname
        : fallbackBase.user.nickname,
    avatarEmoji:
      typeof rawUser.avatarEmoji === 'string' && rawUser.avatarEmoji
        ? rawUser.avatarEmoji
        : fallbackBase.user.avatarEmoji,
    avatarBg:
      typeof rawUser.avatarBg === 'string' && rawUser.avatarBg
        ? rawUser.avatarBg
        : fallbackBase.user.avatarBg,
  };

  const explicitStories = asStringArray(rawObj.completedStories);
  const explicitChests = asStringArray(rawObj.claimedChests);
  const courseProgress = normalizeCourseProgressMap(
    rawObj.courseProgress,
    explicitStories,
    explicitChests
  );
  const aggregated = collectStoriesAndChests(
    courseProgress,
    rawObj.completedStories,
    rawObj.claimedChests
  );

  const rawOwned = asStringArray(rawObj.ownedOutfits);
  const ownedOutfits = Array.from(new Set(['none', ...rawOwned]));
  const rawEquipped = rawObj.equippedOutfit;
  const equippedOutfit: QanotOutfit =
    typeof rawEquipped === 'string' && VALID_OUTFITS.includes(rawEquipped as QanotOutfit)
      ? (rawEquipped as QanotOutfit)
      : 'none';

  const rawLeagueIdx = asNumber(rawObj.leagueIndex, fallbackBase.leagueIndex);
  const leagueIndex = Math.min(LEAGUES.length - 1, rawLeagueIdx);

  const rawSimUsers = Array.isArray(rawObj.simulatedLeagueUsers)
    ? (rawObj.simulatedLeagueUsers as LeagueUser[])
        .filter((u) => u && typeof u === 'object' && typeof u.id === 'string')
        .map((u) => ({
          id: u.id,
          name: typeof u.name === 'string' ? u.name : "O'quvchi",
          avatarEmoji: typeof u.avatarEmoji === 'string' ? u.avatarEmoji : '🦉',
          avatarBg: typeof u.avatarBg === 'string' ? u.avatarBg : '#BBF7D0',
          weeklyXp: asNumber(u.weeklyXp, 0),
        }))
        .sort((a, b) => b.weeklyXp - a.weeklyXp || a.name.localeCompare(b.name))
    : [];

  const simulatedLeagueUsers =
    rawSimUsers.length > 0 ? rawSimUsers : generateSimulatedLeagueUsers(leagueIndex);

  const quests =
    rawObj.quests === null
      ? []
      : Array.isArray(rawObj.quests)
      ? (rawObj.quests as Quest[])
      : fallbackBase.quests;

  const aiLessonCache =
    rawObj.aiLessonCache &&
    typeof rawObj.aiLessonCache === 'object' &&
    !Array.isArray(rawObj.aiLessonCache)
      ? (rawObj.aiLessonCache as Record<string, Lesson>)
      : {};

  return {
    ...fallbackBase,
    ...rawObj,
    activeCourseId:
      typeof rawObj.activeCourseId === 'string' && rawObj.activeCourseId
        ? rawObj.activeCourseId
        : fallbackBase.activeCourseId,
    interfaceLang:
      rawObj.interfaceLang === 'uz' ||
      rawObj.interfaceLang === 'en' ||
      rawObj.interfaceLang === 'ru' ||
      rawObj.interfaceLang === 'tr'
        ? rawObj.interfaceLang
        : fallbackBase.interfaceLang,
    darkMode: typeof rawObj.darkMode === 'boolean' ? rawObj.darkMode : fallbackBase.darkMode,
    soundEnabled:
      typeof rawObj.soundEnabled === 'boolean' ? rawObj.soundEnabled : fallbackBase.soundEnabled,
    heartsMode:
      typeof rawObj.heartsMode === 'boolean' ? rawObj.heartsMode : fallbackBase.heartsMode,
    lastActiveDate: typeof rawObj.lastActiveDate === 'string' ? rawObj.lastActiveDate : null,
    xpBoostUntil:
      typeof rawObj.xpBoostUntil === 'number' && Number.isFinite(rawObj.xpBoostUntil)
        ? rawObj.xpBoostUntil
        : null,
    nextEnergyTimestamp:
      typeof rawObj.nextEnergyTimestamp === 'number' && Number.isFinite(rawObj.nextEnergyTimestamp)
        ? rawObj.nextEnergyTimestamp
        : null,
    nextHeartTimestamp:
      typeof rawObj.nextHeartTimestamp === 'number' && Number.isFinite(rawObj.nextHeartTimestamp)
        ? rawObj.nextHeartTimestamp
        : null,
    lastBrokenStreak:
      rawObj.lastBrokenStreak &&
      typeof rawObj.lastBrokenStreak === 'object' &&
      !Array.isArray(rawObj.lastBrokenStreak)
        ? (rawObj.lastBrokenStreak as { count: number; brokenAt: number })
        : null,
    questsDate:
      typeof rawObj.questsDate === 'string' && rawObj.questsDate
        ? rawObj.questsDate
        : fallbackBase.questsDate,
    leagueWeekKey:
      typeof rawObj.leagueWeekKey === 'string' && rawObj.leagueWeekKey
        ? rawObj.leagueWeekKey
        : fallbackBase.leagueWeekKey,
    devDayOffset:
      typeof rawObj.devDayOffset === 'number' && Number.isFinite(rawObj.devDayOffset)
        ? rawObj.devDayOffset
        : fallbackBase.devDayOffset,
    user,
    onboarding:
      rawObj.onboarding && typeof rawObj.onboarding === 'object' && !Array.isArray(rawObj.onboarding)
        ? { ...fallbackBase.onboarding, ...(rawObj.onboarding as Partial<OnboardingAnswers>) }
        : fallbackBase.onboarding,
    accessibility:
      rawObj.accessibility &&
      typeof rawObj.accessibility === 'object' &&
      !Array.isArray(rawObj.accessibility)
        ? { ...fallbackBase.accessibility, ...(rawObj.accessibility as Partial<AccessibilitySettings>) }
        : fallbackBase.accessibility,
    xp: asNumber(rawObj.xp, fallbackBase.xp),
    weeklyXp: asNumber(rawObj.weeklyXp, fallbackBase.weeklyXp),
    dailyXp: asNumber(rawObj.dailyXp, fallbackBase.dailyXp),
    gems: asNumber(rawObj.gems, fallbackBase.gems),
    streak: asNumber(rawObj.streak, fallbackBase.streak),
    streakFreezes: asNumber(rawObj.streakFreezes, fallbackBase.streakFreezes),
    energy: Math.min(ENERGY_MAX, asNumber(rawObj.energy, fallbackBase.energy)),
    hearts: Math.min(HEARTS_MAX, asNumber(rawObj.hearts, fallbackBase.hearts)),
    lessonsCompletedCount: asNumber(rawObj.lessonsCompletedCount, fallbackBase.lessonsCompletedCount),
    perfectLessonsCount: asNumber(rawObj.perfectLessonsCount, fallbackBase.perfectLessonsCount),
    words: Array.isArray(rawObj.words) ? (rawObj.words as Word[]) : [],
    mistakes: Array.isArray(rawObj.mistakes) ? (rawObj.mistakes as Mistake[]) : [],
    quests,
    courseProgress,
    mathCompletedUnits: asStringArray(rawObj.mathCompletedUnits),
    chessSolvedPuzzles: asStringArray(rawObj.chessSolvedPuzzles),
    musicCompletedUnits: asStringArray(rawObj.musicCompletedUnits),
    completedStories: aggregated.completedStories,
    claimedChests: aggregated.claimedChests,
    ownedOutfits,
    equippedOutfit,
    aiLessonCache,
    gemHistory: Array.isArray(rawObj.gemHistory) ? rawObj.gemHistory : fallbackBase.gemHistory,
    notifications: Array.isArray(rawObj.notifications)
      ? (rawObj.notifications as Notification[])
      : fallbackBase.notifications,
    frozenDates: asStringArray(rawObj.frozenDates),
    activeDates: asStringArray(rawObj.activeDates),
    unlockedAchievements: asStringArray(rawObj.unlockedAchievements),
    leagueIndex,
    simulatedLeagueUsers,
    pendingStreakCelebration: null,
    pendingLeagueResult: null,
  };
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...makeInitialState(),

      setInterfaceLang: (interfaceLang) => set({ interfaceLang }),

      toggleDarkMode: () => set((s) => ({ darkMode: !s.darkMode })),

      toggleSound: () =>
        set((s) => {
          const next = !s.soundEnabled;
          setSoundEnabled(next);
          return { soundEnabled: next };
        }),

      setHeartsMode: (heartsMode) => set({ heartsMode }),

      updateAccessibility: (patch) =>
        set((s) => ({ accessibility: { ...s.accessibility, ...patch } })),

      setActiveCourse: (courseId) =>
        set((s) => ({
          activeCourseId: courseId,
          courseProgress: s.courseProgress[courseId]
            ? s.courseProgress
            : {
                ...s.courseProgress,
                [courseId]: {
                  xp: 0,
                  completedStages: {},
                  unlockedNodes: [],
                  claimedChests: [],
                  completedStories: [],
                  crowns: 0,
                },
              },
        })),

      completeOnboarding: (answers, userPatch) =>
        set((s) => {
          const unlocked = ['sec-01-n1'];
          if (answers.proficiencyLevel >= 2) {
            unlocked.push('sec-02-n1', 'sec-03-n1');
          }
          if (answers.proficiencyLevel >= 4) {
            unlocked.push('sec-04-n1', 'sec-05-n1');
          }
          return {
            onboarding: { ...answers, completed: true },
            activeCourseId: answers.selectedCourseId || s.activeCourseId,
            user: userPatch ? { ...s.user, ...userPatch } : s.user,
            courseProgress: {
              ...s.courseProgress,
              en: {
                ...(s.courseProgress.en || DEFAULT_ENGLISH_PROGRESS),
                unlockedNodes: Array.from(
                  new Set([
                    ...(s.courseProgress.en?.unlockedNodes || ['sec-01-n1']),
                    ...unlocked,
                  ])
                ),
              },
            },
          };
        }),

      updateUserProfile: (patch) =>
        set((s) => ({ user: { ...s.user, ...patch } })),

      activateSuper: () =>
        set((s) => ({
          user: { ...s.user, isSuper: true },
          energy: ENERGY_MAX,
          hearts: HEARTS_MAX,
          nextEnergyTimestamp: null,
          nextHeartTimestamp: null,
        })),

      spendResourceOnMistake: () => {
        const s = get();
        if (s.user.isSuper) {
          return s.heartsMode ? HEARTS_MAX : ENERGY_MAX;
        }
        const now = getEffectiveNow(s.devDayOffset);
        if (s.heartsMode) {
          const next = Math.max(0, s.hearts - 1);
          set({
            hearts: next,
            nextHeartTimestamp:
              next < HEARTS_MAX ? s.nextHeartTimestamp ?? now + HEART_REGEN_MS : null,
          });
          return next;
        } else {
          const next = Math.max(0, s.energy - 1);
          set({
            energy: next,
            nextEnergyTimestamp:
              next < ENERGY_MAX ? s.nextEnergyTimestamp ?? now + ENERGY_REGEN_MS : null,
          });
          return next;
        }
      },

      rechargeByPractice: () =>
        set((s) => {
          if (s.heartsMode) {
            const next = Math.min(HEARTS_MAX, s.hearts + 1);
            return {
              hearts: next,
              nextHeartTimestamp: next >= HEARTS_MAX ? null : s.nextHeartTimestamp,
            };
          }
          const next = Math.min(ENERGY_MAX, s.energy + 5);
          return {
            energy: next,
            nextEnergyTimestamp: next >= ENERGY_MAX ? null : s.nextEnergyTimestamp,
          };
        }),

      refillResourceWithGems: () => {
        const s = get();
        if (s.gems < 50) return false;
        set({
          gems: s.gems - 50,
          energy: ENERGY_MAX,
          hearts: HEARTS_MAX,
          nextEnergyTimestamp: null,
          nextHeartTimestamp: null,
          gemHistory: [
            {
              id: 'gem-' + Date.now(),
              amount: -50,
              reasonUz: s.heartsMode ? "Jonlarni to'ldirish" : "Energiyani to'ldirish",
              createdAt: Date.now(),
            },
            ...s.gemHistory.slice(0, 30),
          ],
        });
        return true;
      },

      addGems: (amount, reasonUz) =>
        set((s) => ({
          gems: s.gems + amount,
          gemHistory: [
            {
              id: 'gem-' + Date.now() + Math.random().toString(36).slice(2, 5),
              amount,
              reasonUz,
              createdAt: Date.now(),
            },
            ...s.gemHistory.slice(0, 30),
          ],
        })),

      spendGems: (amount, reasonUz) => {
        const s = get();
        if (s.gems < amount) return false;
        set({
          gems: s.gems - amount,
          gemHistory: [
            {
              id: 'gem-' + Date.now(),
              amount: -amount,
              reasonUz,
              createdAt: Date.now(),
            },
            ...s.gemHistory.slice(0, 30),
          ],
        });
        return true;
      },

      buyOutfit: (outfitKey, price, nameUz) => {
        const s = get();
        if (s.ownedOutfits.includes(outfitKey)) {
          set({ equippedOutfit: outfitKey });
          return true;
        }
        if (s.gems < price) return false;
        set({
          gems: s.gems - price,
          ownedOutfits: [...s.ownedOutfits, outfitKey],
          equippedOutfit: outfitKey,
          gemHistory: [
            {
              id: 'gem-' + Date.now(),
              amount: -price,
              reasonUz: `Kiyim: ${nameUz}`,
              createdAt: Date.now(),
            },
            ...s.gemHistory.slice(0, 30),
          ],
        });
        return true;
      },

      equipOutfit: (outfitKey) => set({ equippedOutfit: outfitKey }),

      buyStreakFreeze: () => {
        const s = get();
        if (s.streakFreezes >= 2 || s.gems < 45) return false;
        set({
          gems: s.gems - 45,
          streakFreezes: s.streakFreezes + 1,
          gemHistory: [
            {
              id: 'gem-' + Date.now(),
              amount: -45,
              reasonUz: 'Streak muzlatgich xarid qilindi',
              createdAt: Date.now(),
            },
            ...s.gemHistory.slice(0, 30),
          ],
        });
        return true;
      },

      repairBrokenStreak: () => {
        const s = get();
        const now = getEffectiveNow(s.devDayOffset);
        if (!s.lastBrokenStreak) return false;
        if (now - s.lastBrokenStreak.brokenAt > 24 * 60 * 60 * 1000) return false;
        if (s.gems < 60) return false;
        set({
          gems: s.gems - 60,
          streak: s.lastBrokenStreak.count,
          lastBrokenStreak: null,
          lastActiveDate: getDayOffsetDateKey(s.devDayOffset),
          gemHistory: [
            {
              id: 'gem-' + Date.now(),
              amount: -60,
              reasonUz: 'Streak tiklash',
              createdAt: Date.now(),
            },
            ...s.gemHistory.slice(0, 30),
          ],
        });
        return true;
      },

      activateXpBoost: () => {
        const s = get();
        if (s.gems < 40) return false;
        const now = getEffectiveNow(s.devDayOffset);
        set({
          gems: s.gems - 40,
          xpBoostUntil: now + 15 * 60 * 1000,
          gemHistory: [
            {
              id: 'gem-' + Date.now(),
              amount: -40,
              reasonUz: '2x XP kuchaytirgich (15 daq)',
              createdAt: Date.now(),
            },
            ...s.gemHistory.slice(0, 30),
          ],
        });
        return true;
      },

      recordLessonCompletion: (payload) => {
        const s = get();
        const now = getEffectiveNow(s.devDayOffset);
        const today = getDayOffsetDateKey(s.devDayOffset);
        const boostActive = s.xpBoostUntil !== null && s.xpBoostUntil > now;
        const earnedXp = (payload.baseXp + (payload.isPerfect ? 5 : 0)) * (boostActive ? 2 : 1);

        // Streak calculation
        const streakRes = computeStreakOnCompletion({
          streak: s.streak,
          lastActiveDate: s.lastActiveDate,
          today,
          streakFreezes: s.streakFreezes,
          frozenDates: s.frozenDates,
        });

        const nextActiveDates = s.activeDates.includes(today)
          ? s.activeDates
          : [...s.activeDates, today];

        // Course progress update
        const cp = s.courseProgress[payload.courseId] || {
          xp: 0,
          completedStages: {},
          unlockedNodes: [],
          claimedChests: [],
          completedStories: [],
          crowns: 0,
        };
        const nextStages = { ...cp.completedStages };
        const nextUnlocked = [...cp.unlockedNodes];
        let crownsDelta = 0;

        if (payload.nodeId) {
          const prev = nextStages[payload.nodeId] ?? 0;
          nextStages[payload.nodeId] = prev + 1;
          crownsDelta = 1;
          if (payload.nextNodeId && !nextUnlocked.includes(payload.nextNodeId)) {
            nextUnlocked.push(payload.nextNodeId);
          }
        }

        const nextStories =
          payload.storyId && !cp.completedStories.includes(payload.storyId)
            ? [...cp.completedStories, payload.storyId]
            : cp.completedStories;
        const nextTopStories =
          payload.storyId && !(s.completedStories ?? []).includes(payload.storyId)
            ? [...(s.completedStories ?? []), payload.storyId]
            : s.completedStories ?? [];

        // Words bank merge
        const nextWords = [...(s.words ?? [])];
        (payload.taughtWords || []).forEach((tw) => {
          const existingIdx = nextWords.findIndex(
            (w) => w.term.toLowerCase() === tw.term.toLowerCase() && w.courseId === payload.courseId
          );
          if (existingIdx >= 0) {
            nextWords[existingIdx] = {
              ...nextWords[existingIdx],
              strength: 100,
              lastReviewedAt: now,
            };
          } else {
            nextWords.push({
              id: `w-${payload.courseId}-${tw.term}`,
              term: tw.term,
              translationUz: tw.uz,
              strength: 100,
              lastReviewedAt: now,
              courseId: payload.courseId,
            });
          }
        });

        // Mistakes update
        let nextMistakes = (s.mistakes ?? []).filter(
          (m) => !(payload.resolvedMistakeIds || []).includes(m.exerciseId)
        );
        (payload.newMistakes || []).forEach((nm) => {
          if (!nextMistakes.some((m) => m.exerciseId === nm.exerciseId)) {
            nextMistakes.push({
              ...nm,
              id: `m-${nm.exerciseId}-${now}`,
              createdAt: now,
            });
          }
        });

        // Quests update
        const questsBase =
          s.questsDate === today && Array.isArray(s.quests) && s.quests.length > 0
            ? s.quests
            : createDefaultQuests();
        const nextQuests = questsBase.map((q) => {
          if (q.type === 'xp') return { ...q, progress: q.progress + earnedXp };
          if (q.type === 'perfect_lesson' && payload.isPerfect) {
            return { ...q, progress: q.progress + 1 };
          }
          if (q.type === 'correct_answers') {
            return { ...q, progress: q.progress + payload.correctCount };
          }
          return q;
        });

        // Math / Chess / Music unit tracking
        const prevMath = s.mathCompletedUnits ?? [];
        const prevChess = s.chessSolvedPuzzles ?? [];
        const prevMusic = s.musicCompletedUnits ?? [];
        const nextMath =
          payload.mathUnitId && !prevMath.includes(payload.mathUnitId)
            ? [...prevMath, payload.mathUnitId]
            : prevMath;
        const nextChess =
          payload.chessPuzzleId && !prevChess.includes(payload.chessPuzzleId)
            ? [...prevChess, payload.chessPuzzleId]
            : prevChess;
        const nextMusic =
          payload.musicUnitId && !prevMusic.includes(payload.musicUnitId)
            ? [...prevMusic, payload.musicUnitId]
            : prevMusic;

        // Check milestone bonus gems
        const milestoneHit = STREAK_MILESTONES.includes(streakRes.newStreak) && streakRes.showStreakScreen;
        const bonusGems = 5 + (milestoneHit ? 25 : 0);

        // Achievements
        const nextTotalXp = s.xp + earnedXp;
        const nextLessonsCount = s.lessonsCompletedCount + 1;
        const nextPerfectCount = s.perfectLessonsCount + (payload.isPerfect ? 1 : 0);
        const unlockedAch = new Set(s.unlockedAchievements ?? []);
        if (nextLessonsCount >= 1) unlockedAch.add('ach-first');
        if (streakRes.newStreak >= 3) unlockedAch.add('ach-streak-3');
        if (streakRes.newStreak >= 7) unlockedAch.add('ach-streak-7');
        if (nextTotalXp >= 200) unlockedAch.add('ach-xp-200');
        if (nextWords.length >= 25) unlockedAch.add('ach-words-25');
        if (nextPerfectCount >= 3) unlockedAch.add('ach-perfect-3');
        if (nextChess.length >= 5) unlockedAch.add('ach-chess-5');
        if (nextMath.length >= 3) unlockedAch.add('ach-math-3');
        if (nextMusic.length >= 3) unlockedAch.add('ach-music-3');

        set({
          xp: nextTotalXp,
          weeklyXp: s.weeklyXp + earnedXp,
          dailyXp: s.dailyXp + earnedXp,
          gems: s.gems + bonusGems,
          gemHistory: [
            {
              id: 'gem-' + now,
              amount: bonusGems,
              reasonUz: milestoneHit
                ? `${streakRes.newStreak} kunlik streak bonusi!`
                : 'Dars yakunlandi',
              createdAt: now,
            },
            ...(s.gemHistory ?? []).slice(0, 30),
          ],
          streak: streakRes.newStreak,
          lastActiveDate: today,
          streakFreezes: streakRes.newFreezes,
          frozenDates: streakRes.newFrozenDates,
          activeDates: nextActiveDates,
          lastBrokenStreak: streakRes.brokenPrevStreak
            ? { count: streakRes.brokenPrevStreak, brokenAt: now }
            : s.lastBrokenStreak,
          pendingStreakCelebration: streakRes.showStreakScreen
            ? {
                streak: streakRes.newStreak,
                activeDates: nextActiveDates,
                frozenDates: streakRes.newFrozenDates,
              }
            : null,
          courseProgress: {
            ...s.courseProgress,
            [payload.courseId]: {
              ...cp,
              xp: cp.xp + earnedXp,
              completedStages: nextStages,
              unlockedNodes: nextUnlocked,
              completedStories: nextStories,
              crowns: cp.crowns + crownsDelta,
            },
          },
          words: nextWords,
          mistakes: nextMistakes,
          quests: nextQuests,
          questsDate: today,
          unlockedAchievements: Array.from(unlockedAch),
          lessonsCompletedCount: nextLessonsCount,
          perfectLessonsCount: nextPerfectCount,
          mathCompletedUnits: nextMath,
          chessSolvedPuzzles: nextChess,
          musicCompletedUnits: nextMusic,
          completedStories: nextTopStories,
        });

        return { earnedXp, showStreak: streakRes.showStreakScreen };
      },

      claimChest: (courseId, chestId, gems) =>
        set((s) => {
          const cp = s.courseProgress[courseId] || DEFAULT_ENGLISH_PROGRESS;
          if (cp.claimedChests.includes(chestId)) return s;
          const nextTopChests = (s.claimedChests ?? []).includes(chestId)
            ? s.claimedChests ?? []
            : [...(s.claimedChests ?? []), chestId];
          return {
            gems: s.gems + gems,
            gemHistory: [
              {
                id: 'gem-' + Date.now(),
                amount: gems,
                reasonUz: "Xazina sandig'i ochildi",
                createdAt: Date.now(),
              },
              ...(s.gemHistory ?? []).slice(0, 30),
            ],
            claimedChests: nextTopChests,
            courseProgress: {
              ...s.courseProgress,
              [courseId]: {
                ...cp,
                claimedChests: [...cp.claimedChests, chestId],
              },
            },
          };
        }),

      claimQuest: (questId) =>
        set((s) => {
          const q = s.quests.find((item) => item.id === questId);
          if (!q || q.claimed || q.progress < q.target) return s;
          return {
            gems: s.gems + q.rewardGems,
            gemHistory: [
              {
                id: 'gem-' + Date.now(),
                amount: q.rewardGems,
                reasonUz: `Kunlik vazifa: ${q.titleUz}`,
                createdAt: Date.now(),
              },
              ...s.gemHistory.slice(0, 30),
            ],
            quests: s.quests.map((item) =>
              item.id === questId ? { ...item, claimed: true } : item
            ),
          };
        }),

      dismissStreakCelebration: () => set({ pendingStreakCelebration: null }),

      dismissLeagueResult: () => set({ pendingLeagueResult: null }),

      triggerLeagueWeekEnd: () =>
        set((s) => {
          const { rank } = computeLeagueStandings(s.simulatedLeagueUsers, {
            id: s.user.id,
            name: s.user.nickname,
            avatarEmoji: s.user.avatarEmoji,
            avatarBg: s.user.avatarBg,
            weeklyXp: s.weeklyXp,
          });
          const oldLeague = LEAGUES[s.leagueIndex] || LEAGUES[0];
          const promoted = rank <= 10 && s.leagueIndex < LEAGUES.length - 1;
          const demoted = rank >= 27 && s.leagueIndex > 0;
          const nextIdx = promoted
            ? s.leagueIndex + 1
            : demoted
            ? s.leagueIndex - 1
            : s.leagueIndex;
          const newLeague = LEAGUES[nextIdx];
          const rewardGems = rank === 1 ? 100 : rank <= 3 ? 60 : promoted ? 30 : 10;
          const nextWeekKey = getIsoWeekKey(getEffectiveNow(s.devDayOffset + 7));

          return {
            leagueIndex: nextIdx,
            leagueWeekKey: nextWeekKey,
            weeklyXp: 0,
            gems: s.gems + rewardGems,
            simulatedLeagueUsers: generateSimulatedLeagueUsers(nextIdx),
            pendingLeagueResult: {
              oldLeague: oldLeague.nameUz,
              newLeague: newLeague.nameUz,
              rank,
              rewardGems,
              promoted,
              demoted,
            },
            notifications: [
              {
                id: 'notif-league-' + Date.now(),
                titleUz: 'Haftalik musobaqa yakunlandi!',
                bodyUz: `${oldLeague.nameUz}da #${rank}-o'rin (+${rewardGems} olmos).`,
                createdAt: Date.now(),
                read: false,
                type: 'league',
              },
              ...s.notifications.slice(0, 15),
            ],
          };
        }),

      fastForwardDays: (days) =>
        set((s) => {
          const nextOffset = s.devDayOffset + days;
          const today = getDayOffsetDateKey(nextOffset);
          const nextWeekKey = getIsoWeekKey(getEffectiveNow(nextOffset));
          const updatedQuests = s.questsDate === today ? s.quests : createDefaultQuests();
          return {
            devDayOffset: nextOffset,
            dailyXp: s.questsDate === today ? s.dailyXp : 0,
            questsDate: today,
            quests: updatedQuests,
            leagueWeekKey: nextWeekKey,
          };
        }),

      addDevResources: (xpAmount, gemsAmount) =>
        set((s) => ({
          xp: s.xp + xpAmount,
          weeklyXp: s.weeklyXp + xpAmount,
          dailyXp: s.dailyXp + xpAmount,
          gems: s.gems + gemsAmount,
        })),

      markNotificationsRead: () =>
        set((s) => ({
          notifications: s.notifications.map((n) => ({ ...n, read: true })),
        })),

      cacheAiLesson: (key, lesson) =>
        set((s) => ({
          aiLessonCache: { ...s.aiLessonCache, [key]: lesson },
        })),

      tickRegen: () =>
        set((s) => {
          const now = getEffectiveNow(s.devDayOffset);
          const eRes = reconcileRegenCounter(
            s.energy,
            ENERGY_MAX,
            s.nextEnergyTimestamp,
            ENERGY_REGEN_MS,
            now
          );
          const hRes = reconcileRegenCounter(
            s.hearts,
            HEARTS_MAX,
            s.nextHeartTimestamp,
            HEART_REGEN_MS,
            now
          );
          const boostExpired = s.xpBoostUntil !== null && now > s.xpBoostUntil;
          const today = getDayOffsetDateKey(s.devDayOffset);
          const questsExpired = s.questsDate !== today;

          if (
            eRes.value === s.energy &&
            eRes.nextTimestamp === s.nextEnergyTimestamp &&
            hRes.value === s.hearts &&
            hRes.nextTimestamp === s.nextHeartTimestamp &&
            !boostExpired &&
            !questsExpired
          ) {
            return s;
          }

          return {
            energy: eRes.value,
            nextEnergyTimestamp: eRes.nextTimestamp,
            hearts: hRes.value,
            nextHeartTimestamp: hRes.nextTimestamp,
            xpBoostUntil: boostExpired ? null : s.xpBoostUntil,
            questsDate: today,
            quests: questsExpired ? createDefaultQuests() : s.quests,
            dailyXp: questsExpired ? 0 : s.dailyXp,
          };
        }),

      exportBackupData: () => {
        const s = get();
        const aggregated = collectStoriesAndChests(
          s.courseProgress ?? {},
          s.completedStories,
          s.claimedChests
        );
        return {
          version: 2,
          exportedAt: new Date().toISOString(),
          user: s.user,
          onboarding: s.onboarding,
          activeCourseId: s.activeCourseId,
          interfaceLang: s.interfaceLang,
          darkMode: s.darkMode,
          soundEnabled: s.soundEnabled,
          accessibility: s.accessibility,
          energy: s.energy,
          heartsMode: s.heartsMode,
          hearts: s.hearts,
          xp: s.xp,
          weeklyXp: s.weeklyXp,
          dailyXp: s.dailyXp,
          gems: s.gems,
          gemHistory: s.gemHistory ?? [],
          streak: s.streak,
          lastActiveDate: s.lastActiveDate,
          streakFreezes: s.streakFreezes,
          frozenDates: s.frozenDates ?? [],
          activeDates: s.activeDates ?? [],
          words: s.words ?? [],
          mistakes: s.mistakes ?? [],
          quests: s.quests ?? [],
          questsDate: s.questsDate,
          courseProgress: s.courseProgress ?? {},
          unlockedAchievements: s.unlockedAchievements ?? [],
          lessonsCompletedCount: s.lessonsCompletedCount,
          perfectLessonsCount: s.perfectLessonsCount,
          mathCompletedUnits: s.mathCompletedUnits ?? [],
          chessSolvedPuzzles: s.chessSolvedPuzzles ?? [],
          musicCompletedUnits: s.musicCompletedUnits ?? [],
          completedStories: aggregated.completedStories,
          claimedChests: aggregated.claimedChests,
          ownedOutfits: s.ownedOutfits ?? ['none'],
          equippedOutfit: s.equippedOutfit || 'none',
          aiLessonCache: s.aiLessonCache ?? {},
          leagueIndex: s.leagueIndex,
          leagueWeekKey: s.leagueWeekKey,
          simulatedLeagueUsers: [...(s.simulatedLeagueUsers ?? [])].sort(
            (a, b) => (Number(b.weeklyXp) || 0) - (Number(a.weeklyXp) || 0)
          ),
          notifications: s.notifications ?? [],
        };
      },

      importBackupData: (raw) => {
        try {
          let parsed: unknown = raw;
          if (typeof raw === 'string') {
            parsed = JSON.parse(raw);
          }
          if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
            return {
              ok: false,
              messageUz: "Zaxira fayli noto‘g‘ri formatda (JSON obyekt kutilgan edi).",
            };
          }
          const envelope = parsed as Record<string, unknown>;
          const payload =
            envelope.state && typeof envelope.state === 'object' && !Array.isArray(envelope.state)
              ? (envelope.state as Record<string, unknown>)
              : envelope;

          const base = makeInitialState();
          const normalized = normalizePersistedOrBackupData(payload, base);
          set((prev) => ({
            ...prev,
            ...normalized,
          }));
          return {
            ok: true,
            messageUz: "Zaxira fayli muvaffaqiyatli tiklandi!",
          };
        } catch {
          return {
            ok: false,
            messageUz: "JSON faylni o‘qishda xatolik yuz berdi. Fayl tuzilishini tekshiring.",
          };
        }
      },

      resetAllProgress: () => set(() => makeInitialState()),
    }),
    {
      name: 'lingouz_app_state_v2',
      version: 2,
      migrate: (persistedState: unknown, _version: number) => {
        const base = makeInitialState();
        if (!persistedState || typeof persistedState !== 'object' || Array.isArray(persistedState)) {
          return base;
        }
        return normalizePersistedOrBackupData(
          persistedState as Record<string, unknown>,
          base
        ) as unknown as AppState;
      },
    }
  )
);
