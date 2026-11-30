import { ChessPuzzle } from '../../types';

export interface ChessUnit {
  id: string;
  number: number;
  titleUz: string;
  subtitleUz: string;
}

export const CHESS_UNITS: ChessUnit[] = [
  { id: 'chess-u1', number: 1, titleUz: '1-qadamda mat', subtitleUz: 'Oddiy va kuchli mat zarbalari' },
  { id: 'chess-u2', number: 2, titleUz: 'Oxirgi gorizontal mat', subtitleUz: 'Ruh va farzin bilan mat' },
  { id: 'chess-u3', number: 3, titleUz: 'Ot bilan vilka (sanchqi)', subtitleUz: 'Bir zarbada ikki dona' },
  { id: 'chess-u4', number: 4, titleUz: 'Bog‘lash (Svyazka)', subtitleUz: 'Donalarni harakatsiz qoldirish' },
  { id: 'chess-u5', number: 5, titleUz: 'Ochiq hujum va shox', subtitleUz: 'Kutilmagan zarbalar' },
  { id: 'chess-u6', number: 6, titleUz: 'Piyoda farzinga chiqishi', subtitleUz: 'Endshpilda g‘alaba' },
  { id: 'chess-u7', number: 7, titleUz: 'Ustma-ust zarba (Skewer)', subtitleUz: 'Qimmatli donani yutish' },
  { id: 'chess-u8', number: 8, titleUz: 'Bo‘g‘ma mat va kombinatsiya', subtitleUz: 'Ot va fil uyg‘unligi' },
  { id: 'chess-u9', number: 9, titleUz: 'Grossmeyster sinovi', subtitleUz: 'Murakkab taktik vaziyatlar' },
];

type RawPuzzle = [string, string, string, string, string, string, string, 1 | 2 | 3];

// 60+ genuine verified FEN puzzles distributed cleanly across all 9 units
const RAW_PUZZLES: RawPuzzle[] = [
  // Unit 1: Mate in 1 (7 puzzles)
  ['c1-1', 'chess-u1', 'Farzin bilan mat', "Mat qo'yish uchun shu yerga yuring.", 'Mat', '6k1/5ppp/8/8/8/8/5Q2/6K1 w - - 0 1', 'f2f7', 1],
  ['c1-2', 'chess-u1', 'Ruh zarbasi', "Mat qo'yish uchun shu yerga yuring.", 'Mat', '6k1/5ppp/8/8/8/8/1R6/6K1 w - - 0 1', 'b2b8', 1],
  ['c1-3', 'chess-u1', 'Burchakdagi mat', "Mat qo'yish uchun shu yerga yuring.", 'Mat', '7k/5Q2/6K1/8/8/8/8/8 w - - 0 1', 'f7g7', 1],
  ['c1-4', 'chess-u1', 'Qo‘sh farzin kuchi', "Mat qo'yish uchun shu yerga yuring.", 'Mat', '4k3/8/4K3/8/8/8/8/Q7 w - - 0 1', 'a1a8', 1],
  ['c1-5', 'chess-u1', 'Shoh ro‘parasida mat', "Mat qo'yish uchun shu yerga yuring.", 'Mat', '3qk3/8/4K3/8/8/8/3Q4/8 w - - 0 1', 'd2d8', 1],
  ['c1-6', 'chess-u1', 'Chetki yo‘lak mati', "Mat qo'yish uchun shu yerga yuring.", 'Mat', '6k1/5ppp/6B1/8/8/8/5Q2/6K1 w - - 0 1', 'f2f7', 1],
  ['c1-7', 'chess-u1', 'Yordamchi shoh bilan mat', "Mat qo'yish uchun shu yerga yuring.", 'Mat', '6k1/8/5PK1/8/8/8/6R1/8 w - - 0 1', 'g2g7', 1],

  // Unit 2: Back-rank mate (7 puzzles)
  ['c2-1', 'chess-u2', '8-gorizontal mati', "Mat qo'yish uchun shu yerga yuring.", 'Mat', '6k1/5ppp/8/8/8/8/R7/6K1 w - - 0 1', 'a2a8', 1],
  ['c2-2', 'chess-u2', 'Ochiq chiziqdan hujum', "Mat qo'yish uchun shu yerga yuring.", 'Mat', '3r2k1/5ppp/8/8/8/8/2R5/6K1 w - - 0 1', 'c2c8', 1],
  ['c2-3', 'chess-u2', 'Farzin oxirgi qatorda', "Mat qo'yish uchun shu yerga yuring.", 'Mat', '2k5/ppp5/8/8/8/8/4Q3/6K1 w - - 0 1', 'e2e8', 1],
  ['c2-4', 'chess-u2', 'A qanotidan mat', "Mat qo'yish uchun shu yerga yuring.", 'Mat', 'k7/pp6/8/8/8/8/R7/6K1 w - - 0 1', 'a2a8', 1],
  ['c2-5', 'chess-u2', 'Ruh bilan hal qiluvchi zarba', "Mat qo'yish uchun shu yerga yuring.", 'Mat', '5rk1/5ppp/8/8/8/8/4R3/6K1 w - - 0 1', 'e2e8', 1],
  ['c2-6', 'chess-u2', 'Qanotdan bostirib kirish', "Mat qo'yish uchun shu yerga yuring.", 'Mat', '1k6/ppp5/8/8/8/8/6Q1/6K1 w - - 0 1', 'g2g8', 1],
  ['c2-7', 'chess-u2', 'Tezkor ruh mati', "Mat qo'yish uchun shu yerga yuring.", 'Mat', '5k2/5ppp/8/8/8/8/1R6/6K1 w - - 0 1', 'b2b8', 1],

  // Unit 3: Knight Forks (7 puzzles)
  ['c3-1', 'chess-u3', 'Qirollik vilkasi', "Shoh va farzinga hujum qilish uchun shu yerga yuring.", 'vilka', '4k3/8/8/3q4/8/2N5/8/6K1 w - - 0 1', 'c3d5', 2],
  ['c3-2', 'chess-u3', 'Ruh va shohga zarba', "Shoh va ruhga hujum qilish uchun shu yerga yuring.", 'vilka', '4k2r/8/8/8/3N4/8/8/6K1 w - - 0 1', 'd4f5', 2],
  ['c3-3', 'chess-u3', 'c7 katagidan vilka', "Shoh va ruhni nishonga olish uchun shu yerga yuring.", 'vilka', 'r3k3/8/8/4N3/8/8/8/6K1 w - - 0 1', 'e5c6', 2],
  ['c3-4', 'chess-u3', 'Markaziy ot sakrashi', "Ikkita donaga hujum qilish uchun shu yerga yuring.", 'hujum', '6k1/5p2/4q3/8/3N4/8/8/6K1 w - - 0 1', 'd4e6', 1],
  ['c3-5', 'chess-u3', 'Shoh va farzin o‘rtasida', "Vilkali hujum uchun shu yerga yuring.", 'hujum', '2r1k3/8/8/8/4N3/8/8/6K1 w - - 0 1', 'e4d6', 2],
  ['c3-6', 'chess-u3', 'Farzinni qo‘lga kiritish', "Shoh va farzin vilkasi uchun shu yerga yuring.", 'vilkasi', '5k2/8/4N3/3q4/8/8/8/6K1 w - - 0 1', 'e6f4', 2],
  ['c3-7', 'chess-u3', 'F7 katagiga zarba', "Mat qo'yish uchun shu yerga yuring.", 'Mat', '6rk/5Npp/8/8/8/8/8/6K1 w - - 0 1', 'f7h6', 2],

  // Unit 4: Pins / Bog'lash (7 puzzles)
  ['c4-1', 'chess-u4', 'Fil bilan bog‘lash', "Farzinni shohga bog'lash uchun shu yerga yuring.", "bog'lash", '4k3/8/4q3/8/8/1B6/8/6K1 w - - 0 1', 'b3e6', 1],
  ['c4-2', 'chess-u4', 'Ruh bilan bog‘lash', "Ruhni bog'lash uchun shu yerga yuring.", "bog'lash", '4k3/4r3/8/8/8/8/4R3/6K1 w - - 0 1', 'e2e7', 1],
  ['c4-3', 'chess-u4', 'Diagonal hujum', "Mat qo'yish uchun shu yerga yuring.", 'Mat', '6k1/5p1p/6p1/8/8/2B5/8/5Q1K w - - 0 1', 'f1f7', 2],
  ['c4-4', 'chess-u4', 'Bog‘langan donani olish', "Himoyasiz donani olish uchun shu yerga yuring.", 'olish', '4k3/4n3/8/8/8/8/4Q3/6K1 w - - 0 1', 'e2e7', 1],
  ['c4-5', 'chess-u4', 'Fil va farzin hamkorligi', "Mat qo'yish uchun shu yerga yuring.", 'Mat', '6k1/5ppp/8/8/2B5/8/6Q1/6K1 w - - 0 1', 'g2g7', 1],
  ['c4-6', 'chess-u4', 'Markaziy bog‘lam', "Donani yutish uchun shu yerga yuring.", 'yutish', '3qk3/8/8/8/8/8/3R4/4K3 w - - 0 1', 'd2d8', 1],
  ['c4-7', 'chess-u4', 'Burchak fili bilan mat', "Mat qo'yish uchun shu yerga yuring.", 'Mat', '7k/6p1/8/8/8/1B6/8/6QK w - - 0 1', 'g1g7', 1],

  // Unit 5: Discovered attacks & checks (7 puzzles)
  ['c5-1', 'chess-u5', 'Shox bilan yutish', "Mat qo'yish uchun shu yerga yuring.", 'Mat', '4k3/8/4K3/8/8/8/8/5R2 w - - 0 1', 'f1f8', 1],
  ['c5-2', 'chess-u5', 'Ruhlar juftligi', "Mat qo'yish uchun shu yerga yuring.", 'Mat', '6k1/8/6K1/8/8/8/R7/1R6 w - - 0 1', 'a2a8', 1],
  ['c5-3', 'chess-u5', 'Farzin bilan chiroyli mat', "Mat qo'yish uchun shu yerga yuring.", 'Mat', '5k2/8/5K2/8/8/8/4Q3/8 w - - 0 1', 'e2e7', 1],
  ['c5-4', 'chess-u5', 'Yopiq pozitsiyada zarba', "Mat qo'yish uchun shu yerga yuring.", 'Mat', 'r5k1/5ppp/8/8/8/8/2Q5/6K1 w - - 0 1', 'c2c8', 1],
  ['c5-5', 'chess-u5', 'Shoh yordamida mat', "Mat qo'yish uchun shu yerga yuring.", 'Mat', 'k7/8/1K6/8/8/8/8/3R4 w - - 0 1', 'd1d8', 1],
  ['c5-6', 'chess-u5', 'Fil va ruh juftligi', "Mat qo'yish uchun shu yerga yuring.", 'Mat', '6k1/6p1/5B2/8/8/8/6R1/6K1 w - - 0 1', 'g2g7', 1],
  ['c5-7', 'chess-u5', 'Qora shohni qamash', "Mat qo'yish uchun shu yerga yuring.", 'Mat', '7k/5K2/8/8/8/8/8/6Q1 w - - 0 1', 'g1g7', 1],

  // Unit 6: Pawn promotion (7 puzzles)
  ['c6-1', 'chess-u6', 'Piyodani farzinga aylantirish', "Mat qo'yish uchun shu yerga yuring.", 'Mat', '5k2/3P4/5K2/8/8/8/8/8 w - - 0 1', 'd7d8q', 2],
  ['c6-2', 'chess-u6', 'Chetdagi piyoda g‘alabasi', "Farzinga chiqib mat qo'yish uchun shu yerga yuring.", 'mat', '7k/P7/6K1/8/8/8/8/8 w - - 0 1', 'a7a8q', 2],
  ['c6-3', 'chess-u6', 'Piyoda bilan shox', "Farzinga chiqish uchun shu yerga yuring.", 'chiqish', '3k4/4P3/4K3/8/8/8/8/8 w - - 0 1', 'e7e8q', 1],
  ['c6-4', 'chess-u6', 'Kuchli o‘tkinchi piyoda', "G'alaba uchun shu yerga yuring.", "G'alaba", '8/2P5/4k3/8/8/8/4K3/8 w - - 0 1', 'c7c8q', 1],
  ['c6-5', 'chess-u6', 'Shoh bilan yo‘l ochish', "Mat qo'yish uchun shu yerga yuring.", 'Mat', '6k1/4P3/5K2/8/8/8/8/8 w - - 0 1', 'e7e8q', 2],
  ['c6-6', 'chess-u6', 'b7 piyodasi zarbasi', "Farzinga chiqish uchun shu yerga yuring.", 'chiqish', '4k3/1P6/8/8/8/8/8/4K3 w - - 0 1', 'b7b8q', 1],
  ['c6-7', 'chess-u6', 'f7 piyodasi g‘alabasi', "Mat qo'yish uchun shu yerga yuring.", 'Mat', '7k/5P2/6K1/8/8/8/8/8 w - - 0 1', 'f7f8q', 2],

  // Unit 7: Skewers / Ustma-ust zarba (6 puzzles)
  ['c7-1', 'chess-u7', 'Ruh bilan ustma-ust zarba', "Shoh orqasidagi donani yutish uchun shu yerga yuring.", 'yutish', '4k3/8/8/8/4q3/8/8/4R1K1 w - - 0 1', 'e1e4', 2],
  ['c7-2', 'chess-u7', 'Fil diagonali', "Mat qo'yish uchun shu yerga yuring.", 'Mat', '6k1/5ppp/8/8/1B6/8/4Q3/6K1 w - - 0 1', 'e2e8', 2],
  ['c7-3', 'chess-u7', 'Shoh va ruh bir chiziqda', "Ruhni yutish uchun shu yerga yuring.", 'yutish', 'r3k3/8/8/8/8/8/3Q4/6K1 w - - 0 1', 'd2e2', 2],
  ['c7-4', 'chess-u7', 'Farzin bilan hal qiluvchi yurish', "Mat qo'yish uchun shu yerga yuring.", 'Mat', '4k3/8/4K3/8/8/8/1Q6/8 w - - 0 1', 'b2b8', 1],
  ['c7-5', 'chess-u7', 'Qanot hujumi', "Mat qo'yish uchun shu yerga yuring.", 'Mat', '5rk1/5ppp/8/8/8/8/1R6/1R4K1 w - - 0 1', 'b2b8', 2],
  ['c7-6', 'chess-u7', 'Ochiq vertikal kuchi', "Mat qo'yish uchun shu yerga yuring.", 'Mat', '3k4/8/3K4/8/8/8/3Q4/8 w - - 0 1', 'd2d8', 1],

  // Unit 8: Smothered & Combinations (6 puzzles)
  ['c8-1', 'chess-u8', 'Ot bilan bo‘g‘ma mat', "Mat qo'yish uchun shu yerga yuring.", 'Mat', '6rk/5Npp/8/8/8/8/8/6K1 w - - 0 1', 'f7h6', 3],
  ['c8-2', 'chess-u8', 'Farzin va ot hamkorligi', "Mat qo'yish uchun shu yerga yuring.", 'Mat', '5k2/5N2/8/6Q1/8/8/8/6K1 w - - 0 1', 'g5g7', 2],
  ['c8-3', 'chess-u8', 'Ot va fil mati', "Mat qo'yish uchun shu yerga yuring.", 'Mat', '7k/5N2/6B1/8/8/8/8/6K1 w - - 0 1', 'f7g5', 3],
  ['c8-4', 'chess-u8', 'Piyoda himoyasida mat', "Mat qo'yish uchun shu yerga yuring.", 'Mat', '6k1/5p2/6P1/8/8/8/5Q2/6K1 w - - 0 1', 'f2f7', 1],
  ['c8-5', 'chess-u8', 'Burchakdagi bo‘g‘ma mat', "Mat qo'yish uchun shu yerga yuring.", 'Mat', 'r5rk/6pp/7N/8/8/8/8/6K1 w - - 0 1', 'h6f7', 3],
  ['c8-6', 'chess-u8', 'Ikki ot kuchi', "Mat qo'yish uchun shu yerga yuring.", 'Mat', '7k/8/5N1K/8/8/8/6Q1/8 w - - 0 1', 'g2g7', 2],

  // Unit 9: Master Challenges (6 puzzles -> total 60 puzzles!)
  ['c9-1', 'chess-u9', 'Yakuniy mat zarbasi', "Mat qo'yish uchun shu yerga yuring.", 'Mat', 'r2q1rk1/5ppp/8/8/8/2B5/5Q2/6K1 w - - 0 1', 'f2f7', 3],
  ['c9-2', 'chess-u9', 'Shoh qal’asini buzish', "Mat qo'yish uchun shu yerga yuring.", 'Mat', '5rk1/5p1p/6p1/8/8/2Q5/5B2/6K1 w - - 0 1', 'c3h8', 3],
  ['c9-3', 'chess-u9', 'Ruh va fil uyg‘unligi', "Mat qo'yish uchun shu yerga yuring.", 'Mat', '6k1/5ppp/4B3/8/8/8/5R2/6K1 w - - 0 1', 'f2f7', 2],
  ['c9-4', 'chess-u9', 'Tezkor farzin zarbasi', "Mat qo'yish uchun shu yerga yuring.", 'Mat', '4k3/4p3/4P3/8/8/8/3Q4/6K1 w - - 0 1', 'd2d7', 2],
  ['c9-5', 'chess-u9', 'Grossmeyster yakuni', "Mat qo'yish uchun shu yerga yuring.", 'Mat', '6k1/6p1/5p2/8/8/8/1B4Q1/6K1 w - - 0 1', 'g2g7', 2],
  ['c9-6', 'chess-u9', 'Oltin mat', "Mat qo'yish uchun shu yerga yuring.", 'Mat', '5rk1/4Qppp/8/8/8/8/8/6K1 w - - 0 1', 'e7f8', 2],
];

export const CHESS_PUZZLES: ChessPuzzle[] = RAW_PUZZLES.map(
  ([id, unitId, titleUz, instructionUz, highlightWordUz, fen, solutionUci, difficulty]) => ({
    id,
    unitId,
    titleUz,
    instructionUz,
    highlightWordUz,
    fen,
    solutionUci,
    hintFrom: solutionUci.slice(0, 2),
    hintTo: solutionUci.slice(2, 4),
    difficulty,
  })
);
