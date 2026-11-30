import { describe, expect, it } from 'vitest';
import {
  computeLeagueStandings,
  computeStreakOnCompletion,
  generateSimulatedLeagueUsers,
  useAppStore,
} from '../../store/useAppStore';
import {
  calculateDecayedStrength,
  ENERGY_MAX,
  ENERGY_REGEN_MS,
  reconcileRegenCounter,
} from '../timeEngine';
import { checkTypedAnswer } from '../answerCheck';
import { evaluateMathExpression } from '../../features/math/mathParser';
import {
  applyMoveUci,
  getGameStatus,
  getLegalMoves,
  INITIAL_CHESS_FEN,
  parseFen,
} from '../../features/chess/chessEngine';
import { CHESS_PUZZLES } from '../../features/chess/chessPuzzles';
import { ENGLISH_SECTIONS, getAllEnglishExercises } from '../../data/english';

describe('Streak & Time Engine', () => {
  it('starts streak at 1 on first completion', () => {
    const res = computeStreakOnCompletion({
      streak: 0,
      lastActiveDate: null,
      today: '2026-03-10',
      streakFreezes: 1,
      frozenDates: [],
    });
    expect(res.newStreak).toBe(1);
    expect(res.showStreakScreen).toBe(true);
    expect(res.usedFreeze).toBe(false);
  });

  it('keeps same streak when completing another lesson on the same day', () => {
    const res = computeStreakOnCompletion({
      streak: 5,
      lastActiveDate: '2026-03-10',
      today: '2026-03-10',
      streakFreezes: 1,
      frozenDates: [],
    });
    expect(res.newStreak).toBe(5);
    expect(res.showStreakScreen).toBe(false);
  });

  it('increments streak on consecutive day', () => {
    const res = computeStreakOnCompletion({
      streak: 5,
      lastActiveDate: '2026-03-10',
      today: '2026-03-11',
      streakFreezes: 1,
      frozenDates: [],
    });
    expect(res.newStreak).toBe(6);
    expect(res.showStreakScreen).toBe(true);
  });

  it('consumes a streak freeze when missing exactly 1 day', () => {
    const res = computeStreakOnCompletion({
      streak: 7,
      lastActiveDate: '2026-03-10',
      today: '2026-03-12',
      streakFreezes: 1,
      frozenDates: [],
    });
    expect(res.newStreak).toBe(8);
    expect(res.usedFreeze).toBe(true);
    expect(res.newFreezes).toBe(0);
    expect(res.newFrozenDates).toContain('2026-03-11');
  });

  it('resets streak to 1 and records brokenPrevStreak when missing 2+ days without freeze protection', () => {
    const res = computeStreakOnCompletion({
      streak: 12,
      lastActiveDate: '2026-03-10',
      today: '2026-03-13',
      streakFreezes: 2,
      frozenDates: [],
    });
    expect(res.newStreak).toBe(1);
    expect(res.brokenPrevStreak).toBe(12);
  });

  it('reconciles energy regeneration accurately over elapsed intervals', () => {
    const base = 1_000_000;
    const res = reconcileRegenCounter(
      20,
      ENERGY_MAX,
      base + ENERGY_REGEN_MS,
      ENERGY_REGEN_MS,
      base + ENERGY_REGEN_MS * 3 + 5000
    );
    expect(res.value).toBe(23);
    expect(res.nextTimestamp).not.toBeNull();

    const capped = reconcileRegenCounter(
      24,
      ENERGY_MAX,
      base + ENERGY_REGEN_MS,
      ENERGY_REGEN_MS,
      base + ENERGY_REGEN_MS * 5
    );
    expect(capped.value).toBe(ENERGY_MAX);
    expect(capped.nextTimestamp).toBeNull();
  });

  it('decays word strength smoothly over days with a 15% floor', () => {
    const now = Date.now();
    const after5Days = calculateDecayedStrength(100, now - 5 * 86_400_000, now);
    expect(after5Days).toBe(60);
    const after20Days = calculateDecayedStrength(100, now - 20 * 86_400_000, now);
    expect(after20Days).toBe(15);
  });
});

describe('League Standings & Answer Checking', () => {
  it('generates simulated league users strictly sorted descending by weeklyXp', () => {
    for (let tier = 0; tier < 10; tier++) {
      const sim = generateSimulatedLeagueUsers(tier);
      for (let i = 1; i < sim.length; i++) {
        expect(sim[i - 1].weeklyXp).toBeGreaterThanOrEqual(sim[i].weeklyXp);
      }
    }
  });

  it('sorts league standings descending and computes user rank', () => {
    const sim = generateSimulatedLeagueUsers(0);
    const { list, rank } = computeLeagueStandings(sim, {
      id: 'me',
      name: 'Test User',
      avatarEmoji: '🦉',
      avatarBg: '#BBF7D0',
      weeklyXp: 99999,
    });
    expect(list.length).toBe(31);
    expect(rank).toBe(1);
    expect(list[0].isCurrentUser).toBe(true);
    for (let i = 1; i < list.length; i++) {
      expect(list[i - 1].weeklyXp).toBeGreaterThanOrEqual(list[i].weeklyXp);
    }
  });

  it('handles exact matches, punctuation/casing insensitivity, typo tolerance, and rejections', () => {
    expect(checkTypedAnswer('Good morning!', ['good morning']).isCorrect).toBe(true);
    expect(checkTypedAnswer('good morning', ['good morning']).isTypo).toBe(false);

    const typo = checkTypedAnswer('mornng', ['morning']);
    expect(typo.isCorrect).toBe(true);
    expect(typo.isTypo).toBe(true);

    const wrong = checkTypedAnswer('elephant', ['morning']);
    expect(wrong.isCorrect).toBe(false);
  });
});

describe('JSON Backup Export & Import', () => {
  it('exports and imports all 16 backup fields accurately', () => {
    useAppStore.getState().resetAllProgress();
    const payload = {
      user: {
        id: 'u-backup-1',
        nickname: 'Dilshodbek',
        email: 'dilshod@example.uz',
        isGuest: false,
        avatarEmoji: '🦁',
        avatarBg: '#FEF08A',
        isSuper: true,
        createdAt: 1700000000000,
      },
      xp: 420,
      gems: 310,
      streak: 14,
      words: [
        {
          id: 'w-1',
          term: 'Apple',
          translationUz: 'Olma',
          strength: 95,
          lastReviewedAt: 1700000000000,
          courseId: 'en',
        },
      ],
      mistakes: [
        {
          id: 'm-1',
          exerciseId: 'ex-1',
          courseId: 'en',
          promptUz: 'Tarjima qiling',
          questionText: 'Book',
          correctAnswer: 'Kitob',
          createdAt: 1700000000000,
        },
      ],
      quests: [
        {
          id: 'q-1',
          titleUz: '50 XP',
          descriptionUz: 'Sinov',
          type: 'xp',
          target: 50,
          progress: 50,
          rewardGems: 25,
          claimed: true,
        },
      ],
      courseProgress: {
        en: {
          xp: 420,
          completedStages: { 'sec-01-n1': 3 },
          unlockedNodes: ['sec-01-n1', 'sec-01-n2'],
          claimedChests: ['chest-1'],
          completedStories: ['story-1'],
          crowns: 3,
        },
      },
      mathCompletedUnits: ['math-u1', 'math-u2'],
      chessSolvedPuzzles: ['cp-1'],
      musicCompletedUnits: ['music-u1'],
      completedStories: ['story-1'],
      claimedChests: ['chest-1'],
      ownedOutfits: ['none', 'crown'],
      equippedOutfit: 'crown',
      aiLessonCache: {
        'es-Test': { id: 'ai-1', titleUz: 'Test', courseId: 'es', exercises: [] },
      },
    };

    const res = useAppStore.getState().importBackupData(JSON.stringify(payload));
    expect(res.ok).toBe(true);

    const exported = useAppStore.getState().exportBackupData();
    expect((exported.user as { nickname: string }).nickname).toBe('Dilshodbek');
    expect(exported.xp).toBe(420);
    expect(exported.gems).toBe(310);
    expect(exported.streak).toBe(14);
    expect((exported.words as unknown[]).length).toBe(1);
    expect((exported.mistakes as unknown[]).length).toBe(1);
    expect((exported.quests as unknown[]).length).toBe(1);
    expect(exported.mathCompletedUnits).toEqual(['math-u1', 'math-u2']);
    expect(exported.chessSolvedPuzzles).toEqual(['cp-1']);
    expect(exported.musicCompletedUnits).toEqual(['music-u1']);
    expect(exported.completedStories).toEqual(['story-1']);
    expect(exported.claimedChests).toEqual(['chest-1']);
    expect(exported.ownedOutfits).toEqual(['none', 'crown']);
    expect(exported.equippedOutfit).toBe('crown');
    expect(Object.keys(exported.aiLessonCache as Record<string, unknown>)).toContain('es-Test');
  });

  it('gracefully handles null and empty ([]) fields during JSON backup import', () => {
    const nullPayload = {
      user: null,
      xp: null,
      gems: null,
      streak: null,
      words: null,
      mistakes: [],
      quests: null,
      courseProgress: null,
      mathCompletedUnits: null,
      chessSolvedPuzzles: [],
      musicCompletedUnits: null,
      completedStories: null,
      claimedChests: [],
      ownedOutfits: null,
      equippedOutfit: null,
      aiLessonCache: null,
    };

    const res = useAppStore.getState().importBackupData(nullPayload);
    expect(res.ok).toBe(true);
    const s = useAppStore.getState();
    expect(s.words).toEqual([]);
    expect(s.mistakes).toEqual([]);
    expect(s.quests).toEqual([]);
    expect(s.mathCompletedUnits).toEqual([]);
    expect(s.chessSolvedPuzzles).toEqual([]);
    expect(s.musicCompletedUnits).toEqual([]);
    expect(s.completedStories).toEqual([]);
    expect(s.claimedChests).toEqual([]);
    expect(s.ownedOutfits).toEqual(['none']);
    expect(s.equippedOutfit).toBe('none');
    expect(s.aiLessonCache).toEqual({});
    expect(s.courseProgress.en.unlockedNodes).toContain('sec-01-n1');

    const bad = useAppStore.getState().importBackupData('{not valid json');
    expect(bad.ok).toBe(false);
  });
});

describe('Safe Math Recursive-Descent Parser', () => {
  it('evaluates operator precedence and parentheses accurately', () => {
    expect(evaluateMathExpression('2 + 3 * 4')).toEqual({ ok: true, value: 14 });
    expect(evaluateMathExpression('(2 + 3) × 4 ÷ 2')).toEqual({ ok: true, value: 10 });
    expect(evaluateMathExpression('-5 + 12')).toEqual({ ok: true, value: 7 });
  });

  it('rejects division by zero and malformed or unsafe expressions', () => {
    expect(evaluateMathExpression('10 / 0').ok).toBe(false);
    expect(evaluateMathExpression('alert(1)').ok).toBe(false);
    expect(evaluateMathExpression('(2 + 3').ok).toBe(false);
  });
});

describe('Chess Rules Engine & Curriculum Volume', () => {
  it('generates 20 legal moves from the initial chess position', () => {
    const state = parseFen(INITIAL_CHESS_FEN);
    expect(getLegalMoves(state).length).toBe(20);
    expect(getGameStatus(state)).toBe('playing');
  });

  it('detects checkmate on a mate-in-1 puzzle FEN', () => {
    const state = parseFen('4k3/8/4K3/8/8/8/1Q6/8 w - - 0 1');
    const after = applyMoveUci(state, 'b2b8');
    expect(after).not.toBeNull();
    expect(getGameStatus(after!)).toBe('checkmate');
  });

  it('respects pinned piece protection (king cannot walk into check / pinned pieces stay pinned)', () => {
    // White king e1, white rook e2, black rook e8 -> white rook on e2 cannot move off e-file
    const state = parseFen('4r2k/8/8/8/8/8/4R3/4K3 w - - 0 1');
    const moves = getLegalMoves(state).filter((m) => m.from === 'e2');
    expect(moves.every((m) => m.to.startsWith('e'))).toBe(true);
  });

  it('contains >= 180 English exercises and >= 60 chess puzzles', () => {
    expect(ENGLISH_SECTIONS.length).toBe(10);
    expect(getAllEnglishExercises().length).toBeGreaterThanOrEqual(180);
    expect(CHESS_PUZZLES.length).toBeGreaterThanOrEqual(60);
  });
});
