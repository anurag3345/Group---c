import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { profileApi } from "../api/client";
import { useAuth } from "./AuthContext";
import { getCurriculum } from "../data/curriculumIndex";
import { UI_TEXT } from "../data/i18n";

const LearningContext = createContext(null);

const emptyLangState = () => ({
  level: "beginner",
  completed_lessons: [],
  last_lesson: null,
  last_step: 0,
  test_history: [],
  practiced_items: [],
});

const defaultProgressData = () => ({
  xp: 0,
  streak: 1,
  daily_minutes: 0,
  languages: {},
});

export function LearningProvider({ children }) {
  const { user } = useAuth();
  const [targetLanguage, setTargetState] = useState(
    () => localStorage.getItem("polyglot_target") || "ja"
  );
  const [uiLanguage, setUiState] = useState(
    () => localStorage.getItem("polyglot_ui_language") || "en"
  );
  const [progressData, setProgressData] = useState(defaultProgressData);
  const [profileLoaded, setProfileLoaded] = useState(false);

  const storageKey = `polyglot_progress_v2_${user?.id || "guest"}`;

  const persistToBackend = useCallback(
    (nextTarget, nextUi, nextProgress) => {
      if (!user) return;
      const allCompleted = [];
      Object.entries(nextProgress.languages || {}).forEach(([lang, st]) => {
        (st.completed_lessons || []).forEach((lid) => allCompleted.push(`${lang}:${lid}`));
      });
      const activeLangState = nextProgress.languages?.[nextTarget] || emptyLangState();
      const lastLessonStr = activeLangState.last_lesson
        ? `${nextTarget}:${activeLangState.last_lesson}`
        : null;

      profileApi
        .save({
          target_language: nextTarget,
          ui_language: nextUi,
          level: activeLangState.level || "beginner",
          completed_lessons: allCompleted,
          last_lesson: lastLessonStr,
          progress_data: nextProgress,
        })
        .catch(() => {});
    },
    [user]
  );

  const refreshProfile = useCallback(async () => {
    if (!user) {
      setProfileLoaded(true);
      return;
    }
    try {
      const { data } = await profileApi.get();
      const nextTarget = data.target_language || "ja";
      const nextUi = data.ui_language || "en";
      localStorage.setItem("polyglot_target", nextTarget);
      localStorage.setItem("polyglot_ui_language", nextUi);
      localStorage.setItem("polyglot_support", nextUi);
      setTargetState(nextTarget);
      setUiState(nextUi);

      let pd = data.progress_data && Object.keys(data.progress_data).length > 0
        ? data.progress_data
        : null;

      if (!pd) {
        // Hydrate from legacy completed_lessons / last_lesson if present
        pd = defaultProgressData();
        (data.completed_lessons || []).forEach((item) => {
          const [lang, lid] = String(item).split(":");
          if (lang && lid) {
            if (!pd.languages[lang]) pd.languages[lang] = emptyLangState();
            if (!pd.languages[lang].completed_lessons.includes(lid)) {
              pd.languages[lang].completed_lessons.push(lid);
            }
          }
        });
        if (data.last_lesson) {
          const [lang, lid] = String(data.last_lesson).split(":");
          if (lang && lid) {
            if (!pd.languages[lang]) pd.languages[lang] = emptyLangState();
            pd.languages[lang].last_lesson = lid;
          }
        }
      }

      setProgressData(pd);
      localStorage.setItem(storageKey, JSON.stringify(pd));
    } catch {
      try {
        const cached = JSON.parse(localStorage.getItem(storageKey) || "null");
        if (cached) setProgressData(cached);
      } catch {
        // ignore
      }
    } finally {
      setProfileLoaded(true);
    }
  }, [user, storageKey]);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const setTargetLanguage = useCallback(
    (lang) => {
      setTargetState(lang);
      localStorage.setItem("polyglot_target", lang);
      window.dispatchEvent(new Event("polyglot-target-language"));
      persistToBackend(lang, uiLanguage, progressData);
    },
    [uiLanguage, progressData, persistToBackend]
  );

  const setUiLanguage = useCallback(
    (lang) => {
      setUiState(lang);
      localStorage.setItem("polyglot_ui_language", lang);
      localStorage.setItem("polyglot_support", lang);
      window.dispatchEvent(new Event("polyglot-ui-language"));
      persistToBackend(targetLanguage, lang, progressData);
    },
    [targetLanguage, progressData, persistToBackend]
  );

  const getLangProgress = useCallback(
    (langCode = targetLanguage) => {
      const base = progressData.languages?.[langCode] || emptyLangState();
      const curriculum = getCurriculum(langCode);
      const lessons = curriculum.lessons || [];
      const completed = base.completed_lessons || [];
      // Determine current/resume lesson:
      // Prefer saved last_lesson if valid; otherwise first uncompleted lesson; otherwise last lesson
      let resumeLesson = lessons.find((l) => l.id === base.last_lesson);
      if (!resumeLesson) {
        resumeLesson = lessons.find((l) => !completed.includes(l.id)) || lessons[0];
      }
      const nextUncompleted = lessons.find((l) => !completed.includes(l.id)) || lessons[lessons.length - 1];
      const history = base.test_history || [];
      const avgScore = history.length
        ? Math.round(history.reduce((acc, item) => acc + (item.score || 0), 0) / history.length)
        : null;
      const intermediateUnlocked = completed.length >= 8 && (avgScore ?? 0) >= 70;
      const areasToReview = [];
      history.forEach((h) => {
        if (h.score < 85) {
          const found = lessons.find((l) => l.id === h.lesson_id);
          if (found) areasToReview.push(found);
        }
      });

      return {
        ...base,
        completedCount: completed.length,
        totalLessons: lessons.length,
        progressPct: lessons.length ? Math.round((completed.length / lessons.length) * 100) : 0,
        avgScore,
        intermediateUnlocked,
        resumeLesson,
        resumeStep: base.last_step || 0,
        nextUncompleted,
        areasToReview,
      };
    },
    [progressData, targetLanguage]
  );

  const saveLessonCheckpoint = useCallback(
    (langCode, lessonId, step = 0) => {
      setProgressData((prev) => {
        const prevLang = prev.languages?.[langCode] || emptyLangState();
        const next = {
          ...prev,
          languages: {
            ...prev.languages,
            [langCode]: {
              ...prevLang,
              last_lesson: lessonId,
              last_step: step,
            },
          },
        };
        localStorage.setItem(storageKey, JSON.stringify(next));
        persistToBackend(targetLanguage, uiLanguage, next);
        return next;
      });
    },
    [storageKey, targetLanguage, uiLanguage, persistToBackend]
  );

  const recordTestResult = useCallback(
    (langCode, lesson, { score, correct, total, durationSec }) => {
      const curriculum = getCurriculum(langCode);
      const lessons = curriculum.lessons || [];
      const passed = score >= 70;
      const today = new Date().toISOString().slice(0, 10);

      setProgressData((prev) => {
        const prevLang = prev.languages?.[langCode] || emptyLangState();
        const prevCompleted = prevLang.completed_lessons || [];
        const wasAlreadyCompleted = prevCompleted.includes(lesson.id);
        const nextCompleted = passed
          ? [...new Set([...prevCompleted, lesson.id])]
          : prevCompleted;

        const nextLesson =
          lessons.find((l) => l.number === lesson.number + 1) ||
          lessons.find((l) => !nextCompleted.includes(l.id)) ||
          lesson;

        const existingHistory = (prevLang.test_history || []).filter(
          (h) => h.lesson_id !== lesson.id
        );
        const newEntry = {
          lesson_id: lesson.id,
          lesson_number: lesson.number,
          lesson_title: lesson.titleEn,
          score,
          correct,
          total,
          duration_sec: durationSec,
          date: today,
        };
        const nextHistory = [...existingHistory, newEntry].sort(
          (a, b) => (a.lesson_number || 0) - (b.lesson_number || 0)
        );

        const xpGain = passed ? (wasAlreadyCompleted ? 10 : 25) : 5;
        const next = {
          ...prev,
          xp: (prev.xp || 0) + xpGain,
          streak: Math.max(1, prev.streak || 1),
          daily_minutes: Math.min(60, (prev.daily_minutes || 0) + 2),
          languages: {
            ...prev.languages,
            [langCode]: {
              ...prevLang,
              completed_lessons: nextCompleted,
              last_lesson: passed ? nextLesson.id : lesson.id,
              last_step: 0,
              test_history: nextHistory,
            },
          },
        };
        localStorage.setItem(storageKey, JSON.stringify(next));
        persistToBackend(targetLanguage, uiLanguage, next);
        return next;
      });
    },
    [storageKey, targetLanguage, uiLanguage, persistToBackend]
  );

  const awardPracticeXp = useCallback(
    (langCode, itemKey, xpAmount = 10, minutes = 1) => {
      let awarded = false;
      setProgressData((prev) => {
        const prevLang = prev.languages?.[langCode] || emptyLangState();
        const practiced = prevLang.practiced_items || [];
        if (practiced.includes(itemKey)) return prev;
        awarded = true;
        const next = {
          ...prev,
          xp: (prev.xp || 0) + xpAmount,
          daily_minutes: Math.min(60, (prev.daily_minutes || 0) + minutes),
          languages: {
            ...prev.languages,
            [langCode]: {
              ...prevLang,
              practiced_items: [...practiced, itemKey],
            },
          },
        };
        localStorage.setItem(storageKey, JSON.stringify(next));
        persistToBackend(targetLanguage, uiLanguage, next);
        return next;
      });
      return awarded;
    },
    [storageKey, targetLanguage, uiLanguage, persistToBackend]
  );

  const t = UI_TEXT[uiLanguage] || UI_TEXT.en;

  return (
    <LearningContext.Provider
      value={{
        targetLanguage,
        uiLanguage,
        setTargetLanguage,
        setUiLanguage,
        progressData,
        profileLoaded,
        refreshProfile,
        getLangProgress,
        saveLessonCheckpoint,
        recordTestResult,
        awardPracticeXp,
        t,
      }}
    >
      {children}
    </LearningContext.Provider>
  );
}

export const useLearning = () => useContext(LearningContext);
