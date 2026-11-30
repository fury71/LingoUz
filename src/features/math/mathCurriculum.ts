import { MathUnit } from '../../types';

export type MathQuestion =
  | {
      id: string;
      kind: 'build_number';
      promptUz: string;
      target: number;
      tiles: string[]; // digits + operators like '+','-' ,'×','÷'
    }
  | {
      id: string;
      kind: 'mc';
      promptUz: string;
      expression: string;
      options: string[];
      correctIndex: number;
    }
  | {
      id: string;
      kind: 'numpad';
      promptUz: string;
      question: string;
      answer: number;
    }
  | {
      id: string;
      kind: 'bigger';
      promptUz: string;
      leftLabel: string;
      leftValue: number;
      rightLabel: string;
      rightValue: number;
    }
  | {
      id: string;
      kind: 'fraction_visual';
      promptUz: string;
      numerator: number;
      denominator: number;
      options: string[];
      correctIndex: number;
    }
  | {
      id: string;
      kind: 'balance_scale';
      promptUz: string;
      leftDisplay: string;
      rightTotal: number;
      answer: number;
    };

export const MATH_UNITS: (MathUnit & { questions: MathQuestion[] })[] = [
  {
    id: 'math-01',
    number: 1,
    titleUz: 'Sanoq va asosiy sonlar',
    subtitleUz: 'Sonlarni taqqoslash va tez sanash',
    topic: 'counting',
    questions: [
      { id: 'm1-1', kind: 'bigger', promptUz: 'Qaysi son kattaroq?', leftLabel: '48', leftValue: 48, rightLabel: '84', rightValue: 84 },
      { id: 'm1-2', kind: 'build_number', promptUz: 'Son tuzing', target: 12, tiles: ['5', '7', '2', '+', '-'] },
      { id: 'm1-3', kind: 'numpad', promptUz: 'Keyingi sonni toping', question: '10, 20, 30, ?', answer: 40 },
    ],
  },
  {
    id: 'math-02',
    number: 2,
    titleUz: 'Qo‘shish sirlari',
    subtitleUz: 'Ikki xonali sonlarni qo‘shish',
    topic: 'addition',
    questions: [
      { id: 'm2-1', kind: 'build_number', promptUz: 'Son tuzing', target: 19, tiles: ['9', '6', '4', '+', '+'] },
      { id: 'm2-2', kind: 'numpad', promptUz: 'Yig‘indini hisoblang', question: '27 + 15 = ?', answer: 42 },
      { id: 'm2-3', kind: 'mc', promptUz: 'To‘g‘ri javobni tanlang', expression: '45 + 38 = ?', options: ['73', '83', '85', '93'], correctIndex: 1 },
    ],
  },
  {
    id: 'math-03',
    number: 3,
    titleUz: 'Ayirish mashqlari',
    subtitleUz: 'Tezkor ayirish usullari',
    topic: 'subtraction',
    questions: [
      { id: 'm3-1', kind: 'build_number', promptUz: 'Son tuzing', target: 14, tiles: ['20', '9', '3', '-', '+'] },
      { id: 'm3-2', kind: 'numpad', promptUz: 'Ayirmani toping', question: '63 - 28 = ?', answer: 35 },
      { id: 'm3-3', kind: 'bigger', promptUz: 'Qaysi ifoda kattaroq?', leftLabel: '50 - 14', leftValue: 36, rightLabel: '40 - 8', rightValue: 32 },
    ],
  },
  {
    id: 'math-04',
    number: 4,
    titleUz: 'Ko‘paytirish jadvali',
    subtitleUz: 'Karra jadvalini mustahkamlash',
    topic: 'multiplication',
    questions: [
      { id: 'm4-1', kind: 'build_number', promptUz: 'Son tuzing', target: 24, tiles: ['6', '4', '2', '×', '+'] },
      { id: 'm4-2', kind: 'numpad', promptUz: 'Hisoblang', question: '8 × 7 = ?', answer: 56 },
      { id: 'm4-3', kind: 'mc', promptUz: 'To‘g‘ri javobni toping', expression: '9 × 6 = ?', options: ['45', '54', '56', '63'], correctIndex: 1 },
    ],
  },
  {
    id: 'math-05',
    number: 5,
    titleUz: 'Bo‘lish va teng taqsimlash',
    subtitleUz: 'Qoldiqsiz bo‘lish',
    topic: 'division',
    questions: [
      { id: 'm5-1', kind: 'build_number', promptUz: 'Son tuzing', target: 9, tiles: ['36', '4', '2', '÷', '+'] },
      { id: 'm5-2', kind: 'numpad', promptUz: 'Bo‘linmani toping', question: '72 ÷ 8 = ?', answer: 9 },
      { id: 'm5-3', kind: 'bigger', promptUz: 'Qaysi qiymat katta?', leftLabel: '48 ÷ 6', leftValue: 8, rightLabel: '45 ÷ 5', rightValue: 9 },
    ],
  },
  {
    id: 'math-06',
    number: 6,
    titleUz: 'Kasrlar dunyosi',
    subtitleUz: 'Bo‘laklar va vizual kasrlar',
    topic: 'fractions',
    questions: [
      { id: 'm6-1', kind: 'fraction_visual', promptUz: 'Bo‘yalgan qism qaysi kasrni bildiradi?', numerator: 3, denominator: 4, options: ['1/4', '2/4', '3/4', '4/4'], correctIndex: 2 },
      { id: 'm6-2', kind: 'fraction_visual', promptUz: 'Bo‘yalgan qismni toping', numerator: 2, denominator: 5, options: ['2/5', '3/5', '1/5', '4/5'], correctIndex: 0 },
      { id: 'm6-3', kind: 'bigger', promptUz: 'Qaysi kasr kattaroq?', leftLabel: '3/4', leftValue: 0.75, rightLabel: '1/2', rightValue: 0.5 },
    ],
  },
  {
    id: 'math-07',
    number: 7,
    titleUz: 'O‘nli kasrlar',
    subtitleUz: 'Vergulli sonlar bilan amallar',
    topic: 'decimals',
    questions: [
      { id: 'm7-1', kind: 'bigger', promptUz: 'Qaysi o‘nli son katta?', leftLabel: '0.75', leftValue: 0.75, rightLabel: '0.8', rightValue: 0.8 },
      { id: 'm7-2', kind: 'mc', promptUz: 'Hisoblang', expression: '1.5 + 2.5 = ?', options: ['3.0', '3.5', '4.0', '4.5'], correctIndex: 2 },
      { id: 'm7-3', kind: 'build_number', promptUz: 'Son tuzing', target: 5, tiles: ['2.5', '2.5', '1', '+', '-'] },
    ],
  },
  {
    id: 'math-08',
    number: 8,
    titleUz: 'Foizlar (%)',
    subtitleUz: 'Chegirma va foiz hisoblash',
    topic: 'percentages',
    questions: [
      { id: 'm8-1', kind: 'numpad', promptUz: 'Hisoblang', question: '100 ning 25% i necha?', answer: 25 },
      { id: 'm8-2', kind: 'mc', promptUz: 'Chegirmani toping', expression: '200 ning 10% i = ?', options: ['10', '20', '25', '40'], correctIndex: 1 },
      { id: 'm8-3', kind: 'bigger', promptUz: 'Qaysi qiymat katta?', leftLabel: '50% of 80', leftValue: 40, rightLabel: '25% of 120', rightValue: 30 },
    ],
  },
  {
    id: 'math-09',
    number: 9,
    titleUz: 'Algebra va tarozi',
    subtitleUz: 'Noma’lum x ni topish',
    topic: 'algebra',
    questions: [
      { id: 'm9-1', kind: 'balance_scale', promptUz: 'Tarozi muvozanatda: x ni toping', leftDisplay: 'x + 7', rightTotal: 15, answer: 8 },
      { id: 'm9-2', kind: 'balance_scale', promptUz: 'Tarozi muvozanatda: x ni toping', leftDisplay: '2x', rightTotal: 18, answer: 9 },
      { id: 'm9-3', kind: 'numpad', promptUz: 'Tenglamani yeching', question: 'x - 5 = 12 → x = ?', answer: 17 },
    ],
  },
  {
    id: 'math-10',
    number: 10,
    titleUz: 'Geometriya asoslari',
    subtitleUz: 'Perimetr va yuza',
    topic: 'geometry',
    questions: [
      { id: 'm10-1', kind: 'numpad', promptUz: 'Tomoni 6 sm bo‘lgan kvadrat perimetri?', question: '4 × 6 = ?', answer: 24 },
      { id: 'm10-2', kind: 'mc', promptUz: 'To‘g‘ri to‘rtburchak yuzasi (5 × 8)', expression: 'S = 5 × 8 = ?', options: ['26', '35', '40', '45'], correctIndex: 2 },
      { id: 'm10-3', kind: 'build_number', promptUz: 'Uchburchak burchaklari yig‘indisi (180)', target: 180, tiles: ['90', '60', '30', '+', '+'] },
    ],
  },
  {
    id: 'math-11',
    number: 11,
    titleUz: 'Matnli masalalar',
    subtitleUz: 'Kundalik hayot masalalari',
    topic: 'word_problems',
    questions: [
      { id: 'm11-1', kind: 'numpad', promptUz: 'Avtobusda 32 kishi bor edi, 9 tasi tushdi. Nechta qoldi?', question: '32 - 9 = ?', answer: 23 },
      { id: 'm11-2', kind: 'build_number', promptUz: '3 ta 15 minglik daftar narxi', target: 45, tiles: ['15', '3', '5', '×', '+'] },
      { id: 'm11-3', kind: 'mc', promptUz: 'Soat 14:20 dan 45 daqiqa o‘tsa necha bo‘ladi?', expression: '14:20 + 45 daq = ?', options: ['14:55', '15:05', '15:15', '15:00'], correctIndex: 1 },
    ],
  },
  {
    id: 'math-12',
    number: 12,
    titleUz: 'Og‘zaki hisob chempioni',
    subtitleUz: 'Aralash amallar va tezlik',
    topic: 'mental_math',
    questions: [
      { id: 'm12-1', kind: 'build_number', promptUz: 'Son tuzing', target: 25, tiles: ['4', '5', '5', '×', '+'] },
      { id: 'm12-2', kind: 'build_number', promptUz: 'Son tuzing', target: 30, tiles: ['6', '4', '6', '×', '+'] },
      { id: 'm12-3', kind: 'numpad', promptUz: 'Tezkor hisob', question: '12 × 5 + 15 = ?', answer: 75 },
    ],
  },
];
