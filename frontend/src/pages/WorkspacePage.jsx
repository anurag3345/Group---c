import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardView from '../components/dashboard/DashboardView';
import AppShell from '../components/layout/AppShell';
import CoachView from '../components/modules/CoachView';
import LearningStudioView from '../components/modules/LearningStudioView';
import PdfAssistantView from '../components/modules/PdfAssistantView';
import { STUDIO_SAMPLES } from '../data/polyglotData';

function readStoredUser() {
  try {
    const raw = localStorage.getItem('polyglot_user');
    if (raw) return JSON.parse(raw);
  } catch {
    // Ignore invalid JSON
  }
  return {
    full_name: 'Aarav Sharma',
    email: 'aarav.sharma@polyglot.edu.np',
    target_language: 'ja',
    native_language: 'ne',
  };
}

function buildInitialVocabByLang() {
  return Object.fromEntries(
    Object.entries(STUDIO_SAMPLES).map(([code, data]) => [code, data.vocab.slice(0, 3)])
  );
}

/**
 * Coordinates the Polyglot AI Student Workspace across Dashboard, Learning Studio,
 * PDF Assistant, and Conversation & Interview Coach.
 */
export default function WorkspacePage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(readStoredUser);
  const [activeModule, setActiveModule] = useState('dashboard');
  const [targetLang, setTargetLang] = useState(
    user?.target_language && STUDIO_SAMPLES[user.target_language] ? user.target_language : 'ja'
  );
  const [supportLang, setSupportLang] = useState(user?.native_language === 'en' ? 'en' : 'ne');
  const [vocabByLang, setVocabByLang] = useState(buildInitialVocabByLang);

  const savedVocab = vocabByLang[targetLang] || [];

  const handleToggleSaveVocab = (item) => {
    setVocabByLang((prev) => {
      const current = prev[targetLang] || [];
      const exists = current.some((v) => v.word === item.word);
      const updated = exists
        ? current.filter((v) => v.word !== item.word)
        : [item, ...current];
      return { ...prev, [targetLang]: updated };
    });
  };

  const handleUpdateUser = (nextUser) => {
    setUser(nextUser);
    localStorage.setItem('polyglot_user', JSON.stringify(nextUser));
  };

  const handleSignOut = () => {
    localStorage.removeItem('polyglot_token');
    localStorage.removeItem('polyglot_user');
    navigate('/login');
  };

  return (
    <AppShell
      activeModule={activeModule}
      onSelectModule={setActiveModule}
      targetLang={targetLang}
      onChangeTargetLang={setTargetLang}
      supportLang={supportLang}
      onChangeSupportLang={setSupportLang}
      user={user}
      onUpdateUser={handleUpdateUser}
      onSignOut={handleSignOut}
    >
      {activeModule === 'dashboard' && (
        <DashboardView
          user={user}
          supportLang={supportLang}
          savedVocab={savedVocab}
          onNavigateModule={setActiveModule}
        />
      )}

      {activeModule === 'studio' && (
        <LearningStudioView
          targetLang={targetLang}
          supportLang={supportLang}
          savedVocab={savedVocab}
          onToggleSaveVocab={handleToggleSaveVocab}
        />
      )}

      {activeModule === 'pdf' && <PdfAssistantView supportLang={supportLang} />}

      {activeModule === 'coach' && (
        <CoachView targetLang={targetLang} supportLang={supportLang} />
      )}
    </AppShell>
  );
}
