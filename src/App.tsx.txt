import React, { useState, useEffect, useRef } from 'react';

const STORAGE_KEY = 'LingoUz_Duolingo_Animated_Free_v4';

interface QuestItem {
  id: string;
  title: string;
  target: number;
  progress: number;
  rewardGems: number;
  claimed: boolean;
}

interface MedalItem {
  id: string;
  title: string;
  emoji: string;
  desc: string;
  unlocked: boolean;
}

interface AchievementItem {
  id: string;
  title: string;
  badgeText: string;
  emoji: string;
  unlocked: boolean;
}

interface QuestionItem {
  id: string;
  type: 'words' | 'choice';
  prompt: string;
  sourceText: string;
  audioText: string;
  hint?: string;
  bank?: string[];
  answer?: string[];
  options?: string[];
  answerIndex?: number;
}

interface AppState {
  activeTab: string;
  courseFlag: string;
  courseLabel: string;
  user: {
    name: string;
    handle: string;
    sinceYear: number;
    bio: string;
    levelCrown: number;
    streakDays: number;
    heroStreakChipDays: number;
    gems: number;
    hearts: number;
    xp: number;
    league: string;
    coursesCountLabel: string;
    following: number;
    followers: number;
    profileStepDone: boolean;
    friends: (string | null)[];
  };
  settings: {
    soundEffects: boolean;
    speechRate: number;
    notifications: boolean;
    dailyGoalXp: number;
    privateProfile: boolean;
    listeningExercises: boolean;
    accessMode: string;
  };
  currentModuleId: number;
  currentSectionNum: number;
  completedNodes: string[];
  activeNodeId: string;
  mistakeIds: string[];
  quests: QuestItem[];
  shopOwned: string[];
  medals: MedalItem[];
  achievements: AchievementItem[];
}

const DEFAULT_STATE: AppState = {
  activeTab: 'learn',
  courseFlag: '🇺🇸',
  courseLabel: 'Ingliz tili',
  user: {
    name: 'Fury',
    handle: '@Fury',
    sinceYear: 2026,
    bio: "Ingliz tilini har kuni o'rganaman • LingoUz foydalanuvchisi",
    levelCrown: 15,
    streakDays: 1,
    heroStreakChipDays: 29,
    gems: 150,
    hearts: 5,
    xp: 12870,
    league: 'Ametistova',
    coursesCountLabel: '+3',
    following: 698,
    followers: 147,
    profileStepDone: false,
    friends: ['Aziza', null, null, null, null],
  },
  settings: {
    soundEffects: true,
    speechRate: 1.0,
    notifications: true,
    dailyGoalXp: 30,
    privateProfile: false,
    listeningExercises: true,
    accessMode: '100% Bepul',
  },
  currentModuleId: 2,
  currentSectionNum: 18,
  completedNodes: ['n1', 'n2'],
  activeNodeId: 'n3',
  mistakeIds: ['q1'],
  quests: [
    { id: 'quest_xp', title: "30 XP to'plang", target: 30, progress: 20, rewardGems: 10, claimed: false },
    { id: 'quest_lessons', title: '2 ta darsni yakunlang', target: 2, progress: 1, rewardGems: 15, claimed: false },
    { id: 'quest_sound', title: '5 ta iborani eshiting', target: 5, progress: 3, rewardGems: 10, claimed: false },
  ],
  shopOwned: [],
  medals: [
    { id: 'm1', title: "Tun bo'yi o'quvchi", emoji: '🦉', desc: 'Kechqurun dars bajarganlik uchun', unlocked: true },
    { id: 'm2', title: "Sodiq o'quvchi", emoji: '🏅', desc: 'Ketma-ket faollik medali', unlocked: true },
    { id: 'm3', title: 'Xatosiz usta', emoji: '🎯', desc: 'Darsni 100% aniqlikda yakunlash', unlocked: false },
    { id: 'm4', title: 'Liga chempioni', emoji: '🔒', desc: "Ametistova ligasida kuchli 3 talikka kirish", unlocked: false },
  ],
  achievements: [
    { id: 'a1', title: '12 500 XP ustasi', badgeText: '12500', emoji: '⚡', unlocked: true },
    { id: 'a2', title: '50 kunlik maqsad', badgeText: '50', emoji: '🔥', unlocked: true },
    { id: 'a3', title: '20 ta vazifa', badgeText: '20', emoji: '🏹', unlocked: true },
    { id: 'a4', title: '30 ta medal', badgeText: '30', emoji: '🏆', unlocked: true },
  ],
};

const MODULES_DATA = [
  {
    id: 1,
    title: '1-Modul • Salomlashish va tanishuv',
    cefr: '1–9',
    quote: 'Hello! Nice to meet you.',
    uzTopic: "Salom, xayr, ism so'rash va asosiy iboralar",
    progress: 100,
    current: false,
    questions: ['q5', 'q6', 'q2'],
  },
  {
    id: 2,
    title: '2-Modul • Unutilgan narsalarni top',
    cefr: '10–19',
    quote: "I'm starting to learn English.",
    uzTopic: 'Kundalik buyumlar, joylashuv va suhbat',
    progress: 58,
    current: true,
    questions: ['q1', 'q2', 'q3', 'q4'],
  },
  {
    id: 3,
    title: "3-Modul • So'z boyligi va uy",
    cefr: '20–29',
    quote: 'Where is my notebook on the desk?',
    uzTopic: 'Xona, stol, kalit va kundalik savollar',
    progress: 20,
    current: false,
    questions: ['q3', 'q7', 'q1'],
  },
  {
    id: 4,
    title: '4-Modul • Erkin suhbat',
    cefr: '30–59',
    quote: 'Can you help me practice English?',
    uzTopic: 'Suhbatlashish va kundalik hayot',
    progress: 0,
    current: false,
    questions: ['q8', 'q4', 'q6'],
  },
];

const PATH_NODES = [
  { id: 'n1', type: 'star', icon: '★', title: "Yangi so'zlar", offsetX: 0, stars: 3, questions: ['q5', 'q1'] },
  { id: 'n2', type: 'video', icon: '🎥', title: 'Gap tuzish', offsetX: 54, stars: 2, questions: ['q1', 'q3'] },
  { id: 'n3', type: 'book', icon: '📖', title: 'Hikoya: Xonada', offsetX: 86, stars: 0, questions: ['q1', 'q2', 'q3', 'q4'] },
  { id: 'n4', type: 'audio', icon: '🎧', title: 'Tinglash mashqi', offsetX: 44, stars: 0, questions: ['q4', 'q6'] },
  { id: 'n5', type: 'video', icon: '🎥', title: 'Video suhbat', offsetX: -44, stars: 0, questions: ['q7', 'q8'] },
  { id: 'n6', type: 'chest', icon: '🧰', title: "Xazina sandig'i (+20 💎)", offsetX: -86, stars: 0, rewardGems: 20, questions: [] },
  { id: 'n7', type: 'refresh', icon: '↻', title: 'Mustahkamlash', offsetX: -54, stars: 0, questions: ['q2', 'q3', 'q8'] },
  { id: 'n8', type: 'lock', icon: '🔒', title: 'Yakuniy sinov', offsetX: 0, stars: 0, questions: ['q1', 'q3', 'q4', 'q8'] },
];

const QUESTION_BANK: Record<string, QuestionItem> = {
  q1: {
    id: 'q1',
    type: 'words',
    prompt: 'Ushbu gapni inglizchaga tarjima qiling:',
    sourceText: 'Men kalitlarimni topa olmayapman.',
    audioText: 'I cannot find my keys.',
    hint: '"find" — topmoq, "keys" — kalitlar.',
    bank: ['I', 'cannot', 'find', 'my', 'keys.', 'phone', 'where'],
    answer: ['I', 'cannot', 'find', 'my', 'keys.'],
  },
  q2: {
    id: 'q2',
    type: 'choice',
    prompt: '"Where did I put my bag?" — ma'nosi nima?',
    sourceText: 'Where did I put my bag?',
    audioText: 'Where did I put my bag?',
    hint: '"Where did I put..." — Qayerga qo‘ydim?',
    options: [
      "Sumkamni qayerga qo'ydim?",
      'Mening yangi sumkam bor.',
      'Kalit stolda turibdi.',
    ],
    answerIndex: 0,
  },
  q3: {
    id: 'q3',
    type: 'words',
    prompt: "So'zlardan to'g'ri inglizcha gap tuzing:",
    sourceText: 'U stol ustida turibdi.',
    audioText: 'It is on the table.',
    hint: '"on the table" — stol ustida.',
    bank: ['It', 'is', 'on', 'the', 'table.', 'under', 'door'],
    answer: ['It', 'is', 'on', 'the', 'table.'],
  },
  q4: {
    id: 'q4',
    type: 'choice',
    prompt: 'Eshitgan iborangizni tanlang:',
    sourceText: '🔊 Eshitish mashqi',
    audioText: 'I forgot my glasses at home.',
    hint: '"glasses" — ko‘zoynak, "at home" — uyda.',
    options: [
      "Ko'zoynagimni uyda unutib qoldirdim.",
      'Ertaga maktabga boraman.',
      'Bu mening sevimli kitobim.',
    ],
    answerIndex: 0,
  },
  q5: {
    id: 'q5',
    type: 'words',
    prompt: 'Ushbu iborani inglizchaga tarjima qiling:',
    sourceText: 'Siz bilan tanishganimdan xursandman.',
    audioText: 'Nice to meet you.',
    hint: 'Klassik tanishuv iborasi: Nice to meet you.',
    bank: ['Nice', 'to', 'meet', 'you.', 'good', 'morning', 'my'],
    answer: ['Nice', 'to', 'meet', 'you.'],
  },
  q6: {
    id: 'q6',
    type: 'choice',
    prompt: '"Can you help me?" — qanday tarjima qilinadi?',
    sourceText: 'Can you help me?',
    audioText: 'Can you help me?',
    hint: '"help me" — menga yordam berish.',
    options: [
      'Menga yordam bera olasizmi?',
      'Qayerga ketyapsiz?',
      'Bu necha pul turadi?',
    ],
    answerIndex: 0,
  },
  q7: {
    id: 'q7',
    type: 'words',
    prompt: "So'zlardan to'g'ri savol tuzing:",
    sourceText: 'Mening telefonim qayerda?',
    audioText: 'Where is my phone?',
    hint: '"Where is..." — ... qayerda?',
    bank: ['Where', 'is', 'my', 'phone?', 'are', 'key', 'here'],
    answer: ['Where', 'is', 'my', 'phone?'],
  },
  q8: {
    id: 'q8',
    type: 'choice',
    prompt: '"I am learning English every day." — ma'nosi nima?',
    sourceText: 'I am learning English every day.',
    audioText: 'I am learning English every day.',
    hint: '"every day" — har kuni.',
    options: [
      "Men har kuni ingliz tilini o'rganyapman.",
      'Men kecha kitob o‘qidim.',
      'Biz ertaga uchrashamiz.',
    ],
    answerIndex: 0,
  },
};

const SHOP_ITEMS = [
  { id: 'streak_freeze', title: 'Seriya muzlatgichi', desc: 'Bir kun dars qoldirsangiz ham seriyangiz saqlanadi.', cost: 15, icon: '🧊' },
  { id: 'double_xp', title: '2x XP kuchaytirgich', desc: 'Darhol +50 XP va keyingi dars bonusi.', cost: 20, icon: '⚡' },
  { id: 'refill_hearts', title: "Jonlarni to'ldirish", desc: 'Barcha 5 ta jonni darhol tiklaydi.', cost: 15, icon: '❤️' },
  { id: 'lingoman_crown', title: 'Lingoman oltin toji', desc: 'Lingoman maskotiga maxsus yutuq belgisi.', cost: 25, icon: '👑' },
];

const SOUND_PHRASES = [
  { en: 'Where did I put my keys?', uz: "Kalitlarimni qayerga qo'ydim?", ipa: '/wer dɪd aɪ pʊt maɪ kiːz/' },
  { en: 'I left my bag on the chair.', uz: 'Sumkamni stulda qoldiribman.', ipa: '/aɪ left maɪ bæɡ ɒn ðə tʃer/' },
  { en: 'Can you help me find it?', uz: 'Uni topishga yordam bera olasizmi?', ipa: '/kæn juː help miː faɪnd ɪt/' },
  { en: "I'm starting to learn English.", uz: "Men ingliz tilini o'rganishni boshlayapman.", ipa: '/aɪm ˈstɑːrtɪŋ tə lɜːrn ˈɪŋɡlɪʃ/' },
];

const CALL_SCENARIOS = [
  {
    tutorEn: 'Hello! Did you see my keys on the table?',
    tutorUz: "Salom! Kalitlarimni stolda ko'rdingmi?",
    choices: [
      'Yes, they are next to your notebook.',
      "No, I didn't see them in the kitchen.",
      'I am learning English today.',
    ],
    tutorReply: 'Aha! Thank you so much! Now I can open the door.',
  },
  {
    tutorEn: 'Great job! What did you forget at home today?',
    tutorUz: 'Barakalla! Bugun uyda nimani unutib qoldirding?',
    choices: [
      'I forgot my glasses and my charger.',
      'I like green apples.',
      'See you tomorrow!',
    ],
    tutorReply: "Don't worry! Let's practice one more sentence together.",
  },
];

const LEAGUE_USERS = [
  { name: 'Madina_uz', xp: 14920, avatar: '🦊', isUser: false },
  { name: 'JasurDev', xp: 13840, avatar: '🐺', isUser: false },
  { name: `${DEFAULT_STATE.user.name} (Siz)`, xp: 0, avatar: '😎', isUser: true },
  { name: 'Dilnoza_eng', xp: 12150, avatar: '🐼', isUser: false },
  { name: 'Bekzod_77', xp: 11400, avatar: '🦁', isUser: false },
  { name: 'Rayhon_k', xp: 10290, avatar: '🐯', isUser: false },
];

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return JSON.parse(JSON.stringify(DEFAULT_STATE));
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_STATE,
      ...parsed,
      user: { ...DEFAULT_STATE.user, ...(parsed.user || {}) },
      settings: { ...DEFAULT_STATE.settings, ...(parsed.settings || {}) },
    };
  } catch {
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }
}

function LingomanMascot({
  size = 64,
  mood = 'happy',
  animClass = 'animate-bounce',
}: {
  size?: number;
  mood?: 'happy' | 'wink' | 'oops';
  animClass?: string;
}) {
  return (
    <div className={animClass} style={{ display: 'inline-flex' }}>
      <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
        <ellipse cx="50" cy="86" rx="24" ry="6" fill="rgba(0,0,0,0.35)" />
        <ellipse cx="50" cy="53" rx="30" ry="33" fill="#58cc02" stroke="#3b8c00" strokeWidth="3" />
        <ellipse cx="50" cy="64" rx="19" ry="16" fill="#a8f058" />
        <circle cx="38" cy="41" r="9.5" fill="#ffffff" />
        <circle cx="62" cy="41" r="9.5" fill="#ffffff" />
        <circle cx="40" cy="41" r="4.2" fill="#131f24" />
        {mood === 'wink' ? (
          <path d="M56 41C59 38 65 38 68 41" stroke="#131f24" strokeWidth="3.5" strokeLinecap="round" />
        ) : (
          <circle cx="61" cy="41" r="4.2" fill="#131f24" />
        )}
        <path d="M45 49L50 56L55 49Z" fill="#ff9600" />
        {mood === 'wink' ? (
          <path d="M40 61C44 65 53 65 56 60" stroke="#1e3a09" strokeWidth="3.5" strokeLinecap="round" />
        ) : mood === 'oops' ? (
          <circle cx="50" cy="63" r="4.5" stroke="#1e3a09" strokeWidth="3" />
        ) : (
          <path d="M39 60C44 67 56 67 61 60" stroke="#1e3a09" strokeWidth="3.5" strokeLinecap="round" />
        )}
        <ellipse cx="35" cy="85" rx="8" ry="4.5" fill="#ff9600" />
        <ellipse cx="65" cy="85" rx="8" ry="4.5" fill="#ff9600" />
      </svg>
    </div>
  );
}

export default function App() {
  const [state, setState] = useState<AppState>(loadInitialState);
  const [toast, setToast] = useState<string | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const [dialogData, setDialogData] = useState<{ title: string; content: React.ReactNode } | null>(null);
  const [shakeAnswer, setShakeAnswer] = useState(false);
  const [celebrateXp, setCelebrateXp] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);

  const [lessonState, setLessonState] = useState<{
    open: boolean;
    mode: 'path' | 'practice';
    nodeId?: string;
    title: string;
    questionIds: string[];
    idx: number;
    checked: boolean;
    isCorrect: boolean;
    pickedWords: string[];
    pickedOption: number | null;
    xpEarned: number;
  } | null>(null);

  const [callIdx, setCallIdx] = useState(0);
  const [customReplyText, setCustomReplyText] = useState('');

  const [friendNameInput, setFriendNameInput] = useState('');
  const [profNameInput, setProfNameInput] = useState(state.user.name);
  const [profBioInput, setProfBioInput] = useState(state.user.bio);

  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }, [state]);

  const notify = (msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2400);
  };

  const speak = (text: string, onDone?: () => void) => {
    if (!state.settings.soundEffects) {
      if (onDone) onDone();
      return;
    }
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utt = new SpeechSynthesisUtterance(text);
        utt.lang = 'en-US';
        utt.rate = state.settings.speechRate || 1.0;
        utt.onend = () => onDone && onDone();
        utt.onerror = () => onDone && onDone();
        window.speechSynthesis.speak(utt);
      } else {
        notify('🔊 ' + text);
        if (onDone) onDone();
      }
    } catch {
      if (onDone) onDone();
    }
  };

  const switchTab = (tab: string) => {
    setMoreOpen(false);
    setState((prev) => ({ ...prev, activeTab: tab }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const advanceNode = (currentNodeId?: string) => {
    if (!currentNodeId) return;
    const idx = PATH_NODES.findIndex((n) => n.id === currentNodeId);
    if (idx >= 0) {
      const nextId = idx + 1 < PATH_NODES.length ? PATH_NODES[idx + 1].id : currentNodeId;
      setState((prev) => ({
        ...prev,
        completedNodes: prev.completedNodes.includes(currentNodeId)
          ? prev.completedNodes
          : [...prev.completedNodes, currentNodeId],
        activeNodeId: nextId,
      }));
    }
  };

  const handleNodeClick = (node: (typeof PATH_NODES)[number]) => {
    const isCompleted = state.completedNodes.includes(node.id);
    const isActive = state.activeNodeId === node.id;
    const isLocked = node.type === 'lock' && !isCompleted && !isActive;

    if (isLocked) {
      notify('🔒 Oldingi bosqichlarni yakunlang!');
      return;
    }

    if (node.type === 'chest') {
      if (isCompleted) {
        notify("🧰 Bu sandiq allaqachon ochilgan!");
        return;
      }
      const gemsBonus = node.rewardGems || 20;
      setState((prev) => ({
        ...prev,
        user: {
          ...prev.user,
          gems: prev.user.gems + gemsBonus,
          xp: prev.user.xp + 15,
        },
      }));
      advanceNode(node.id);
      setCelebrateXp(15);
      window.setTimeout(() => setCelebrateXp(null), 1600);
      notify(`🎉 Xazina sandig'i ochildi! +${gemsBonus} 💎 va +15 ⚡`);
      return;
    }

    if (state.user.hearts <= 0) {
      notify("❤️ Jonlaringiz tugagan! Do'kondan tiklang.");
      switchTab('shop');
      return;
    }

    const activeModule = MODULES_DATA.find((m) => m.id === state.currentModuleId);
    const qIds =
      node.questions && node.questions.length > 0
        ? node.questions
        : activeModule?.questions || ['q1', 'q2', 'q3', 'q4'];

    setShowHint(false);
    setLessonState({
      open: true,
      mode: 'path',
      nodeId: node.id,
      title: node.title,
      questionIds: qIds,
      idx: 0,
      checked: false,
      isCorrect: false,
      pickedWords: [],
      pickedOption: null,
      xpEarned: 0,
    });
  };

  const openPractice = (modeType: 'mistakes' | 'listening' | 'vocab') => {
    if (state.user.hearts <= 0) {
      notify("❤️ Jonlaringiz tugagan! Do'kondan tiklang.");
      switchTab('shop');
      return;
    }

    const qIds =
      modeType === 'mistakes' && state.mistakeIds.length > 0
        ? state.mistakeIds
        : modeType === 'listening'
        ? ['q4', 'q6']
        : ['q1', 'q3', 'q5', 'q7'];

    setShowHint(false);
    setLessonState({
      open: true,
      mode: 'practice',
      title:
        modeType === 'mistakes'
          ? 'Xatolarni tuzatish'
          : modeType === 'listening'
          ? 'Tinglash mashqi'
          : "Tezkor lug'at takrori",
      questionIds: qIds,
      idx: 0,
      checked: false,
      isCorrect: false,
      pickedWords: [],
      pickedOption: null,
      xpEarned: 0,
    });
  };

  const currentQuestion: QuestionItem | null =
    lessonState && lessonState.open
      ? QUESTION_BANK[lessonState.questionIds[lessonState.idx]] || QUESTION_BANK.q1
      : null;

  useEffect(() => {
    if (currentQuestion && lessonState?.open) {
      setShowHint(false);
      speak(currentQuestion.audioText);
    }
  }, [lessonState?.idx, lessonState?.open]);

  const checkCurrentQuestion = () => {
    if (!lessonState || !currentQuestion) return;
    let ok = false;
    if (currentQuestion.type === 'words' && currentQuestion.answer) {
      ok = JSON.stringify(lessonState.pickedWords) === JSON.stringify(currentQuestion.answer);
    } else if (currentQuestion.type === 'choice') {
      ok = lessonState.pickedOption === currentQuestion.answerIndex;
    }

    if (ok) {
      speak('Correct! Well done!');
      setLessonState({
        ...lessonState,
        checked: true,
        isCorrect: true,
        xpEarned: lessonState.xpEarned + 10,
      });
    } else {
      setShakeAnswer(true);
      window.setTimeout(() => setShakeAnswer(false), 450);
      setState((prev) => ({
        ...prev,
        user: { ...prev.user, hearts: Math.max(0, prev.user.hearts - 1) },
        mistakeIds: prev.mistakeIds.includes(currentQuestion.id)
          ? prev.mistakeIds
          : [...prev.mistakeIds, currentQuestion.id],
      }));
      setLessonState({
        ...lessonState,
        checked: true,
        isCorrect: false,
      });
    }
  };

  const nextLessonStep = () => {
    if (!lessonState) return;
    const nextIdx = lessonState.idx + 1;
    if (nextIdx < lessonState.questionIds.length) {
      setLessonState({
        ...lessonState,
        idx: nextIdx,
        checked: false,
        isCorrect: false,
        pickedWords: [],
        pickedOption: null,
      });
    } else {
      const totalEarned = lessonState.xpEarned + 10;
      setState((prev) => ({
        ...prev,
        user: {
          ...prev.user,
          xp: prev.user.xp + totalEarned,
          streakDays: prev.user.streakDays + 1,
        },
        quests: prev.quests.map((q) => {
          if (q.id === 'quest_lessons') return { ...q, progress: Math.min(q.target, q.progress + 1) };
          if (q.id === 'quest_xp') return { ...q, progress: Math.min(q.target, q.progress + totalEarned) };
          return q;
        }),
      }));
      if (lessonState.mode === 'path') {
        advanceNode(lessonState.nodeId);
      }
      setLessonState(null);
      setCelebrateXp(totalEarned);
      window.setTimeout(() => setCelebrateXp(null), 1600);
      notify(`🏆 Dars yakunlandi! +${totalEarned} XP`);
    }
  };

  const buyShopItem = (item: (typeof SHOP_ITEMS)[number]) => {
    if (state.user.gems < item.cost) {
      notify('💎 Kristallar yetarli emas!');
      return;
    }
    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        gems: prev.user.gems - item.cost,
        hearts: item.id === 'refill_hearts' ? 5 : prev.user.hearts,
        xp: item.id === 'double_xp' ? prev.user.xp + 50 : prev.user.xp,
      },
      shopOwned:
        item.id === 'refill_hearts' || prev.shopOwned.includes(item.id)
          ? prev.shopOwned
          : [...prev.shopOwned, item.id],
    }));
    notify(`✓ ${item.title} faollashtirildi!`);
  };

  const sortedLeague = [...LEAGUE_USERS]
    .map((u) =>
      u.isUser ? { name: `${state.user.name} (Siz)`, xp: state.user.xp, avatar: u.avatar, isUser: true } : u
    )
    .sort((a, b) => b.xp - a.xp);

  const activeCall = CALL_SCENARIOS[callIdx % CALL_SCENARIOS.length];
  const activeModuleObj = MODULES_DATA.find((m) => m.id === state.currentModuleId) || MODULES_DATA[1];
  const dailyXpDone = state.quests.find((q) => q.id === 'quest_xp')?.progress ?? 20;
  const dailyGoalPct = Math.min(100, Math.round((dailyXpDone / Math.max(1, state.settings.dailyGoalXp)) * 100));

  const handleCallAnswer = (text: string) => {
    if (!text.trim()) {
      notify('Avval javob yozing yoki tanlang!');
      return;
    }
    setState((prev) => ({
      ...prev,
      user: { ...prev.user, xp: prev.user.xp + 15 },
    }));
    notify('🎥 Javob qabul qilindi (+15 XP)');
    speak(activeCall.tutorReply, () => {
      setCallIdx((c) => c + 1);
      setCustomReplyText('');
    });
  };

  const openSettingDetail = (key: string) => {
    const mapTitles: Record<string, string> = {
      params: '⚙️ Parametrlar',
      profile: '👤 Profil',
      notifications: '🔔 Bildirishnomalar',
      linkedin: '💼 LinkedIn bahosi',
      schools: '🏫 LingoUz for Schools',
      privacy: '🔒 Maxfiylik',
      help: "❓ Ma'lumot markazi",
      feedback: '💬 Fikr-mulohaza yuborish',
    };

    if (key === 'params') {
      setDialogData({
        title: mapTitles[key],
        content: (
          <div className="space-y-3 text-sm">
            <label className="flex items-center justify-between font-bold">
              <span>Ovoz va talaffuz</span>
              <input
                type="checkbox"
                checked={state.settings.soundEffects}
                onChange={(e) =>
                  setState((p) => ({ ...p, settings: { ...p.settings, soundEffects: e.target.checked } }))
                }
              />
            </label>
            <label className="flex items-center justify-between font-bold">
              <span>Tinglash mashqlari</span>
              <input
                type="checkbox"
                checked={state.settings.listeningExercises}
                onChange={(e) =>
                  setState((p) => ({ ...p, settings: { ...p.settings, listeningExercises: e.target.checked } }))
                }
              />
            </label>
            <button
              onClick={() => {
                setDialogData(null);
                notify('Parametrlar saqlandi');
              }}
              className="w-full py-2.5 rounded-xl bg-lime-500 text-slate-950 font-black"
            >
              SAQLASH
            </button>
          </div>
        ),
      });
      return;
    }

    if (key === 'notifications' || key === 'privacy') {
      const isNotif = key === 'notifications';
      const currentVal = isNotif ? state.settings.notifications : state.settings.privateProfile;
      setDialogData({
        title: mapTitles[key],
        content: (
          <div className="space-y-3 text-sm">
            <label className="flex items-center justify-between font-bold">
              <span>{isNotif ? 'Kunlik eslatmalar' : 'Yopiq profil'}</span>
              <input
                type="checkbox"
                checked={currentVal}
                onChange={(e) =>
                  setState((p) => ({
                    ...p,
                    settings: {
                      ...p.settings,
                      ...(isNotif
                        ? { notifications: e.target.checked }
                        : { privateProfile: e.target.checked }),
                    },
                  }))
                }
              />
            </label>
            <button
              onClick={() => {
                setDialogData(null);
                notify('Sozlama yangilandi');
              }}
              className="w-full py-2.5 rounded-xl bg-[#1cb0f6] text-slate-950 font-black"
            >
              TAYYOR
            </button>
          </div>
        ),
      });
      return;
    }

    setDialogData({
      title: mapTitles[key] || 'Sozlama',
      content: (
        <div className="space-y-3 text-sm text-slate-300">
          <p>
            <strong>{mapTitles[key]}</strong> bo&apos;limi <strong>{state.user.handle}</strong> akkaunti ({state.settings.accessMode}) uchun faol.
          </p>
          <button
            onClick={() => setDialogData(null)}
            className="w-full py-2.5 rounded-xl bg-slate-700 text-white font-black"
          >
            YOPISH
          </button>
        </div>
      ),
    });
  };

  return (
    <div className="min-h-screen bg-[#0b1218] text-[#f1f7fa] flex justify-center selection:bg-lime-400 selection:text-slate-950">
      <style>{`
        @keyframes lingoShake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-7px); }
          50% { transform: translateX(7px); }
          75% { transform: translateX(-4px); }
        }
        @keyframes lingoPop {
          0% { transform: scale(0.8); opacity: 0; }
          60% { transform: scale(1.08); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
        .lingo-shake { animation: lingoShake 0.38s ease-in-out; }
        .lingo-pop { animation: lingoPop 0.32s cubic-bezier(0.22, 1, 0.36, 1); }
      `}</style>

      <div className="w-full max-w-[520px] min-h-screen bg-[#0b1218] relative pb-24 border-x border-slate-800/70">

        {/* XP Celebration Banner */}
        {celebrateXp !== null && (
          <div className="fixed top-28 left-1/2 -translate-x-1/2 z-[105] lingo-pop bg-gradient-to-r from-[#58cc02] to-[#89e219] text-slate-950 font-black text-sm px-5 py-2.5 rounded-full shadow-2xl border-2 border-white/70">
            ⚡ +{celebrateXp} XP QO&apos;SHILDI!
          </div>
        )}

        {/* Toast */}
        {toast && (
          <div className="fixed top-16 left-1/2 -translate-x-1/2 z-[100] lingo-pop bg-[#1b2a32] border-2 border-[#58cc02] text-white text-xs font-extrabold px-4 py-2 rounded-full shadow-xl whitespace-nowrap">
            {toast}
          </div>
        )}

        {/* Top HUD Bar */}
        <header className="sticky top-0 z-40 bg-[#0b1218]/95 backdrop-blur-md border-b border-[#273b46] px-3 py-2.5 flex items-center justify-between gap-2">
          <button
            onClick={() => switchTab('profile')}
            className="flex items-center gap-2 bg-[#131f24] border border-[#273b46] px-2.5 py-1.5 rounded-xl font-extrabold text-xs transition-transform active:scale-95"
          >
            <span className="text-base">🦉</span>
            <span className="text-[#58cc02]">LingoUz</span>
          </button>

          <button
            onClick={() =>
              setDialogData({
                title: '🌐 Kursni tanlash',
                content: (
                  <div className="space-y-2">
                    {[
                      ['🇺🇸', 'Ingliz tili'],
                      ['🇬🇧', 'British English'],
                      ['🇩🇪', 'Nemis tili'],
                      ['🇪🇸', 'Ispan tili'],
                    ].map(([fl, lb]) => (
                      <button
                        key={lb}
                        onClick={() => {
                          setState((p) => ({ ...p, courseFlag: fl, courseLabel: lb }));
                          setDialogData(null);
                          notify(`${fl} ${lb} tanlandi`);
                        }}
                        className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#1b2a32] border border-[#37505e] font-bold text-sm"
                      >
                        <span>{fl} {lb}</span>
                        <span>{state.courseLabel === lb ? '✓' : '>'}</span>
                      </button>
                    ))}
                  </div>
                ),
              })
            }
            className="flex items-center gap-1.5 bg-[#131f24] border border-[#273b46] px-2.5 py-1.5 rounded-xl font-extrabold text-xs transition-transform active:scale-95"
          >
            <span>{state.courseFlag}</span>
            <span>{state.courseLabel}</span>
          </button>

          <button
            onClick={() =>
              setDialogData({
                title: '🔥 Kunlik seriya',
                content: (
                  <div className="space-y-3 text-sm">
                    <p>
                      Joriy seriya: <strong>{state.user.streakDays} kun</strong> • Ketma-ketlik:{' '}
                      <strong>{state.user.heroStreakChipDays} kun</strong>.
                    </p>
                    <button
                      onClick={() => {
                        setState((p) => ({
                          ...p,
                          user: { ...p.user, streakDays: p.user.streakDays + 1, xp: p.user.xp + 5 },
                        }));
                        setDialogData(null);
                        notify('🔥 Seriya +1 oshirildi');
                      }}
                      className="w-full py-2.5 rounded-xl bg-[#58cc02] text-slate-950 font-black"
                    >
                      Bugungi faollik (+5 XP)
                    </button>
                  </div>
                ),
              })
            }
            className="flex items-center gap-1 bg-[#131f24] border border-[#273b46] px-2.5 py-1.5 rounded-xl font-extrabold text-xs text-orange-400 transition-transform active:scale-95"
          >
            <span>🔥</span>
            <span>{state.user.streakDays}</span>
          </button>

          <button
            onClick={() => switchTab('shop')}
            className="flex items-center gap-1 bg-[#131f24] border border-[#273b46] px-2.5 py-1.5 rounded-xl font-extrabold text-xs text-sky-400 transition-transform active:scale-95"
          >
            <span>💎</span>
            <span>{state.user.gems}</span>
          </button>

          <button
            onClick={() => switchTab('shop')}
            className="flex items-center gap-1 bg-[#131f24] border border-[#273b46] px-2.5 py-1.5 rounded-xl font-extrabold text-xs text-rose-400 transition-transform active:scale-95"
          >
            <span>❤️</span>
            <span>{state.user.hearts}</span>
          </button>
        </header>

        {/* ==================== LEARN TAB ==================== */}
        {state.activeTab === 'learn' && (
          <main className="px-3.5 pt-3 lingo-pop">
            <div className="text-[11px] font-black tracking-wider text-[#9bb0bd] uppercase mb-2 px-1">
              1-BOSQICH · A1 BOSHLANG&apos;ICH • MODUL {state.currentModuleId}, BO&apos;LIM {state.currentSectionNum}
            </div>

            <div className="bg-gradient-to-br from-[#46a302] to-[#58cc02] rounded-2xl p-4 shadow-[0_5px_0_#347a00] flex items-center justify-between gap-3 text-white">
              <div>
                <div className="text-[11px] font-black uppercase opacity-90">
                  {state.currentModuleId}-BO&apos;LIM • {state.user.xp} XP • LVL {state.user.levelCrown}
                </div>
                <div className="text-lg font-black leading-tight mt-0.5">
                  {activeModuleObj.title.split('•')[1]?.trim() || 'Unutilgan narsalarni top'}
                </div>
                <div className="text-xs opacity-90 font-semibold mt-0.5">
                  {activeModuleObj.uzTopic}
                </div>
              </div>
              <button
                onClick={() =>
                  setDialogData({
                    title: "📖 Bo'lim qo'llanmasi",
                    content: (
                      <div className="space-y-2 text-xs text-slate-300">
                        <div className="p-2.5 rounded-xl bg-[#1b2a32]">
                          <strong>Where did I put...?</strong> — Men ...ni qayerga qo&apos;ydim?
                        </div>
                        <div className="p-2.5 rounded-xl bg-[#1b2a32]">
                          <strong>I cannot find my keys.</strong> — Men kalitlarimni topa olmayapman.
                        </div>
                        <div className="p-2.5 rounded-xl bg-[#1b2a32]">
                          <strong>It is on the table.</strong> — U stol ustida turibdi.
                        </div>
                      </div>
                    ),
                  })
                }
                className="bg-white/20 border-2 border-white/35 rounded-xl px-3 py-2 text-xs font-extrabold flex flex-col items-center gap-1 shrink-0 transition-transform active:scale-95"
              >
                <span className="text-base">📖</span>
                <span>QO&apos;LLANMA</span>
              </button>
            </div>

            {/* Creative Daily Goal & Quick Phrase Card */}
            <div className="mt-3 bg-[#131f24] border border-[#273b46] rounded-2xl p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-extrabold">
                <span className="text-[#89e219]">🎯 Kunlik maqsad ({dailyGoalPct}%)</span>
                <button
                  onClick={() => speak(activeModuleObj.quote)}
                  className="px-2.5 py-1 rounded-lg bg-[#1b2a32] border border-[#37505e] text-sky-300"
                >
                  🔊 Modul iborasi
                </button>
              </div>
              <div className="h-2 rounded-full bg-[#1b2a32] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#1cb0f6] to-[#58cc02] transition-all duration-500"
                  style={{ width: `${dailyGoalPct}%` }}
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 mt-3 mb-2">
              <div className="bg-gradient-to-b from-[#ff4b4b] to-[#d92b2b] text-white text-xs font-black px-3 py-1.5 rounded-xl shadow-[0_3px_0_#9e1818] inline-flex items-center gap-1.5">
                <span>⚡</span>
                <span>{state.user.heroStreakChipDays} kunlik seriya</span>
              </div>
              <button
                onClick={() => switchTab('modules')}
                className="bg-[#131f24] border border-[#273b46] text-[#9bb0bd] text-xs font-extrabold px-3 py-1.5 rounded-xl transition-transform active:scale-95"
              >
                📚 Modullar →
              </button>
            </div>

            <div className="py-4 flex flex-col items-center gap-5 relative">
              {PATH_NODES.map((node, i) => {
                const isCompleted = state.completedNodes.includes(node.id);
                const isActive = state.activeNodeId === node.id;

                let btnStyle = 'bg-gradient-to-b from-[#2b3e4a] to-[#1e2c35] shadow-[0_6px_0_#131c22] text-[#6b8290]';
                if (node.type === 'chest') {
                  btnStyle = isCompleted
                    ? 'bg-gradient-to-b from-[#2b3e4a] to-[#1e2c35] shadow-[0_6px_0_#131c22] text-amber-300'
                    : 'bg-gradient-to-b from-[#ffd633] to-[#ffc800] shadow-[0_6px_0_#cc9e00] text-[#3b2a00]';
                } else if (isActive) {
                  btnStyle = 'bg-gradient-to-b from-[#69e00d] to-[#58cc02] shadow-[0_6px_0_#46a302] text-white';
                } else if (isCompleted) {
                  btnStyle = 'bg-gradient-to-b from-[#65dc09] to-[#58cc02] shadow-[0_6px_0_#46a302] text-white';
                }

                return (
                  <div key={node.id} className="w-full relative flex items-center justify-center min-h-[84px]">
                    <div
                      style={{ transform: `translateX(${node.offsetX}px)` }}
                      className="flex flex-col items-center relative"
                    >
                      {isActive && (
                        <div className="mb-1.5 animate-bounce bg-[#1b2a32] border-2 border-[#58cc02] text-[#89e219] text-[10px] font-black tracking-wider px-2.5 py-0.5 rounded-lg">
                          BOSHLASH
                        </div>
                      )}
                      <button
                        onClick={() => handleNodeClick(node)}
                        className={`w-[72px] h-[64px] rounded-[36px/32px] flex items-center justify-center text-2xl font-black transition-transform active:translate-y-1 ${btnStyle}`}
                      >
                        {node.icon}
                      </button>
                      {node.type !== 'chest' && node.type !== 'lock' && (
                        <div className="flex gap-0.5 mt-1.5 text-xs">
                          {[1, 2, 3].map((st) => (
                            <span
                              key={st}
                              style={{ color: isCompleted && st <= Math.max(1, node.stars) ? '#ffc800' : '#3a4f5c' }}
                            >
                              ★
                            </span>
                          ))}
                        </div>
                      )}
                      <span className="text-[11px] font-extrabold text-[#9bb0bd] mt-1 text-center max-w-[120px]">
                        {node.title}
                      </span>
                    </div>

                    {i === 2 && (
                      <div
                        onClick={() => {
                          speak('Where did I put my keys?');
                          notify('🦉 Lingoman: Kalitlar qayerda?');
                        }}
                        className="absolute right-1 top-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer"
                      >
                        <div className="bg-[#1b2a32] border border-[#37505e] text-[10px] font-bold px-2 py-1 rounded-xl mb-1">
                          Kalit qayerda? 🔍
                        </div>
                        <LingomanMascot size={62} mood="wink" />
                      </div>
                    )}

                    {i === 6 && (
                      <div
                        onClick={() => {
                          speak('Keep going! You are doing great.');
                          notify('🦉 Lingoman: Ajoyib davom etyapsiz!');
                        }}
                        className="absolute left-1 top-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer"
                      >
                        <div className="bg-[#1b2a32] border border-[#37505e] text-[10px] font-bold px-2 py-1 rounded-xl mb-1">
                          Davom et! 💪
                        </div>
                        <LingomanMascot size={58} mood="happy" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </main>
        )}

        {/* ==================== MODULES TAB ==================== */}
        {state.activeTab === 'modules' && (
          <section className="p-3.5 space-y-3 lingo-pop">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-black">📘 Kurs modullari</h2>
                <p className="text-xs text-[#9bb0bd]">Modulni tanlab darslar yo&apos;liga kiring</p>
              </div>
              <button
                onClick={() => switchTab('sounds')}
                className="bg-[#1b2a32] border border-[#37505e] px-3 py-1.5 rounded-xl text-xs font-extrabold"
              >
                🔊 Ovozlar
              </button>
            </div>

            {MODULES_DATA.map((m) => (
              <div
                key={m.id}
                className={`bg-[#131f24] rounded-2xl p-3.5 border-2 shadow-[0_4px_0_#273b46] space-y-2.5 ${
                  state.currentModuleId === m.id ? 'border-[#58cc02]' : 'border-[#273b46]'
                }`}
              >
                <div className="bg-[#1b2a32] border border-[#37505e] rounded-xl p-2.5 flex items-center justify-between gap-2 text-xs font-bold">
                  <span>&quot;{m.quote}&quot;</span>
                  <button
                    onClick={() => speak(m.quote)}
                    className="bg-[#131f24] border border-[#37505e] px-2 py-1 rounded-lg"
                  >
                    🔊
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-black text-sm">{m.title}</div>
                    <div className="text-xs text-[#9bb0bd]">{m.uzTopic}</div>
                  </div>
                  <span className="bg-sky-500/15 text-sky-300 border border-sky-400/30 text-[11px] font-black px-2 py-0.5 rounded-lg">
                    🇺🇸 {m.cefr}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[#1b2a32] overflow-hidden">
                  <div className="h-full bg-[#58cc02] rounded-full transition-all duration-500" style={{ width: `${m.progress}%` }} />
                </div>
                <button
                  onClick={() => {
                    setState((p) => ({ ...p, currentModuleId: m.id }));
                    switchTab('learn');
                    notify(`📘 ${m.id}-Modul ochildi`);
                  }}
                  className="w-full py-2.5 rounded-xl bg-[#58cc02] shadow-[0_4px_0_#46a302] text-slate-950 font-black text-xs transition-transform active:translate-y-0.5"
                >
                  DAVOM ETISH
                </button>
              </div>
            ))}
          </section>
        )}

        {/* ==================== PRACTICE TAB ==================== */}
        {state.activeTab === 'practice' && (
          <section className="p-3.5 space-y-3 lingo-pop">
            <div className="bg-[#131f24] border border-[#273b46] rounded-2xl p-4 shadow-[0_4px_0_#273b46]">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h2 className="text-base font-black">🏋️ Mashq markazi</h2>
                  <p className="text-xs text-[#9bb0bd]">Xatolar, tinglash va lug&apos;at mashqlari</p>
                </div>
                <span className="bg-rose-500/20 text-rose-300 text-xs font-black px-2.5 py-1 rounded-lg">
                  Xatolar: {state.mistakeIds.length}
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-[#1b2a32] overflow-hidden">
                <div
                  className="h-full bg-[#58cc02] transition-all duration-500"
                  style={{ width: `${Math.min(98, 60 + state.completedNodes.length * 5)}%` }}
                />
              </div>
            </div>

            <div className="bg-[#131f24] border border-[#273b46] rounded-2xl p-4 shadow-[0_4px_0_#273b46] space-y-2.5">
              <div className="font-black text-sm">❌ Xatolarni tuzatish</div>
              <p className="text-xs text-[#9bb0bd]">Noto&apos;g&apos;ri javob berilgan savollarni mustahkamlang.</p>
              <button
                onClick={() => openPractice('mistakes')}
                className="w-full py-2.5 rounded-xl bg-[#ff4b4b] shadow-[0_4px_0_#c93232] text-white font-black text-xs transition-transform active:translate-y-0.5"
              >
                Xato mashqini boshlash (+15 XP)
              </button>
            </div>

            <div className="bg-[#131f24] border border-[#273b46] rounded-2xl p-4 shadow-[0_4px_0_#273b46] space-y-2.5">
              <div className="font-black text-sm">🎧 Tinglash mashqi</div>
              <p className="text-xs text-[#9bb0bd]">Ovozli gaplarni eshitib ma&apos;nosini toping.</p>
              <button
                onClick={() => openPractice('listening')}
                className="w-full py-2.5 rounded-xl bg-[#1cb0f6] shadow-[0_4px_0_#1486bd] text-slate-950 font-black text-xs transition-transform active:translate-y-0.5"
              >
                Tinglashni boshlash (+20 XP)
              </button>
            </div>

            <div className="bg-[#131f24] border border-[#273b46] rounded-2xl p-4 shadow-[0_4px_0_#273b46] space-y-2.5">
              <div className="font-black text-sm">🧠 Tezkor lug&apos;at takrori</div>
              <p className="text-xs text-[#9bb0bd]">So&apos;z tartibi va tarjima mashqlari.</p>
              <button
                onClick={() => openPractice('vocab')}
                className="w-full py-2.5 rounded-xl bg-[#58cc02] shadow-[0_4px_0_#46a302] text-slate-950 font-black text-xs transition-transform active:translate-y-0.5"
              >
                Lug&apos;at sprinti (+25 XP)
              </button>
            </div>
          </section>
        )}

        {/* ==================== QUESTS TAB ==================== */}
        {state.activeTab === 'quests' && (
          <section className="p-3.5 space-y-3 lingo-pop">
            <div className="bg-gradient-to-r from-[#2b1c40] to-[#131f24] border border-[#ce82ff] rounded-2xl p-4">
              <h2 className="text-base font-black">🎯 Kundalik vazifalar</h2>
              <p className="text-xs text-[#9bb0bd]">Vazifalarni bajarib 💎 va ⚡ oling</p>
            </div>

            {state.quests.map((q) => {
              const pct = Math.min(100, Math.round((q.progress / q.target) * 100));
              const ready = q.progress >= q.target && !q.claimed;
              return (
                <div key={q.id} className="bg-[#131f24] border border-[#273b46] rounded-2xl p-3.5 shadow-[0_4px_0_#273b46] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-sm">{q.title}</span>
                    <span className="text-xs font-extrabold text-sky-300">+{q.rewardGems} 💎</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[#1b2a32] overflow-hidden">
                    <div className="h-full bg-[#1cb0f6] transition-all duration-500" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#9bb0bd] font-bold">
                      {Math.min(q.progress, q.target)} / {q.target}
                    </span>
                    {q.claimed ? (
                      <span className="text-[#89e219] font-black">✓ OLINDI</span>
                    ) : ready ? (
                      <button
                        onClick={() =>
                          setState((p) => ({
                            ...p,
                            user: { ...p.user, gems: p.user.gems + q.rewardGems },
                            quests: p.quests.map((item) => (item.id === q.id ? { ...item, claimed: true } : item)),
                          }))
                        }
                        className="px-3 py-1.5 rounded-xl bg-[#ffc800] text-slate-950 font-black"
                      >
                        OLISH +{q.rewardGems} 💎
                      </button>
                    ) : (
                      <button
                        onClick={() =>
                          setState((p) => ({
                            ...p,
                            user: { ...p.user, xp: p.user.xp + 10 },
                            quests: p.quests.map((item) =>
                              item.id === q.id ? { ...item, progress: Math.min(item.target, item.progress + 1) } : item
                            ),
                          }))
                        }
                        className="px-2.5 py-1 rounded-xl bg-[#1b2a32] border border-[#37505e] font-extrabold"
                      >
                        +1 Bajardim
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {/* ==================== LEAGUE TAB ==================== */}
        {state.activeTab === 'league' && (
          <section className="p-3.5 space-y-3 lingo-pop">
            <div className="bg-gradient-to-b from-[#261438] to-[#131f24] border border-[#ce82ff] rounded-2xl p-4 text-center">
              <div className="text-3xl mb-1 animate-bounce">🛡️</div>
              <h2 className="text-lg font-black text-[#ce82ff]">{state.user.league} liga</h2>
              <p className="text-xs text-[#9bb0bd]">Haftalik reyting jadvali</p>
            </div>

            <div className="bg-[#131f24] border border-[#273b46] rounded-2xl p-2 space-y-1">
              {sortedLeague.map((item, idx) => (
                <div
                  key={item.name}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl ${
                    item.isUser ? 'bg-sky-500/15 border border-sky-400' : 'border-b border-[#273b46]/50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 font-black text-sm">
                      {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}
                    </span>
                    <span className="text-xl">{item.avatar}</span>
                    <span className="font-extrabold text-sm">{item.name}</span>
                  </div>
                  <span className="text-xs font-black text-[#ffc800]">{item.xp} XP</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ==================== SHOP TAB ==================== */}
        {state.activeTab === 'shop' && (
          <section className="p-3.5 space-y-3 lingo-pop">
            <div className="bg-[#131f24] border border-[#ff86d0] rounded-2xl p-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-black">💎 Do&apos;kon</h2>
                <p className="text-xs text-[#9bb0bd]">Bepul kristallar evaziga bonuslar oling</p>
              </div>
              <div className="bg-[#1b2a32] px-3 py-1.5 rounded-xl font-black text-sm text-[#ff86d0]">
                💎 {state.user.gems}
              </div>
            </div>

            {SHOP_ITEMS.map((item) => {
              const owned = state.shopOwned.includes(item.id);
              return (
                <div key={item.id} className="bg-[#131f24] border border-[#273b46] rounded-2xl p-3.5 shadow-[0_4px_0_#273b46] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{item.icon}</span>
                    <div>
                      <div className="font-black text-sm">{item.title}</div>
                      <div className="text-xs text-[#9bb0bd]">{item.desc}</div>
                    </div>
                  </div>
                  {owned ? (
                    <span className="text-xs font-black text-[#89e219]">FAOL</span>
                  ) : (
                    <button
                      onClick={() => buyShopItem(item)}
                      className="px-3 py-2 rounded-xl bg-[#1cb0f6] shadow-[0_4px_0_#1486bd] text-slate-950 font-black text-xs whitespace-nowrap transition-transform active:translate-y-0.5"
                    >
                      {item.cost} 💎
                    </button>
                  )}
                </div>
              );
            })}
          </section>
        )}

        {/* ==================== SOUNDS TAB ==================== */}
        {state.activeTab === 'sounds' && (
          <section className="p-3.5 space-y-3 lingo-pop">
            <div className="bg-[#131f24] border border-[#1cb0f6] rounded-2xl p-4 space-y-2.5">
              <h2 className="text-base font-black">🔊 Ovozlar va talaffuz</h2>
              <p className="text-xs text-[#9bb0bd]">Gaplarni eshitib talaffuzni mashq qiling</p>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setState((p) => ({ ...p, settings: { ...p.settings, speechRate: 0.75 } }));
                    notify('🔊 0.75x sekin tezlik');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[#1b2a32] border border-[#37505e] text-xs font-extrabold"
                >
                  0.75x Sekin
                </button>
                <button
                  onClick={() => {
                    setState((p) => ({ ...p, settings: { ...p.settings, speechRate: 1.0 } }));
                    notify('🔊 1.0x tabiiy tezlik');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[#1cb0f6] text-slate-950 text-xs font-black"
                >
                  1.0x Tabiiy
                </button>
              </div>
            </div>

            {SOUND_PHRASES.map((p) => (
              <div key={p.en} className="bg-[#131f24] border border-[#273b46] rounded-2xl p-3.5 shadow-[0_4px_0_#273b46] flex items-center justify-between gap-2">
                <div>
                  <div className="font-black text-sm">{p.en}</div>
                  <div className="text-xs text-sky-300 font-semibold">{p.ipa}</div>
                  <div className="text-xs text-[#9bb0bd] mt-0.5">{p.uz}</div>
                </div>
                <button
                  onClick={() => {
                    speak(p.en);
                    setState((prev) => ({
                      ...prev,
                      quests: prev.quests.map((q) =>
                        q.id === 'quest_sound' ? { ...q, progress: Math.min(q.target, q.progress + 1) } : q
                      ),
                    }));
                  }}
                  className="px-3.5 py-2.5 rounded-xl bg-[#58cc02] shadow-[0_4px_0_#46a302] text-slate-950 font-black text-xs transition-transform active:scale-95"
                >
                  🔊
                </button>
              </div>
            ))}
          </section>
        )}

        {/* ==================== VIDEO CALL TAB ==================== */}
        {state.activeTab === 'videocall' && (
          <section className="p-3.5 space-y-3 lingo-pop">
            <div className="bg-gradient-to-b from-[#1f3a4d] to-[#0e1922] border-2 border-[#37505e] rounded-3xl p-4 text-center space-y-3">
              <div className="text-xs font-black text-sky-300 animate-pulse">● JONLI VIDEO SUHBAT • LINGOMAN TUTOR</div>
              <div className="flex justify-center">
                <LingomanMascot size={86} mood="wink" />
              </div>
              <div className="bg-[#1b2a32] border border-[#37505e] rounded-2xl p-3 text-left flex items-center justify-between gap-2">
                <span className="text-sm font-extrabold">&quot;{activeCall.tutorEn}&quot;</span>
                <button
                  onClick={() => speak(activeCall.tutorEn)}
                  className="px-2.5 py-1.5 rounded-xl bg-[#1cb0f6] text-slate-950 font-black text-xs"
                >
                  🔊
                </button>
              </div>
              <div className="text-xs text-sky-300 font-bold">Tarjima: &quot;{activeCall.tutorUz}&quot;</div>
            </div>

            <div className="bg-[#131f24] border border-[#273b46] rounded-2xl p-3.5 space-y-2">
              <div className="font-black text-sm">Javob tanlang:</div>
              {activeCall.choices.map((ch) => (
                <button
                  key={ch}
                  onClick={() => handleCallAnswer(ch)}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl bg-[#1b2a32] border border-[#273b46] text-xs font-extrabold flex items-center justify-between transition-transform active:scale-[0.99]"
                >
                  <span>{ch}</span>
                  <span>💬</span>
                </button>
              ))}
              <div className="flex gap-2 pt-1">
                <input
                  value={customReplyText}
                  onChange={(e) => setCustomReplyText(e.target.value)}
                  placeholder="Inglizcha javob yozing..."
                  className="flex-1 bg-[#1b2a32] border border-[#37505e] rounded-xl px-3 py-2 text-xs text-white"
                />
                <button
                  onClick={() => handleCallAnswer(customReplyText)}
                  className="px-4 py-2 rounded-xl bg-[#58cc02] text-slate-950 font-black text-xs"
                >
                  Yuborish
                </button>
              </div>
            </div>
          </section>
        )}

        {/* ==================== PROFILE TAB ==================== */}
        {state.activeTab === 'profile' && (
          <div className="lingo-pop">
            <div className="bg-gradient-to-br from-[#1565c0] to-[#1cb0f6] p-4 rounded-b-3xl text-white">
              <div className="flex items-center justify-between mb-3">
                <button onClick={() => switchTab('learn')} className="w-9 h-9 rounded-xl bg-black/25 font-black">
                  ✕
                </button>
                <strong className="text-base">{state.user.name}</strong>
                <button onClick={() => switchTab('settings')} className="w-9 h-9 rounded-xl bg-black/25 font-black">
                  ⚙️
                </button>
              </div>

              <div className="flex items-center gap-3.5">
                <div className="w-16 h-16 rounded-2xl bg-slate-900/70 border-2 border-white/40 flex items-center justify-center text-3xl">
                  😎
                </div>
                <div>
                  <div className="text-xl font-black">{state.user.name}</div>
                  <div className="text-xs font-extrabold opacity-90">
                    {state.user.handle} • LINGOUZ&apos;DA {state.user.sinceYear}-YILDAN BERI
                  </div>
                  <div className="flex gap-3 mt-1.5 text-xs font-extrabold">
                    <span>🇺🇸 {state.user.coursesCountLabel} Kurslar</span>
                    <span>{state.user.following} Obunalar</span>
                    <span>{state.user.followers} Obunachilar</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2 mt-3.5">
                <button
                  onClick={() => {
                    setFriendNameInput('');
                    setDialogData({
                      title: "👤+ Do'st qo'shish",
                      content: (
                        <div className="space-y-3">
                          <input
                            value={friendNameInput}
                            onChange={(e) => setFriendNameInput(e.target.value)}
                            placeholder="Do'st ismini kiriting..."
                            className="w-full bg-[#1b2a32] border border-[#37505e] rounded-xl px-3 py-2 text-sm text-white"
                          />
                          <button
                            onClick={() => {
                              if (!friendNameInput.trim()) return;
                              setState((p) => {
                                const nextFriends = [...p.user.friends];
                                const emptyIdx = nextFriends.findIndex((x) => !x);
                                if (emptyIdx >= 0) nextFriends[emptyIdx] = friendNameInput.trim();
                                else nextFriends.push(friendNameInput.trim());
                                return {
                                  ...p,
                                  user: { ...p.user, friends: nextFriends, following: p.user.following + 1 },
                                };
                              });
                              setDialogData(null);
                              notify(`✓ ${friendNameInput.trim()} qo'shildi`);
                            }}
                            className="w-full py-2.5 rounded-xl bg-[#1cb0f6] text-slate-950 font-black text-xs"
                          >
                            Qo&apos;shish
                          </button>
                        </div>
                      ),
                    });
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-black/55 border border-white/25 font-black text-xs"
                >
                  👤+ DO&apos;STLAR QO&apos;SHISH
                </button>
                <button
                  onClick={() =>
                    setDialogData({
                      title: '⊞ Profil QR kodi',
                      content: (
                        <div className="text-center py-2">
                          <div className="text-5xl">▦</div>
                          <div className="font-black mt-2">{state.user.name} ({state.user.handle})</div>
                          <div className="text-xs text-[#9bb0bd]">lingo-uz.vercel.app</div>
                        </div>
                      ),
                    })
                  }
                  className="w-11 rounded-xl bg-black/35 border border-white/25 font-black"
                >
                  ⊞
                </button>
              </div>
            </div>

            <div className="p-3.5 space-y-3">
              <div className="bg-[#131f24] border border-[#1cb0f6] rounded-2xl p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-black text-sm">Profilingizni to&apos;ldiring!</div>
                    <div className="text-[11px] font-black text-sky-400">
                      {state.user.profileStepDone ? "PROFIL TO'LIQ ✓" : '1 QADAM QOLDI'}
                    </div>
                  </div>
                  <span className="text-2xl">🦉</span>
                </div>
                <button
                  onClick={() => {
                    setProfNameInput(state.user.name);
                    setProfBioInput(state.user.bio);
                    setDialogData({
                      title: "Profilni to'ldirish",
                      content: (
                        <div className="space-y-3">
                          <input
                            value={profNameInput}
                            onChange={(e) => setProfNameInput(e.target.value)}
                            className="w-full bg-[#1b2a32] border border-[#37505e] rounded-xl px-3 py-2 text-sm text-white"
                          />
                          <input
                            value={profBioInput}
                            onChange={(e) => setProfBioInput(e.target.value)}
                            className="w-full bg-[#1b2a32] border border-[#37505e] rounded-xl px-3 py-2 text-sm text-white"
                          />
                          <button
                            onClick={() => {
                              setState((p) => ({
                                ...p,
                                user: {
                                  ...p.user,
                                  name: profNameInput.trim() || p.user.name,
                                  bio: profBioInput.trim() || p.user.bio,
                                  profileStepDone: true,
                                  gems: p.user.gems + 10,
                                },
                              }));
                              setDialogData(null);
                              notify('🎉 Profil saqlandi (+10 💎)');
                            }}
                            className="w-full py-2.5 rounded-xl bg-[#58cc02] text-slate-950 font-black text-xs"
                          >
                            SAQLASH
                          </button>
                        </div>
                      ),
                    });
                  }}
                  className="w-full py-2.5 rounded-xl bg-[#1cb0f6] shadow-[0_4px_0_#1486bd] text-slate-950 font-black text-xs"
                >
                  DAVOM ETISH
                </button>
              </div>

              <div className="bg-[#131f24] border border-[#273b46] rounded-2xl p-3.5">
                <div className="font-black text-sm mb-2.5">Umumiy ko&apos;rsatkichlar</div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="bg-[#1b2a32] border border-[#273b46] rounded-xl p-3 flex items-center gap-2.5">
                    <span className="text-xl">🔥</span>
                    <div>
                      <div className="font-black text-sm">{state.user.streakDays}</div>
                      <div className="text-[11px] text-[#9bb0bd]">Kunlik seriya</div>
                    </div>
                  </div>
                  <div className="bg-[#1b2a32] border border-[#273b46] rounded-xl p-3 flex items-center gap-2.5">
                    <span className="text-xl">⚡</span>
                    <div>
                      <div className="font-black text-sm">{state.user.xp}</div>
                      <div className="text-[11px] text-[#9bb0bd]">Umumiy XP</div>
                    </div>
                  </div>
                  <div className="bg-[#1b2a32] border border-[#273b46] rounded-xl p-3 flex items-center gap-2.5">
                    <span className="text-xl">🛡️</span>
                    <div>
                      <div className="font-black text-sm text-[#ce82ff]">{state.user.league}</div>
                      <div className="text-[11px] text-[#9bb0bd]">Joriy liga</div>
                    </div>
                  </div>
                  <div className="bg-[#1b2a32] border border-[#273b46] rounded-xl p-3 flex items-center gap-2.5">
                    <span className="text-xl">🇺🇸</span>
                    <div>
                      <div className="font-black text-sm">{state.user.levelCrown}</div>
                      <div className="text-[11px] text-[#9bb0bd]">Bosqich</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-[#131f24] border border-[#273b46] rounded-2xl p-3.5">
                <div className="font-black text-sm mb-2">Do&apos;stona musobaqalar</div>
                <div className="flex items-center justify-between gap-2">
                  {state.user.friends.map((f, idx) => (
                    <button
                      key={idx}
                      onClick={() => (f ? notify(`Do'st: ${f}`) : switchTab('profile'))}
                      className={`w-12 h-12 rounded-full flex items-center justify-center font-black text-xs ${
                        f
                          ? 'bg-sky-500/20 border-2 border-sky-400 text-white'
                          : 'bg-[#1b2a32] border-2 border-dashed border-[#37505e] text-[#9bb0bd] text-lg'
                      }`}
                    >
                      {f ? f.slice(0, 2).toUpperCase() : '+'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-[#131f24] border border-[#273b46] rounded-2xl p-3.5">
                <div className="font-black text-sm mb-2.5">Medallar</div>
                <div className="grid grid-cols-4 gap-2 text-center">
                  {state.medals.map((m) => (
                    <div
                      key={m.id}
                      onClick={() => notify(`${m.title}: ${m.desc}`)}
                      className={`bg-[#1b2a32] border border-[#273b46] rounded-xl p-2 cursor-pointer ${
                        m.unlocked ? '' : 'opacity-45'
                      }`}
                    >
                      <div className="text-2xl">{m.emoji}</div>
                      <div className="text-[10px] font-bold leading-tight mt-1">{m.title}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-[#131f24] border border-[#273b46] rounded-2xl p-3.5">
                <div className="font-black text-sm mb-2.5">Yutuqlar</div>
                <div className="grid grid-cols-4 gap-2 text-center">
                  {state.achievements.map((a) => (
                    <div
                      key={a.id}
                      onClick={() => notify(`${a.title} (${a.badgeText})`)}
                      className="bg-[#1b2a32] border border-[#273b46] rounded-xl p-2 cursor-pointer"
                    >
                      <div className="text-xl">{a.emoji}</div>
                      <div className="text-xs font-black text-[#ffc800] mt-1">{a.badgeText}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== SETTINGS TAB ==================== */}
        {state.activeTab === 'settings' && (
          <section className="p-3.5 space-y-3 lingo-pop">
            <div className="flex items-center justify-between">
              <button
                onClick={() => switchTab('profile')}
                className="px-3 py-1.5 rounded-xl bg-[#1b2a32] border border-[#37505e] text-xs font-extrabold"
              >
                ← Profil
              </button>
              <h2 className="text-base font-black">Sozlamalar</h2>
              <button
                onClick={() => switchTab('learn')}
                className="px-3 py-1.5 rounded-xl bg-[#58cc02] text-slate-950 text-xs font-black"
              >
                TAYYOR
              </button>
            </div>

            <div className="text-[11px] font-black uppercase text-[#9bb0bd] px-1">Akkaunt</div>
            <div className="bg-[#131f24] border border-[#273b46] rounded-2xl divide-y divide-[#273b46]">
              {[
                ['params', '⚙️ Parametrlar'],
                ['profile', '👤 Profil'],
                ['notifications', '🔔 Bildirishnomalar'],
                ['linkedin', '💼 LinkedIn bahosi'],
                ['schools', '🏫 LingoUz for Schools'],
                ['privacy', '🔒 Maxfiylik'],
              ].map(([k, lbl]) => (
                <button
                  key={k}
                  onClick={() => openSettingDetail(k)}
                  className="w-full px-4 py-3.5 flex items-center justify-between text-sm font-extrabold text-left"
                >
                  <span>{lbl}</span>
                  <span>&gt;</span>
                </button>
              ))}
            </div>

            <div className="bg-[#131f24] border border-[#58cc02]/50 rounded-2xl px-4 py-3 flex items-center justify-between text-xs font-extrabold text-[#89e219]">
              <span>✓ LingoUz {state.settings.accessMode}</span>
              <span>BARCHA DARSLAR OCHIQ</span>
            </div>

            <div className="text-[11px] font-black uppercase text-[#9bb0bd] px-1">Qo&apos;llab-quvvatlash</div>
            <div className="bg-[#131f24] border border-[#273b46] rounded-2xl divide-y divide-[#273b46]">
              <button
                onClick={() => openSettingDetail('help')}
                className="w-full px-4 py-3.5 flex items-center justify-between text-sm font-extrabold text-left"
              >
                <span>❓ Ma&apos;lumot markazi</span>
                <span>&gt;</span>
              </button>
              <button
                onClick={() => openSettingDetail('feedback')}
                className="w-full px-4 py-3.5 flex items-center justify-between text-sm font-extrabold text-left"
              >
                <span>💬 Fikr-mulohaza yuborish</span>
                <span>&gt;</span>
              </button>
            </div>

            <button
              onClick={() => {
                switchTab('learn');
                notify('Akkauntdan chiqildi');
              }}
              className="w-full py-3 rounded-xl bg-[#ff4b4b] shadow-[0_4px_0_#c93232] text-white font-black text-sm"
            >
              CHIQISH
            </button>

            <div className="flex flex-wrap justify-center gap-4 pt-2 pb-4 text-[11px] font-black text-[#1cb0f6]">
              <button onClick={() => notify('LingoUz foydalanish shartlari')}>SHARTLAR</button>
              <button onClick={() => notify('LingoUz maxfiylik siyosati')}>MAXFIYLIK SIYOSATI</button>
              <button onClick={() => notify('LingoUz • Lingoman • Fury')}>MINNATDORCHILIK</button>
            </div>
          </section>
        )}

        {/* ==================== MORE POPOVER SHEET ==================== */}
        {moreOpen && (
          <div
            onClick={() => setMoreOpen(false)}
            className="fixed inset-0 z-[65] bg-black/70 backdrop-blur-xs flex items-end justify-center"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[520px] bg-[#131f24] border-t-2 border-[#37505e] rounded-t-3xl p-4 pb-7 space-y-2 lingo-pop"
            >
              <div className="w-10 h-1 rounded-full bg-[#37505e] mx-auto mb-2" />
              {[
                ['shop', '💎', "Do'kon", false],
                ['sounds', '👄', 'Ovozlar', false],
                ['videocall', '🎥', "Videoqo'ng'iroq", true],
                ['practice', '🏋️', 'Mashq markazi', false],
                ['settings', '⚙️', 'Sozlamalar', false],
              ].map(([viewKey, ico, title, dot]) => (
                <button
                  key={String(viewKey)}
                  onClick={() => switchTab(String(viewKey))}
                  className="w-full bg-[#1b2a32] border border-[#273b46] rounded-xl px-4 py-3 flex items-center justify-between font-extrabold text-sm"
                >
                  <span className="flex items-center gap-3">
                    <span className="text-lg">{ico}</span>
                    <span>{title}</span>
                    {dot && <span className="w-2 h-2 rounded-full bg-[#ff4b4b]" />}
                  </span>
                  <span>&gt;</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ==================== BOTTOM 6-ICON NAVIGATION ==================== */}
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[520px] h-[68px] bg-[#131f24]/95 backdrop-blur-md border-t-2 border-[#273b46] grid grid-cols-6 items-center z-50 px-1">
          {[
            ['learn', '🏠', 'Dars', false],
            ['modules', '🧭', 'Modullar', false],
            ['practice', '🏋️', 'Mashq', false],
            ['league', '🏆', 'Liga', true],
            ['profile', '👤', 'Profil', false],
          ].map(([key, icon, label, dot]) => {
            const active = state.activeTab === key;
            return (
              <button
                key={String(key)}
                onClick={() => switchTab(String(key))}
                className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl relative transition-transform active:scale-95 ${
                  active ? 'text-[#89e219] bg-[#58cc02]/10' : 'text-[#6c828f]'
                }`}
              >
                <span className="text-xl leading-none">{icon}</span>
                <span className="text-[9px] font-extrabold">{label}</span>
                {dot && <span className="w-2 h-2 rounded-full bg-[#ff4b4b] absolute top-1.5 right-3" />}
              </button>
            );
          })}

          <button
            onClick={() => setMoreOpen((v) => !v)}
            className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl relative transition-transform active:scale-95 ${
              ['shop', 'sounds', 'videocall', 'settings'].includes(state.activeTab) || moreOpen
                ? 'text-[#89e219] bg-[#58cc02]/10'
                : 'text-[#6c828f]'
            }`}
          >
            <span className="text-xl leading-none">💬</span>
            <span className="text-[9px] font-extrabold">Yana</span>
            <span className="w-2 h-2 rounded-full bg-[#ff4b4b] absolute top-1.5 right-3" />
          </button>
        </nav>

        {/* ==================== LESSON PLAYER MODAL ==================== */}
        {lessonState && lessonState.open && currentQuestion && (
          <div className="fixed inset-0 z-[80] max-w-[520px] mx-auto bg-[#0b1218] flex flex-col lingo-pop">
            <div className="p-3.5 border-b border-[#273b46] flex items-center gap-3">
              <button
                onClick={() => setLessonState(null)}
                className="w-9 h-9 rounded-xl bg-[#1b2a32] font-black"
              >
                ✕
              </button>
              <div className="flex-1 h-3.5 rounded-full bg-[#1b2a32] overflow-hidden">
                <div
                  className="h-full bg-[#58cc02] transition-all duration-300"
                  style={{ width: `${Math.round(((lessonState.idx + 0.3) / lessonState.questionIds.length) * 100)}%` }}
                />
              </div>
              <span className="text-xs font-black text-rose-400">❤️ {state.user.hearts}</span>
            </div>

            <div className={`flex-1 overflow-y-auto p-4 space-y-4 ${shakeAnswer ? 'lingo-shake' : ''}`}>
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-black text-[#89e219] uppercase">
                  {lessonState.title} • Savol {lessonState.idx + 1}/{lessonState.questionIds.length}
                </div>
                {currentQuestion.hint && !lessonState.checked && (
                  <button
                    onClick={() => setShowHint((h) => !h)}
                    className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-400/40 text-amber-300 text-[11px] font-black"
                  >
                    💡 Maslahat
                  </button>
                )}
              </div>

              {showHint && currentQuestion.hint && !lessonState.checked && (
                <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-400/30 text-amber-200 text-xs font-bold lingo-pop">
                  💡 {currentQuestion.hint}
                </div>
              )}

              <div className="text-lg font-black">{currentQuestion.prompt}</div>

              <div className="bg-[#131f24] border border-[#273b46] rounded-2xl p-3.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <LingomanMascot
                    size={48}
                    mood={lessonState.checked ? (lessonState.isCorrect ? 'wink' : 'oops') : 'happy'}
                  />
                  <span className="font-extrabold text-sm">{currentQuestion.sourceText}</span>
                </div>
                <button
                  onClick={() => speak(currentQuestion.audioText)}
                  className="px-3 py-2 rounded-xl bg-[#1cb0f6] text-slate-950 font-black text-xs transition-transform active:scale-95"
                >
                  🔊
                </button>
              </div>

              {currentQuestion.type === 'words' && currentQuestion.bank ? (
                <>
                  <div className="min-h-[54px] bg-[#131f24] border-2 border-dashed border-[#37505e] rounded-2xl p-2.5 flex flex-wrap gap-2">
                    {lessonState.pickedWords.map((w, idx) => (
                      <button
                        key={`${w}-${idx}`}
                        onClick={() => {
                          if (lessonState.checked) return;
                          const copy = [...lessonState.pickedWords];
                          copy.splice(idx, 1);
                          setLessonState({ ...lessonState, pickedWords: copy });
                        }}
                        className="px-3 py-1.5 rounded-xl bg-sky-500/20 border-2 border-sky-400 font-extrabold text-xs lingo-pop"
                      >
                        {w}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {currentQuestion.bank.map((w) => {
                      const usedCount = lessonState.pickedWords.filter((x) => x === w).length;
                      const availCount = currentQuestion.bank!.filter((x) => x === w).length;
                      const disabled = usedCount >= availCount || lessonState.checked;
                      return (
                        <button
                          key={w}
                          disabled={disabled}
                          onClick={() =>
                            setLessonState({
                              ...lessonState,
                              pickedWords: [...lessonState.pickedWords, w],
                            })
                          }
                          className={`px-3 py-2 rounded-xl bg-[#1b2a32] border-2 border-[#37505e] font-extrabold text-xs transition-transform active:scale-95 ${
                            disabled ? 'opacity-30' : ''
                          }`}
                        >
                          {w}
                        </button>
                      );
                    })}
                  </div>
                </>
              ) : (
                <div className="space-y-2.5">
                  {(currentQuestion.options || []).map((opt, idx) => (
                    <button
                      key={opt}
                      onClick={() => {
                        if (!lessonState.checked) {
                          setLessonState({ ...lessonState, pickedOption: idx });
                        }
                      }}
                      className={`w-full text-left px-4 py-3 rounded-xl border-2 font-extrabold text-sm flex items-center justify-between transition-transform active:scale-[0.99] ${
                        lessonState.pickedOption === idx
                          ? 'bg-sky-500/15 border-sky-400'
                          : 'bg-[#131f24] border-[#273b46]'
                      }`}
                    >
                      <span>{opt}</span>
                      <span>{lessonState.pickedOption === idx ? '●' : '○'}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="p-4 border-t-2 border-[#273b46] bg-[#131f24]">
              {lessonState.checked && (
                <div
                  className={`mb-3 p-3 rounded-xl border font-extrabold text-xs lingo-pop ${
                    lessonState.isCorrect
                      ? 'bg-lime-500/15 border-[#58cc02] text-[#b7ff7a]'
                      : 'bg-rose-500/15 border-[#ff4b4b] text-rose-200'
                  }`}
                >
                  {lessonState.isCorrect
                    ? "✅ Ajoyib! To'g'ri javob (+10 XP)"
                    : `❌ To'g'ri javob: ${
                        currentQuestion.type === 'words'
                          ? (currentQuestion.answer || []).join(' ')
                          : (currentQuestion.options || [])[currentQuestion.answerIndex || 0]
                      }`}
                </div>
              )}
              {!lessonState.checked ? (
                <button
                  onClick={checkCurrentQuestion}
                  className="w-full py-3 rounded-xl bg-[#58cc02] shadow-[0_4px_0_#46a302] text-slate-950 font-black text-sm transition-transform active:translate-y-0.5"
                >
                  TEKSHIRISH
                </button>
              ) : (
                <button
                  onClick={nextLessonStep}
                  className={`w-full py-3 rounded-xl font-black text-sm transition-transform active:translate-y-0.5 ${
                    lessonState.isCorrect
                      ? 'bg-[#58cc02] shadow-[0_4px_0_#46a302] text-slate-950'
                      : 'bg-[#ff4b4b] shadow-[0_4px_0_#c93232] text-white'
                  }`}
                >
                  DAVOM ETISH
                </button>
              )}
            </div>
          </div>
        )}

        {/* ==================== DIALOG MODAL ==================== */}
        {dialogData && (
          <div
            onClick={() => setDialogData(null)}
            className="fixed inset-0 z-[90] bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[420px] bg-[#131f24] border-2 border-[#37505e] rounded-3xl p-4 space-y-3 lingo-pop"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-black text-base">{dialogData.title}</h3>
                <button
                  onClick={() => setDialogData(null)}
                  className="w-8 h-8 rounded-xl bg-[#1b2a32] font-black"
                >
                  ✕
                </button>
              </div>
              {dialogData.content}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
