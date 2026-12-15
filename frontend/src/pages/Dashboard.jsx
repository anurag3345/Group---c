import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Box, Button, Paper, Stack, Typography } from "@mui/material";
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";
import LayersOutlinedIcon from "@mui/icons-material/LayersOutlined";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import MenuBookOutlinedIcon from "@mui/icons-material/MenuBookOutlined";
import TranslateOutlinedIcon from "@mui/icons-material/TranslateOutlined";
import HeadphonesOutlinedIcon from "@mui/icons-material/HeadphonesOutlined";
import HistoryEduOutlinedIcon from "@mui/icons-material/HistoryEduOutlined";
import DonutLargeRoundedIcon from "@mui/icons-material/DonutLargeRounded";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";
import { useAuth } from "../context/AuthContext";
import { useLearning } from "../context/LearningContext";
import { getLangMeta } from "../data/i18n";
import { getCurriculum } from "../data/curriculumIndex";
import AlphabetWritingTab from "../components/dashboard/AlphabetWritingTab";
import VocabularyTab from "../components/dashboard/VocabularyTab";
import GrammarTab from "../components/dashboard/GrammarTab";
import ListeningSpeakingTab from "../components/dashboard/ListeningSpeakingTab";
import TestsHistoryTab from "../components/dashboard/TestsHistoryTab";

export default function Dashboard() {
  const { user } = useAuth();
  const {
    targetLanguage,
    uiLanguage,
    progressData,
    getLangProgress,
    saveLessonCheckpoint,
    t,
  } = useLearning();
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState(location.state?.tab || "path");

  useEffect(() => {
    if (location.state?.tab) {
      setActiveTab(location.state.tab);
    }
  }, [location.state]);

  const ne = uiLanguage === "ne";
  const activeMeta = getLangMeta(targetLanguage);
  const curriculum = getCurriculum(targetLanguage);
  const lessons = curriculum.lessons || [];
  const langStats = getLangProgress(targetLanguage);
  const completedIds = langStats.completed_lessons || [];
  const resumeLesson = langStats.resumeLesson || lessons[0];
  const nextActiveId = langStats.nextUncompleted?.id || lessons[0]?.id;

  const firstName = (user?.name || "Student").split(/\s+/)[0];
  const dailyPct = Math.min(100, Math.round(((progressData.daily_minutes || 0) / 15) * 100));

  const openLessonAtStart = (lesson, stepOverride = null) => {
    if (!lesson) return;
    const stepToOpen =
      stepOverride !== null
        ? stepOverride
        : lesson.id === resumeLesson?.id
        ? langStats.resumeStep || 0
        : 0;
    saveLessonCheckpoint(targetLanguage, lesson.id, stepToOpen);
    navigate("/learning", {
      state: {
        lessonId: lesson.id,
        step: stepToOpen,
        resumed: stepOverride === null && lesson.id === resumeLesson?.id,
      },
    });
  };

  const tabs = [
    { id: "path", label: t.tabLearningPath, icon: <LayersOutlinedIcon sx={{ fontSize: 17 }} /> },
    { id: "alphabet", label: t.tabAlphabet, icon: <LocalOfferOutlinedIcon sx={{ fontSize: 17 }} /> },
    { id: "vocabulary", label: t.tabVocabulary, icon: <MenuBookOutlinedIcon sx={{ fontSize: 17 }} /> },
    { id: "grammar", label: t.tabGrammar, icon: <TranslateOutlinedIcon sx={{ fontSize: 17 }} /> },
    { id: "listening", label: t.tabListening, icon: <HeadphonesOutlinedIcon sx={{ fontSize: 17 }} /> },
    { id: "tests", label: t.tabTests, icon: <HistoryEduOutlinedIcon sx={{ fontSize: 17 }} /> },
  ];

  return (
    <Stack spacing={2.2}>
      {/* Hero Banner */}
      <Paper className="dash-hero-card" elevation={0}>
        <Box className="dash-hero-left">
          <Box className="hero-level-pill">
            <span className="hero-flag">{activeMeta.flag}</span>
            <span>{t.level1Title}</span>
          </Box>
          <Typography className="dash-welcome-title">
            {t.welcomeBack}, {firstName}!
          </Typography>
          <Typography className="dash-welcome-sub">{t.focusModeSub}</Typography>
        </Box>

        <Box className="dash-hero-right">
          <Box className="hero-metric-card">
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography fontSize={11} color="text.secondary" fontWeight={600}>
                {t.dailyGoal}
              </Typography>
              <DonutLargeRoundedIcon sx={{ fontSize: 15, color: "#4f46e5" }} />
            </Stack>
            <Typography fontSize={18} fontWeight={800} sx={{ mt: 0.4 }}>
              {progressData.daily_minutes || 0}/15m
            </Typography>
            <Box className="mini-progress-track">
              <Box className="mini-progress-fill purple" sx={{ width: `${dailyPct}%` }} />
            </Box>
          </Box>

          <Box className="hero-metric-card">
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography fontSize={11} color="text.secondary" fontWeight={600}>
                {t.courseProgress}
              </Typography>
              <CheckCircleOutlineRoundedIcon sx={{ fontSize: 15, color: "#10b981" }} />
            </Stack>
            <Typography fontSize={18} fontWeight={800} sx={{ mt: 0.4 }}>
              {langStats.progressPct}%
            </Typography>
            <Box className="mini-progress-track">
              <Box
                className="mini-progress-fill green"
                sx={{ width: `${langStats.progressPct}%` }}
              />
            </Box>
          </Box>

          <Button
            className="continue-learning-btn"
            onClick={() => openLessonAtStart(resumeLesson)}
            startIcon={<PlayArrowRoundedIcon />}
          >
            <Box sx={{ textAlign: "left" }}>
              <Typography fontSize={13.5} fontWeight={700} lineHeight={1.2}>
                {t.continueLearning}
              </Typography>
              <Typography fontSize={10.5} sx={{ opacity: 0.88, mt: 0.2 }}>
                {resumeLesson?.number}. {ne ? resumeLesson?.titleNe : resumeLesson?.titleEn}
              </Typography>
            </Box>
          </Button>
        </Box>
      </Paper>

      {/* Level Cards */}
      <Box className="level-cards-grid">
        <Paper className="level-card active" elevation={0}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography fontSize={13.5} fontWeight={700} color="primary.main">
              {t.level1Title}
            </Typography>
            <span className="level-badge active">{t.activeBadge}</span>
          </Stack>
          <Typography fontSize={11.5} color="text.secondary" sx={{ mt: 0.7, lineHeight: 1.5 }}>
            {t.level1Desc}
          </Typography>
        </Paper>

        <Paper
          className={`level-card ${langStats.intermediateUnlocked ? "active" : "locked"}`}
          elevation={0}
        >
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography fontSize={13.5} fontWeight={700} color="text.primary">
              {t.level2Title}
            </Typography>
            <span className={`level-badge ${langStats.intermediateUnlocked ? "active" : "locked"}`}>
              {!langStats.intermediateUnlocked && <LockOutlinedIcon sx={{ fontSize: 11 }} />}
              {langStats.intermediateUnlocked ? t.unlockedBadge : t.lockedBadge}
            </span>
          </Stack>
          <Typography fontSize={11.5} color="text.secondary" sx={{ mt: 0.7, lineHeight: 1.5 }}>
            {t.level2Desc}
          </Typography>
        </Paper>

        <Paper className="level-card locked" elevation={0}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography fontSize={13.5} fontWeight={700} color="text.primary">
              {t.level3Title}
            </Typography>
            <span className="level-badge locked">
              <LockOutlinedIcon sx={{ fontSize: 11 }} />
              {t.lockedBadge}
            </span>
          </Stack>
          <Typography fontSize={11.5} color="text.secondary" sx={{ mt: 0.7, lineHeight: 1.5 }}>
            {t.level3Desc}
          </Typography>
        </Paper>
      </Box>

      {/* Navigation Tabs */}
      <Box className="dash-tabs-row">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`dash-tab-pill ${activeTab === tab.id ? "active" : ""}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </Box>

      {/* Main 2-Column Content */}
      <Box className="dash-main-grid">
        <Box sx={{ minWidth: 0 }}>
          {activeTab === "path" && (
            <Paper className="content-card" elevation={0}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Typography fontSize={13} fontWeight={800} color="text.secondary">
                    {activeMeta.flag}
                  </Typography>
                  <Typography fontSize={16} fontWeight={800}>
                    {t.learningPathTitle}
                  </Typography>
                </Stack>
                <Typography fontSize={12.5} fontWeight={600} color="text.secondary">
                  {langStats.completedCount} / {langStats.totalLessons} {t.completedLessonsLabel}
                </Typography>
              </Stack>

              <Stack spacing={1.2}>
                {lessons.map((lesson) => {
                  const isDone = completedIds.includes(lesson.id);
                  const isCurrent = !isDone && (lesson.id === resumeLesson?.id || lesson.id === nextActiveId);
                  const isUnlocked = isDone || isCurrent || lesson.number === 1;

                  return (
                    <Box
                      key={lesson.id}
                      className={`lesson-path-row ${
                        isDone ? "done" : isCurrent ? "current" : "locked"
                      }`}
                    >
                      <Stack direction="row" alignItems="center" spacing={1.6} sx={{ minWidth: 0 }}>
                        {isDone ? (
                          <Box className="lesson-circle done">
                            <CheckCircleRoundedIcon sx={{ fontSize: 20, color: "#fff" }} />
                          </Box>
                        ) : isUnlocked ? (
                          <Box className="lesson-circle current">{lesson.number}</Box>
                        ) : (
                          <Box className="lesson-circle locked">
                            <LockOutlinedIcon sx={{ fontSize: 16 }} />
                          </Box>
                        )}

                        <Box sx={{ minWidth: 0 }}>
                          <Typography
                            fontSize={13.5}
                            fontWeight={700}
                            color={isUnlocked ? "text.primary" : "text.secondary"}
                          >
                            {lesson.number}. {ne ? lesson.titleNe : lesson.titleEn}
                          </Typography>
                          <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 0.4 }}>
                            <Stack direction="row" alignItems="center" spacing={0.4}>
                              <AccessTimeRoundedIcon sx={{ fontSize: 13, color: "#9ca3af" }} />
                              <Typography fontSize={11.5} color="text.secondary">
                                {lesson.duration} {t.minLabel}
                              </Typography>
                            </Stack>
                            <span className="lesson-tag-chip">
                              {ne ? lesson.tagNe : lesson.tagEn}
                            </span>
                          </Stack>
                        </Box>
                      </Stack>

                      {isDone ? (
                        <Button
                          size="small"
                          variant="outlined"
                          className="review-lesson-btn"
                          startIcon={<PlayArrowRoundedIcon sx={{ fontSize: 15 }} />}
                          onClick={() => openLessonAtStart(lesson, 0)}
                        >
                          {t.reviewLesson}
                        </Button>
                      ) : isUnlocked ? (
                        <Button
                          size="small"
                          className="start-lesson-btn"
                          startIcon={<PlayArrowRoundedIcon sx={{ fontSize: 15 }} />}
                          onClick={() => openLessonAtStart(lesson)}
                        >
                          {t.startLesson}
                        </Button>
                      ) : (
                        <Button
                          size="small"
                          disabled
                          className="locked-lesson-btn"
                          startIcon={<LockOutlinedIcon sx={{ fontSize: 13 }} />}
                        >
                          {t.locked}
                        </Button>
                      )}
                    </Box>
                  );
                })}
              </Stack>
            </Paper>
          )}

          {activeTab === "alphabet" && <AlphabetWritingTab />}
          {activeTab === "vocabulary" && <VocabularyTab />}
          {activeTab === "grammar" && <GrammarTab />}
          {activeTab === "listening" && <ListeningSpeakingTab />}
          {activeTab === "tests" && <TestsHistoryTab />}
        </Box>

        {/* Right Language Stats Sidebar */}
        <Box>
          <Paper className="sidebar-stats-card" elevation={0}>
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.8 }}>
              <Typography fontSize={12.5} fontWeight={800} color="text.secondary">
                {activeMeta.flag}
              </Typography>
              <Typography fontSize={15} fontWeight={800}>
                {ne ? activeMeta.nameNe : activeMeta.name}
              </Typography>
            </Stack>

            <Box className="sidebar-stats-grid">
              <Box className="sidebar-stat-tile neutral">
                <Typography fontSize={11} color="text.secondary">
                  {t.completedLessonsLabel}
                </Typography>
                <Typography fontSize={20} fontWeight={800} sx={{ mt: 0.4 }}>
                  {langStats.completedCount}/{langStats.totalLessons}
                </Typography>
              </Box>
              <Box className="sidebar-stat-tile neutral">
                <Typography fontSize={11} color="text.secondary">
                  {t.avgTestScore}
                </Typography>
                <Typography fontSize={20} fontWeight={800} color="primary.main" sx={{ mt: 0.4 }}>
                  {langStats.avgScore !== null ? `${langStats.avgScore}%` : "—"}
                </Typography>
              </Box>
              <Box className="sidebar-stat-tile amber">
                <Typography fontSize={11} color="#92400e">
                  {t.dayStreak}
                </Typography>
                <Typography fontSize={20} fontWeight={800} color="#92400e" sx={{ mt: 0.4 }}>
                  {progressData.streak || 1}d
                </Typography>
              </Box>
              <Box className="sidebar-stat-tile green">
                <Typography fontSize={11} color="#065f46">
                  {t.xpSuffix}
                </Typography>
                <Typography fontSize={20} fontWeight={800} color="#065f46" sx={{ mt: 0.4 }}>
                  {progressData.xp || 0}
                </Typography>
              </Box>
            </Box>

            <Box sx={{ mt: 2 }}>
              <Typography fontSize={12} fontWeight={700} color="text.primary" sx={{ mb: 1 }}>
                {t.areasToReview}
              </Typography>
              <Stack direction="row" spacing={0.8} flexWrap="wrap" useFlexGap>
                {langStats.areasToReview.length > 0 ? (
                  langStats.areasToReview.map((area) => (
                    <button
                      key={area.id}
                      type="button"
                      className="review-area-pill"
                      onClick={() => openLessonAtStart(area, 0)}
                    >
                      {ne ? area.tagNe : area.tagEn}
                    </button>
                  ))
                ) : (
                  <span className="caught-up-pill">{t.allCaughtUp}</span>
                )}
              </Stack>
            </Box>
          </Paper>
        </Box>
      </Box>
    </Stack>
  );
}
