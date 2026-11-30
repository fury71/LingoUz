import React, { Component, ErrorInfo, ReactNode, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useAppStore } from './store/useAppStore';
import { setSoundEnabled } from './audio/soundEngine';
import { Layout } from './components/Layout';
import { OnboardingPage } from './pages/OnboardingPage';
import { EnglishPath } from './features/english/EnglishPath';
import { CoursesPage } from './features/courses/CoursesPage';
import { MathHub } from './features/math/MathHub';
import { ChessHub } from './features/chess/ChessHub';
import { MusicHub } from './features/music/MusicHub';
import { ScenesHub } from './features/scenes/ScenesHub';
import { LeaguesPage } from './features/leagues/LeaguesPage';
import { QuestsPage } from './features/quests/QuestsPage';
import { ShopPage } from './features/shop/ShopPage';
import { PracticePage } from './pages/PracticePage';
import { ProfilePage } from './pages/ProfilePage';
import { StoreAssetsPage } from './features/store-assets/StoreAssetsPage';
import { StoreListingPage } from './features/store-assets/StoreListingPage';
import { PrivacyPage, TermsPage } from './pages/LegalPages';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || "Noma'lum xatolik yuz berdi" };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('LingoUz xatolik:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#131F24] text-white flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-3xl bg-[#1A2C32] border-2 border-[#37464F] p-6 text-center flex flex-col gap-4">
            <img src="/logo.png" alt="LingoUz" className="w-16 h-16 mx-auto rounded-2xl bg-white p-1.5 object-contain" />
            <h1 className="text-xl font-black text-[#FF4B4B]">Kutilmagan xatolik yuz berdi</h1>
            <p className="text-sm font-bold text-slate-300">{this.state.message}</p>
            <button
              onClick={() => window.location.reload()}
              className="w-full py-3 rounded-2xl bg-[#22C55E] border-b-4 border-[#16A34A] text-white font-black text-sm cursor-pointer active:translate-y-[2px]"
            >
              Sahifani yangilash
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const HomeRoute: React.FC = () => {
  const activeCourseId = useAppStore((s) => s.activeCourseId);
  if (activeCourseId === 'math') return <MathHub />;
  if (activeCourseId === 'chess') return <ChessHub />;
  if (activeCourseId === 'music') return <MusicHub />;
  if (activeCourseId === 'en') return <EnglishPath />;
  return <CoursesPage />;
};

const AppShell: React.FC = () => {
  const onboardingCompleted = useAppStore((s) => s.onboarding.completed);
  const darkMode = useAppStore((s) => s.darkMode);
  const soundEnabled = useAppStore((s) => s.soundEnabled);
  const accessibility = useAppStore((s) => s.accessibility);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', darkMode);
    root.classList.toggle('a11y-dyslexia', accessibility.dyslexiaFont);
    root.classList.toggle('a11y-high-contrast', accessibility.highContrast);
    root.classList.toggle('a11y-font-lg', accessibility.fontSize === 'lg');
    root.classList.toggle('a11y-font-xl', accessibility.fontSize === 'xl');
    root.classList.toggle('a11y-reduced-motion', accessibility.reducedMotion);
  }, [darkMode, accessibility]);

  useEffect(() => {
    setSoundEnabled(soundEnabled);
  }, [soundEnabled]);

  return (
    <Routes>
      <Route path="/privacy" element={<PrivacyPage />} />
      <Route path="/terms" element={<TermsPage />} />
      <Route path="/store-assets" element={<StoreAssetsPage />} />
      <Route path="/store-listing" element={<StoreListingPage />} />

      {!onboardingCompleted ? (
        <Route path="*" element={<OnboardingPage onDone={() => {}} />} />
      ) : (
        <Route
          path="*"
          element={
            <Layout>
              <Routes>
                <Route path="/" element={<HomeRoute />} />
                <Route path="/courses" element={<CoursesPage />} />
                <Route path="/practice" element={<PracticePage />} />
                <Route path="/leagues" element={<LeaguesPage />} />
                <Route path="/quests" element={<QuestsPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/shop" element={<ShopPage />} />
                <Route path="/scenes" element={<ScenesHub />} />
                <Route path="/math" element={<MathHub />} />
                <Route path="/chess" element={<ChessHub />} />
                <Route path="/music" element={<MusicHub />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Layout>
          }
        />
      )}
    </Routes>
  );
};

export default function App() {
  return (
    <AppErrorBoundary>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </AppErrorBoundary>
  );
}
