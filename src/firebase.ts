/**
 * LingoUz — Firebase Firestore integratsiyasi (Haftalik musobaqa / Reyting)
 *
 * QANDAY SOZLANADI (Setup bosqichlari):
 * 1. https://console.firebase.google.com/ ga kiring va yangi loyiha yarating ("LingoUz").
 * 2. Loyihada "Firestore Database" ni yoqing (Test mode yoki autentifikatsiyali qoidalar).
 * 3. Project Settings -> Your apps -> Web app (</>) yarating va config kalitlarini oling.
 * 4. .env fayliga (yoki AI Studio Secrets paneliga) quyidagi o'zgaruvchilarni kiriting:
 *      VITE_FIREBASE_API_KEY=...
 *      VITE_FIREBASE_AUTH_DOMAIN=...
 *      VITE_FIREBASE_PROJECT_ID=...
 *      VITE_FIREBASE_STORAGE_BUCKET=...
 *      VITE_FIREBASE_MESSAGING_SENDER_ID=...
 *      VITE_FIREBASE_APP_ID=...
 * 5. Kalitlar kiritilmagan bo'lsa, ilova avtomatik tarzda localStorage dagi
 *    30 ta simulyatsiya qilingan o'quvchilar ligasiga o'tadi.
 */

import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDocs,
  onSnapshot,
  where,
  query,
  orderBy,
  limit,
  Firestore,
} from 'firebase/firestore';
import { LeagueUser } from './types';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
};

export function isFirebaseConfigured(): boolean {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId);
}

export const isFirestoreConfigured = isFirebaseConfigured;

let appInstance: FirebaseApp | null = null;
let dbInstance: Firestore | null = null;

export function getFirebaseDb(): Firestore | null {
  if (!isFirebaseConfigured()) return null;
  if (!appInstance) {
    appInstance = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
  }
  if (!dbInstance) {
    dbInstance = getFirestore(appInstance);
  }
  return dbInstance;
}

export async function syncUserWeeklyXpToFirestore(user: {
  id: string;
  nickname: string;
  avatarEmoji: string;
  avatarBg: string;
  weeklyXp: number;
  leagueId: string;
  weekKey?: string;
}): Promise<boolean> {
  const db = getFirebaseDb();
  if (!db) return false;
  try {
    await setDoc(
      doc(db, 'league_users', user.id),
      {
        nickname: user.nickname,
        avatarEmoji: user.avatarEmoji,
        avatarBg: user.avatarBg,
        weeklyXp: user.weeklyXp,
        leagueId: user.leagueId,
        weekKey: user.weekKey || '',
        updatedAt: Date.now(),
      },
      { merge: true }
    );
    return true;
  } catch {
    return false;
  }
}

export async function syncUserWeeklyXp(user: {
  userId: string;
  nickname: string;
  avatarEmoji: string;
  avatarBg: string;
  weeklyXp: number;
  leagueId: string;
  weekKey: string;
}): Promise<boolean> {
  return syncUserWeeklyXpToFirestore({
    id: user.userId,
    nickname: user.nickname,
    avatarEmoji: user.avatarEmoji,
    avatarBg: user.avatarBg,
    weeklyXp: user.weeklyXp,
    leagueId: user.leagueId,
    weekKey: user.weekKey,
  });
}

export function subscribeToLeagueStandings(
  leagueId: string,
  weekKey: string,
  onRows: (rows: LeagueUser[]) => void
): () => void {
  const db = getFirebaseDb();
  if (!db) return () => {};
  try {
    const q = query(
      collection(db, 'league_users'),
      where('leagueId', '==', leagueId),
      orderBy('weeklyXp', 'desc'),
      limit(35)
    );
    return onSnapshot(
      q,
      (snap) => {
        const users: LeagueUser[] = [];
        snap.forEach((d) => {
          const data = d.data();
          if (!data.weekKey || data.weekKey === weekKey) {
            users.push({
              id: d.id,
              name: String(data.nickname || 'O‘quvchi'),
              avatarEmoji: String(data.avatarEmoji || '🦉'),
              avatarBg: String(data.avatarBg || '#D7FFB8'),
              weeklyXp: Number(data.weeklyXp || 0),
            });
          }
        });
        onRows(users);
      },
      () => {
        onRows([]);
      }
    );
  } catch {
    return () => {};
  }
}

export async function fetchLeagueFromFirestore(
  leagueId: string
): Promise<LeagueUser[] | null> {
  const db = getFirebaseDb();
  if (!db) return null;
  try {
    const q = query(
      collection(db, 'league_users'),
      orderBy('weeklyXp', 'desc'),
      limit(35)
    );
    const snap = await getDocs(q);
    const users: LeagueUser[] = [];
    snap.forEach((d) => {
      const data = d.data();
      if (!data.leagueId || data.leagueId === leagueId) {
        users.push({
          id: d.id,
          name: String(data.nickname || 'O‘quvchi'),
          avatarEmoji: String(data.avatarEmoji || '🦉'),
          avatarBg: String(data.avatarBg || '#D7FFB8'),
          weeklyXp: Number(data.weeklyXp || 0),
        });
      }
    });
    return users;
  } catch {
    return null;
  }
}
