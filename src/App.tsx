import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { AuthView } from './components/AuthView';
import { Layout } from './components/Layout';
import { PlacementLayout } from './components/PlacementLayout';
import { AppProvider, useApp } from './context/AppContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PlacementProvider, usePlacement } from './context/PlacementContext';
import { DashboardPage } from './pages/DashboardPage';
import { ProgressPage } from './pages/ProgressPage';
import { PyqPracticePage } from './pages/PyqPracticePage';
import { RevisionRoomPage } from './pages/RevisionRoomPage';
import { SettingsPage } from './pages/SettingsPage';
import { TopicLibraryPage } from './pages/TopicLibraryPage';
import { TrackSelectionPage } from './pages/TrackSelectionPage';
import { WeeklyExamPage } from './pages/WeeklyExamPage';
import { WeeklyPlanPage } from './pages/WeeklyPlanPage';
import { PlacementCodingPage } from './pages/placement/PlacementCodingPage';
import { PlacementCompanyPage } from './pages/placement/PlacementCompanyPage';
import { PlacementDashboardPage } from './pages/placement/PlacementDashboardPage';
import { PlacementDsaLibraryPage } from './pages/placement/PlacementDsaLibraryPage';
import { PlacementProgressPage } from './pages/placement/PlacementProgressPage';
import { PlacementPythonPage } from './pages/placement/PlacementPythonPage';
import { PlacementRevisionPage } from './pages/placement/PlacementRevisionPage';
import { PlacementRoadmapPage } from './pages/placement/PlacementRoadmapPage';
import { PlacementSettingsPage } from './pages/placement/PlacementSettingsPage';
import { navigateToTrackHash, parseTrackFromHash } from './tracks/trackRegistry';
import type { LearningTrackId } from './types/tracks';

const GateActiveSectionView: React.FC = () => {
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

const PlacementActiveSectionView: React.FC = () => {
  const { activeSection } = usePlacement();

  switch (activeSection) {
    case 'dashboard':
      return <PlacementDashboardPage />;
    case 'roadmap':
      return <PlacementRoadmapPage />;
    case 'python':
      return <PlacementPythonPage />;
    case 'dsa':
      return <PlacementDsaLibraryPage />;
    case 'coding':
      return <PlacementCodingPage />;
    case 'company':
      return <PlacementCompanyPage />;
    case 'revision':
      return <PlacementRevisionPage />;
    case 'progress':
      return <PlacementProgressPage />;
    case 'settings':
      return <PlacementSettingsPage />;
    default:
      return <PlacementDashboardPage />;
  }
};

const AppShell: React.FC = () => {
  const { authLoading, user, guestMode, passwordRecoveryMode } = useAuth();
  const { dataLoading: gateLoading } = useApp();
  const { dataLoading: placementLoading, touchTrackAccess } = usePlacement();

  const [activeTrack, setActiveTrack] = useState<LearningTrackId | null>(() =>
    parseTrackFromHash(window.location.hash)
  );

  useEffect(() => {
    const onHashChange = () => {
      setActiveTrack(parseTrackFromHash(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleSelectTrack = (trackId: LearningTrackId) => {
    setActiveTrack(trackId);
    navigateToTrackHash(trackId);
    if (trackId === 'python-dsa') {
      touchTrackAccess();
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleSwitchTrack = () => {
    setActiveTrack(null);
    navigateToTrackHash(null);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  if (authLoading || gateLoading || placementLoading) {
    return (
      <div className="min-h-screen bg-[#F5F2E9] text-[#203C32] flex flex-col items-center justify-center p-6">
        <Loader2 className="w-6 h-6 animate-spin text-[#203C32]" />
        <p className="mt-3 font-mono-tabular text-xs uppercase tracking-widest text-[#30332E]/75">
          {authLoading ? 'Restoring session...' : 'Loading your learning studio...'}
        </p>
      </div>
    );
  }

  if (passwordRecoveryMode || (!user && !guestMode)) {
    return <AuthView />;
  }

  if (activeTrack === 'gate-2028') {
    return (
      <Layout onSwitchTrack={handleSwitchTrack}>
        <GateActiveSectionView />
      </Layout>
    );
  }

  if (activeTrack === 'python-dsa') {
    return (
      <PlacementLayout onSwitchTrack={handleSwitchTrack}>
        <PlacementActiveSectionView />
      </PlacementLayout>
    );
  }

  return <TrackSelectionPage onSelectTrack={handleSelectTrack} />;
};

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <PlacementProvider>
          <AppShell />
        </PlacementProvider>
      </AppProvider>
    </AuthProvider>
  );
}
