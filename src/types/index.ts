export type InterfaceLang = 'uz' | 'en' | 'ru' | 'tr';

export type NavTab = 'learn' | 'practice' | 'leaderboard' | 'quests' | 'profile';

export type CourseCategory = 'language' | 'math' | 'chess' | 'music';

export type CharacterId = 'eddi' | 'lola' | 'oskar' | 'zara' | 'ayiq' | 'sher';

export interface Word {
  id: string;
  term: string;
  translationUz: string;
  pronunciation?: string;
  example?: string;
  exampleUz?: string;
  strength: number; // 0..100 (decays over time)
  lastReviewedAt: number;
  courseId: string;
}

export interface Mistake {
  id: string;
  exerciseId: string;
  courseId: string;
  sectionId?: string;
  promptUz: string;
  questionText: string;
  correctAnswer: string;
  createdAt: number;
}

export interface WordBankExercise {
  id: string;
  type: 'word_bank';
  promptUz: string;
  direction: 'target_to_uz' | 'uz_to_target';
  sourceSentence: string;
  correctTokens: string[];
  acceptedAlternatives?: string[];
  distractorTokens: string[];
  audioText?: string;
  wordHints?: Record<string, string>; // dotted-underline tap-to-translate
  tags?: string[];
  taughtWords?: { term: string; uz: string }[];
}

export interface MultipleChoiceExercise {
  id: string;
  type: 'multiple_choice';
  promptUz: string;
  questionText: string;
  audioText?: string;
  options: { id: string; text: string; audioText?: string }[];
  correctOptionId: string;
  tags?: string[];
  taughtWords?: { term: string; uz: string }[];
}

export interface PictureChoiceExercise {
  id: string;
  type: 'picture_choice';
  promptUz: string;
  targetWord: string;
  audioText?: string;
  options: { id: string; labelUz: string; artKey: string; labelTarget?: string }[];
  correctOptionId: string;
  tags?: string[];
  taughtWords?: { term: string; uz: string }[];
}

export interface MatchPairsExercise {
  id: string;
  type: 'matching';
  promptUz: string;
  pairs: { id: string; uz: string; target: string }[];
  tags?: string[];
  taughtWords?: { term: string; uz: string }[];
}

export interface FillBlankExercise {
  id: string;
  type: 'fill_blank';
  promptUz: string;
  speakerA: string;
  speakerALine: string;
  speakerAUz: string;
  speakerB: string;
  speakerBPrefix: string;
  speakerBSuffix: string;
  speakerBUz: string;
  options: string[];
  correctAnswer: string;
  tags?: string[];
  taughtWords?: { term: string; uz: string }[];
}

export interface ListenExercise {
  id: string;
  type: 'listen_type' | 'listen_tap';
  promptUz: string;
  audioText: string;
  translationUz: string;
  tokens?: string[]; // for listen_tap
  distractors?: string[];
  acceptedAnswers: string[];
  tags?: string[];
  taughtWords?: { term: string; uz: string }[];
}

export interface SpeakingExercise {
  id: string;
  type: 'speaking';
  promptUz: string;
  targetSentence: string;
  translationUz: string;
  phoneticHintUz: string;
  tags?: string[];
  taughtWords?: { term: string; uz: string }[];
}

export interface ScriptExercise {
  id: string;
  type: 'script_trace' | 'script_sound';
  promptUz: string;
  character: string;
  romanization: string;
  audioText?: string;
  options?: string[]; // for script_sound
  correctOption?: string;
  tags?: string[];
}

export interface StoryQuestionExercise {
  id: string;
  type: 'story_question';
  promptUz: string;
  questionText: string;
  options: string[];
  correctIndex: number;
}

export type Exercise =
  | WordBankExercise
  | MultipleChoiceExercise
  | PictureChoiceExercise
  | MatchPairsExercise
  | FillBlankExercise
  | ListenExercise
  | SpeakingExercise
  | ScriptExercise
  | StoryQuestionExercise;

export interface StoryLine {
  speaker: string;
  characterId?: CharacterId;
  text: string;
  translationUz: string;
  wordHints?: Record<string, string>;
}

export interface MiniStory {
  id: string;
  titleUz: string;
  titleTarget: string;
  lines: StoryLine[];
  questions: StoryQuestionExercise[];
}

export interface LessonNode {
  id: string;
  sectionId: string;
  kind: 'vocab' | 'sentences' | 'chest' | 'reinforce' | 'story' | 'quick' | 'unit_test';
  titleUz: string;
  subtitleUz: string;
  stages: Exercise[][]; // 3 stages for lesson nodes, 1 for test
  chestGems?: number;
  story?: MiniStory;
}

export interface SectionGuidebook {
  summaryUz: string;
  rulesUz: string[];
  vocabulary: { term: string; uz: string; tipUz?: string }[];
  examples: { target: string; uz: string }[];
}

export interface Section {
  id: string;
  number: number;
  stage: 1 | 2;
  stageTitleUz: string;
  titleUz: string;
  subtitleUz: string;
  accentColor: string;
  lipColor: string;
  guidebook: SectionGuidebook;
  nodes: LessonNode[];
}

export interface Lesson {
  id: string;
  titleUz: string;
  courseId: string;
  exercises: Exercise[];
}

export interface Course {
  id: string;
  nameUz: string;
  nativeName: string;
  category: CourseCategory;
  flagCode?: string; // ISO-ish code for FlagSvg
  speechLang: string; // e.g. en-US, es-ES
  popular?: boolean;
  hasHandwrittenUnits?: boolean;
  nonLatinScript?: boolean;
  accentColor: string;
  descriptionUz: string;
  starterWords: { term: string; uz: string; romanization?: string }[];
}

export interface Quest {
  id: string;
  titleUz: string;
  descriptionUz: string;
  type: 'xp' | 'perfect_lesson' | 'correct_answers' | 'streak_save';
  target: number;
  progress: number;
  rewardGems: number;
  claimed: boolean;
}

export interface Achievement {
  id: string;
  titleUz: string;
  descriptionUz: string;
  emoji: string;
  target: number;
  metric: 'xp' | 'streak' | 'words' | 'lessons' | 'perfect' | 'chess' | 'math' | 'music';
}

export interface LeagueUser {
  id: string;
  name: string;
  avatarEmoji: string;
  avatarBg: string;
  weeklyXp: number;
  isCurrentUser?: boolean;
}

export interface League {
  id: string;
  tierIndex: number; // 0..9
  nameUz: string;
  badgeEmoji: string;
  color: string;
}

export interface ShopItem {
  id: string;
  category: 'powerup' | 'outfit' | 'gems_pack';
  nameUz: string;
  descriptionUz: string;
  priceGems: number;
  emoji: string;
  outfitKey?: 'sunglasses' | 'scarf' | 'crown' | 'wizard' | 'headphones' | 'cape';
}

export interface Notification {
  id: string;
  titleUz: string;
  bodyUz: string;
  createdAt: number;
  read: boolean;
  type: 'streak' | 'league' | 'quest' | 'system';
}

export interface User {
  id: string;
  nickname: string;
  email: string;
  isGuest: boolean;
  avatarEmoji: string;
  avatarBg: string;
  isSuper: boolean;
  createdAt: number;
}

export interface CourseProgress {
  xp: number;
  completedStages: Record<string, number>; // nodeId -> stages done
  unlockedNodes: string[];
  claimedChests: string[];
  completedStories: string[];
  crowns: number;
}

export interface AccessibilitySettings {
  dyslexiaFont: boolean;
  highContrast: boolean;
  fontSize: 'normal' | 'lg' | 'xl';
  reducedMotion: boolean;
}

export interface OnboardingAnswers {
  completed: boolean;
  selectedCourseId: string;
  source: string;
  proficiencyLevel: number; // 0..4
  reasons: string[];
  dailyGoalMinutes: 5 | 10 | 15 | 20;
  reminderTime: string;
}

export interface ConversationTurn {
  speaker: string;
  characterId: CharacterId;
  text: string;
  translationUz: string;
  wordHints?: Record<string, string>;
  exercise?: {
    promptUz: string;
    options: string[];
    correctIndex: number;
  };
}

export interface ConversationScene {
  id: string;
  roomType: 'cafe' | 'airport' | 'hotel' | 'market' | 'doctor' | 'classroom';
  titleUz: string;
  subtitleUz: string;
  courseId: string;
  targetLanguage: string;
  speechLang: string;
  characters: CharacterId[];
  turns: ConversationTurn[];
}

export interface ChessPuzzle {
  id: string;
  unitId: string;
  titleUz: string;
  instructionUz: string;
  highlightWordUz: string;
  fen: string;
  solutionUci: string; // e.g. 'e2e4' or 'f7f8q'
  hintFrom: string;
  hintTo: string;
  difficulty: 1 | 2 | 3;
}

export interface MathUnit {
  id: string;
  number: number;
  titleUz: string;
  subtitleUz: string;
  topic:
    | 'counting'
    | 'addition'
    | 'subtraction'
    | 'multiplication'
    | 'division'
    | 'fractions'
    | 'decimals'
    | 'percentages'
    | 'algebra'
    | 'geometry'
    | 'word_problems'
    | 'mental_math';
}

export interface MusicUnit {
  id: string;
  number: number;
  titleUz: string;
  subtitleUz: string;
  kind: 'falling_notes' | 'rhythm_fill' | 'staff_id' | 'sound_match' | 'tap_rhythm' | 'scale_build' | 'melody_echo';
  notes: string[]; // e.g. ['C4', 'D4', 'E4']
  timeSignature?: '4/4' | '3/4';
}
