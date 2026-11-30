import React from 'react';
import { useApp } from './context/AppContext';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { HomePage } from './pages/HomePage';
import { DashboardPage } from './pages/DashboardPage';
import { SchedulePage } from './pages/SchedulePage';
import { CoachPage } from './pages/CoachPage';
import { ActivityPage } from './pages/ActivityPage';
import { TrackerPage } from './pages/TrackerPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { GoalsPage } from './pages/GoalsPage';
import { JournalPage } from './pages/JournalPage';
import { WeeklyReportPage } from './pages/WeeklyReportPage';
import { SettingsPage } from './pages/SettingsPage';
import { VoiceDock } from './components/fx/VoiceDock';
import { AuthPage } from './components/auth/AuthPage';
import { ParticleField, CursorGlow } from './components/fx/Effects';
import { NotificationToast } from './components/common/NotificationToast';

function MainContent() {
  const { activeView, user } = useApp();
  const protectedViews = [
    'dashboard',
    'schedule',
    'tracker',
    'coach',
    'history',
    'goals',
    'journal',
    'weekly-report',
    'settings',
    'onboarding'
  ];

  const view =
    protectedViews.includes(activeView) && !user
      ? 'auth'
      : activeView === 'auth' && user
      ? 'dashboard'
      : activeView;

  return (
    <div className="site-wrapper">
      <div className="bg-aurora" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <ParticleField />
      <CursorGlow />
      <Header />
      <NotificationToast />

      <main key={view} className="view-enter">
        {view === 'home' && <HomePage />}
        {view === 'auth' && <AuthPage />}
        {view === 'onboarding' && <OnboardingPage />}
        {view === 'dashboard' && <DashboardPage />}
        {view === 'schedule' && <SchedulePage />}
        {view === 'goals' && <GoalsPage />}
        {view === 'tracker' && <TrackerPage />}
        {view === 'journal' && <JournalPage />}
        {view === 'weekly-report' && <WeeklyReportPage />}
        {view === 'coach' && <CoachPage />}
        {view === 'history' && <ActivityPage />}
        {view === 'settings' && <SettingsPage />}
      </main>

      <Footer />
      {user && <VoiceDock />}
    </div>
  );
}

export function App() {
  return <MainContent />;
}

export default App;
