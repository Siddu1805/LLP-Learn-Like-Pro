import React from 'react';
import { Layout } from './components/Layout';
import { AppProvider, useApp } from './context/AppContext';
import { DashboardPage } from './pages/DashboardPage';
import { ProgressPage } from './pages/ProgressPage';
import { PyqPracticePage } from './pages/PyqPracticePage';
import { RevisionRoomPage } from './pages/RevisionRoomPage';
import { SettingsPage } from './pages/SettingsPage';
import { TopicLibraryPage } from './pages/TopicLibraryPage';
import { WeeklyExamPage } from './pages/WeeklyExamPage';
import { WeeklyPlanPage } from './pages/WeeklyPlanPage';

const ActiveSectionView: React.FC = () => {
  const { activeSection } = useApp();

  switch (activeSection) {
    case 'dashboard':
      return <DashboardPage />;
    case 'weekly':
      return <WeeklyPlanPage />;
    case 'library':
      return <TopicLibraryPage />;
    case 'pyq':
      return <PyqPracticePage />;
    case 'revision':
      return <RevisionRoomPage />;
    case 'exam':
      return <WeeklyExamPage />;
    case 'progress':
      return <ProgressPage />;
    case 'settings':
      return <SettingsPage />;
    default:
      return <DashboardPage />;
  }
};

export default function App() {
  return (
    <AppProvider>
      <Layout>
        <ActiveSectionView />
      </Layout>
    </AppProvider>
  );
}
