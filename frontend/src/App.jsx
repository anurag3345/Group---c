import { useCallback, useEffect, useState } from 'react';
import {
  api,
  clearStoredToken,
  getStoredToken,
  setStoredToken,
  setUnauthorizedHandler,
} from './api/client';
import AuthPage from './components/AuthPage';
import ConversationCoachView from './components/ConversationCoachView';
import DashboardView from './components/DashboardView';
import Header from './components/Header';
import LearningStudioView from './components/LearningStudioView';
import ReadingAssistantView from './components/ReadingAssistantView';
import SettingsModal from './components/SettingsModal';
import Sidebar from './components/Sidebar';

export default function App() {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);
  const [activeModule, setActiveModule] = useState('dashboard');
  const [targetLanguage, setTargetLanguage] = useState('ja');
  const [supportLanguage, setSupportLanguage] = useState('en');
  const [apiHealth, setApiHealth] = useState(null);
  const [dashboard, setDashboard] = useState(null);
  const [savedVocabulary, setSavedVocabulary] = useState([]);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const handleSignOut = useCallback(() => {
    clearStoredToken();
    setUser(null);
    setDashboard(null);
    setSavedVocabulary([]);
    setActiveModule('dashboard');
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(handleSignOut);
  }, [handleSignOut]);

  useEffect(() => {
    document.documentElement.lang = supportLanguage === 'ne' ? 'ne' : 'en';
  }, [supportLanguage]);

  const loadHealth = useCallback(async () => {
    try {
      const data = await api.health();
      setApiHealth(data);
    } catch {
      setApiHealth(null);
    }
  }, []);

  const refreshDashboard = useCallback(async () => {
    try {
      const [dashData, vocabData] = await Promise.all([
        api.workspace.dashboard(),
        api.workspace.listVocabulary(),
      ]);
      setDashboard(dashData);
      setSavedVocabulary(vocabData?.items || []);
      if (dashData?.user) {
        setUser(dashData.user);
      }
    } catch {
      // handled by unauthorized handler if 401
    }
  }, []);

  useEffect(() => {
    loadHealth();
    const timer = setInterval(loadHealth, 30000);
    return () => clearInterval(timer);
  }, [loadHealth]);

  useEffect(() => {
    const restoreSession = async () => {
      const token = getStoredToken();
      if (!token) {
        setBooting(false);
        return;
      }
      try {
        const res = await api.auth.me();
        if (res?.user) {
          setUser(res.user);
          setTargetLanguage(
            ['ja', 'ko', 'es', 'en'].includes(res.user.preferred_target_language)
              ? res.user.preferred_target_language
              : 'ja'
          );
          setSupportLanguage(res.user.explanation_language === 'ne' ? 'ne' : 'en');
          await refreshDashboard();
        }
      } catch {
        clearStoredToken();
      } finally {
        setBooting(false);
      }
    };
    restoreSession();
  }, [refreshDashboard]);

  const handleAuthSuccess = async (token, loggedInUser, rememberMe) => {
    setStoredToken(token, rememberMe);
    setUser(loggedInUser);
    if (['ja', 'ko', 'es', 'en'].includes(loggedInUser?.preferred_target_language)) {
      setTargetLanguage(loggedInUser.preferred_target_language);
    }
    setSupportLanguage(loggedInUser?.explanation_language === 'ne' ? 'ne' : 'en');
    await refreshDashboard();
  };

  const handleTargetLanguageChange = async (nextLang) => {
    setTargetLanguage(nextLang);
    try {
      await api.auth.updateMe({ preferred_target_language: nextLang });
    } catch {
      // keep local UI responsive
    }
  };

  const handleSupportLanguageChange = async (nextSupport) => {
    setSupportLanguage(nextSupport);
    try {
      await api.auth.updateMe({ explanation_language: nextSupport });
    } catch {
      // keep local UI responsive
    }
  };

  const handleSaveVocab = async (item) => {
    await api.workspace.saveVocabulary(item);
    await refreshDashboard();
  };

  const handleDeleteVocab = async (vocabId) => {
    await api.workspace.deleteVocabulary(vocabId);
    await refreshDashboard();
  };

  if (booting) {
    return (
      <div className="min-h-screen bg-[#f4f6fb] flex items-center justify-center">
        <div className="text-center space-y-2">
          <div className="w-10 h-10 rounded-xl polyglot-gradient mx-auto animate-pulse" />
          <p className="text-xs font-semibold text-slate-500">Loading Polyglot AI Workspace...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthPage onAuthSuccess={handleAuthSuccess} />;
  }

  const dailyGoalPercent = dashboard?.stats?.daily_goal_percent ?? 0;

  return (
    <div className="min-h-screen bg-[#f4f6fb] flex flex-col">
      <Header
        user={user}
        targetLanguage={targetLanguage}
        onTargetLanguageChange={handleTargetLanguageChange}
        supportLanguage={supportLanguage}
        onSupportLanguageChange={handleSupportLanguageChange}
        onOpenSettings={() => setSettingsOpen(true)}
        onSignOut={handleSignOut}
      />

      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col lg:flex-row gap-6">
        <Sidebar
          activeModule={activeModule}
          onSelectModule={setActiveModule}
          targetLanguage={targetLanguage}
          supportLanguage={supportLanguage}
          apiHealth={apiHealth}
          dailyGoalPercent={dailyGoalPercent}
          onSignOut={handleSignOut}
        />

        <section className="flex-1 min-w-0">
          {activeModule === 'dashboard' && (
            <DashboardView
              user={user}
              targetLanguage={targetLanguage}
              supportLanguage={supportLanguage}
              dashboard={dashboard}
              onNavigate={setActiveModule}
              onDeleteVocab={handleDeleteVocab}
            />
          )}

          {activeModule === 'studio' && (
            <LearningStudioView
              targetLanguage={targetLanguage}
              supportLanguage={supportLanguage}
              savedVocabulary={savedVocabulary}
              onSaveVocab={handleSaveVocab}
              onDeleteVocab={handleDeleteVocab}
              onRefreshDashboard={refreshDashboard}
            />
          )}

          {activeModule === 'reading' && (
            <ReadingAssistantView
              supportLanguage={supportLanguage}
              apiHealth={apiHealth}
              savedVocabulary={savedVocabulary}
              onSaveVocab={handleSaveVocab}
              onDeleteVocab={handleDeleteVocab}
              onRefreshDashboard={refreshDashboard}
            />
          )}

          {activeModule === 'coach' && (
            <ConversationCoachView
              targetLanguage={targetLanguage}
              supportLanguage={supportLanguage}
              onRefreshDashboard={refreshDashboard}
            />
          )}
        </section>
      </main>

      {settingsOpen && (
        <SettingsModal
          user={user}
          supportLanguage={supportLanguage}
          onClose={() => setSettingsOpen(false)}
          onSaved={(updatedUser) => {
            setUser(updatedUser);
            if (['ja', 'ko', 'es', 'en'].includes(updatedUser.preferred_target_language)) {
              setTargetLanguage(updatedUser.preferred_target_language);
            }
            setSupportLanguage(updatedUser.explanation_language === 'ne' ? 'ne' : 'en');
            refreshDashboard();
          }}
        />
      )}
    </div>
  );
}
