import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Alert, Box, Button, Chip, CircularProgress, Divider, IconButton,
  MenuItem, Paper, Stack, TextField, Typography
} from "@mui/material";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import VolumeUpRoundedIcon from "@mui/icons-material/VolumeUpRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import CancelRoundedIcon from "@mui/icons-material/CancelRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import { useLearning } from "../context/LearningContext";
import { getLangMeta } from "../data/i18n";
import { getCurriculum, speakText } from "../data/curriculumIndex";
import { learningApi } from "../api/client";
import AIResponse from "../components/AIResponse";
import { getReadableError } from "../utils/aiResponse";

const datasetLangs = [
  { value: "ja", label: "English → Japanese" },
  { value: "ko", label: "English → Korean" },
  { value: "es", label: "English → Spanish" },
  { value: "ne", label: "English → Nepali" },
];

export default function Learning() {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    targetLanguage,
    uiLanguage,
    profileLoaded,
    getLangProgress,
    saveLessonCheckpoint,
    recordTestResult,
    t,
  } = useLearning();

  const ne = uiLanguage === "ne";
  const activeMeta = getLangMeta(targetLanguage);
  const curriculum = getCurriculum(targetLanguage);
  const lessons = curriculum.lessons || [];
  const langStats = getLangProgress(targetLanguage);

  const [viewMode, setViewMode] = useState(
    location.state?.openStudio ? "studio" : "lesson"
  );

  // Determine active lesson (either passed via navigation state or where user left off)
  const initialLessonId = location.state?.lessonId || langStats.resumeLesson?.id || lessons[0]?.id;
  const [activeLessonId, setActiveLessonId] = useState(initialLessonId);
  const [step, setStep] = useState(
    location.state?.step !== undefined ? location.state.step : langStats.resumeStep || 0
  );
  const [isResumed, setIsResumed] = useState(Boolean(location.state?.resumed));

  // Sync when targetLanguage changes, profile loads, or location.state changes
  useEffect(() => {
    if (location.state?.openStudio) {
      setViewMode("studio");
      return;
    }
    setViewMode("lesson");
    const targetId = location.state?.lessonId || getLangProgress(targetLanguage).resumeLesson?.id || lessons[0]?.id;
    const targetStep =
      location.state?.step !== undefined
        ? location.state.step
        : getLangProgress(targetLanguage).resumeStep || 0;
    setActiveLessonId(targetId);
    setStep(targetStep);
    setIsResumed(Boolean(location.state?.resumed));
  }, [targetLanguage, location.state, profileLoaded]);

  const activeLesson = useMemo(
    () => lessons.find((l) => l.id === activeLessonId) || lessons[0],
    [lessons, activeLessonId]
  );

  // Practice state (Step 1)
  const [practiceIdx, setPracticeIdx] = useState(0);
  const [practiceInput, setPracticeInput] = useState("");
  const [practiceFeedback, setPracticeFeedback] = useState(null);

  // Quiz state (Step 2)
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizResult, setQuizResult] = useState(null);
  const testStartRef = useRef(Date.now());

  useEffect(() => {
    setPracticeIdx(0);
    setPracticeInput("");
    setPracticeFeedback(null);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizResult(null);
    testStartRef.current = Date.now();
  }, [activeLesson?.id, targetLanguage]);

  useEffect(() => {
    if (step === 2) {
      testStartRef.current = Date.now();
    }
  }, [step]);

  const goToStep = (nextStep) => {
    setStep(nextStep);
    if (activeLesson) {
      saveLessonCheckpoint(targetLanguage, activeLesson.id, nextStep);
    }
  };

  const practiceItems = activeLesson?.items || [];
  const currentPracticeItem = practiceItems[practiceIdx % Math.max(1, practiceItems.length)];

  const handleCheckPractice = () => {
    if (!currentPracticeItem) return;
    const guess = practiceInput.trim().toLowerCase();
    const expectedReading = (currentPracticeItem.reading || "").toLowerCase();
    const expectedMeaning = (
  (ne ? currentPracticeItem.meaningNe : currentPracticeItem.meaningEn) || ""
).toLowerCase();
    const ok =
      guess.length > 0 &&
      (expectedReading.includes(guess) ||
        guess.includes(expectedReading.split(" ")[0]) ||
        expectedMeaning.includes(guess));
    setPracticeFeedback(ok ? "correct" : "hint");
  };

  const handleSubmitQuiz = () => {
    if (!activeLesson?.quiz) return;
    const questions = activeLesson.quiz;
    let correct = 0;
    questions.forEach((q, idx) => {
      if (quizAnswers[idx] === q.ans) correct += 1;
    });
    const total = questions.length;
    const score = Math.round((correct / total) * 100);
    const durationSec = Math.max(5, Math.round((Date.now() - testStartRef.current) / 1000));
    setQuizSubmitted(true);
    setQuizResult({ score, correct, total, durationSec, passed: score >= 70 });
    recordTestResult(targetLanguage, activeLesson, {
      score,
      correct,
      total,
      durationSec,
    });
  };

  const handleRetake = () => {
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizResult(null);
    testStartRef.current = Date.now();
  };

  const handleNextLesson = () => {
    const next = lessons.find((l) => l.number === activeLesson.number + 1);
    if (next) {
      setActiveLessonId(next.id);
      setStep(0);
      setIsResumed(false);
      saveLessonCheckpoint(targetLanguage, next.id, 0);
    } else {
      navigate("/");
    }
  };

  // Optional AI Studio state
  const [text, setText] = useState("");
  const [aiResult, setAiResult] = useState(null);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiError, setAiError] = useState("");
  const [examples, setExamples] = useState([]);
  const [examplesError, setExamplesError] = useState("");
  const [datasetBusy, setDatasetBusy] = useState(false);
  const [datasetResult, setDatasetResult] = useState(null);
  const [datasetError, setDatasetError] = useState("");
  const datasetLang = targetLanguage === "en" ? "ne" : targetLanguage;

  const loadExamples = async () => {
    setDatasetBusy(true);
    setExamplesError("");
    try {
      const res = await learningApi.datasetExamples(datasetLang, 4);
      setExamples(res.data.examples || []);
    } catch (e) {
      setExamples([]);
      setExamplesError(getReadableError(e, "Could not load sentence examples."));
    } finally {
      setDatasetBusy(false);
    }
  };

  useEffect(() => {
    if (viewMode === "studio") {
      loadExamples();
    }
  }, [viewMode, targetLanguage]);

  const generateDatasetLesson = async () => {
    setDatasetBusy(true);
    setDatasetError("");
    setDatasetResult(null);
    try {
      const response = await learningApi.datasetLesson({
        language: datasetLang,
        explanation_language: uiLanguage,
        difficulty: "easy",
      });
      setDatasetResult(response.data);
    } catch (e) {
      setDatasetError(getReadableError(
        e,
        "Could not generate a dataset lesson. Check the backend and AI provider."
      ));
    } finally {
      setDatasetBusy(false);
    }
  };

  const runAiTask = async (task) => {
    setAiBusy(true);
    setAiError("");
    setAiResult(null);
    try {
      const data =
        task === "translate"
          ? (await learningApi.translate({ text, source_language: "auto", target_language: targetLanguage })).data
          : (await learningApi.task(task, { text, language: targetLanguage, explanation_language: uiLanguage, difficulty: "easy" })).data;
      setAiResult(data);
    } catch (e) {
      setAiError(getReadableError(e, "The request failed. Please try again."));
    } finally {
      setAiBusy(false);
    }
  };

  if (!activeLesson) return null;

  return (
    <Stack spacing={2.2}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
        <Button
          size="small"
          variant="outlined"
          className="neutral-outline-btn"
          startIcon={<ArrowBackRoundedIcon fontSize="small" />}
          onClick={() => navigate("/")}
        >
          {t.backToDashboard}
        </Button>

        <Stack direction="row" spacing={1}>
          <Button
            size="small"
            className={viewMode === "lesson" ? "subtab-pill active" : "subtab-pill"}
            onClick={() => setViewMode("lesson")}
          >
            {activeMeta.flag} {ne ? "पाठ अभ्यास" : "Guided Lesson"}
          </Button>
          <Button
            size="small"
            className={viewMode === "studio" ? "subtab-pill active" : "subtab-pill"}
            startIcon={<AutoAwesomeRoundedIcon sx={{ fontSize: 15 }} />}
            onClick={() => setViewMode("studio")}
          >
            {t.aiStudio}
          </Button>
        </Stack>
      </Stack>

      {viewMode === "lesson" ? (
        <Paper className="content-card" elevation={0}>
          {/* Lesson Header & Stepper */}
          <Stack
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", md: "center" }}
            gap={1.5}
            sx={{ pb: 2, borderBottom: "1px solid #eef1f6" }}
          >
            <Box>
              <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap">
                <span className="hero-level-pill">
                  {activeMeta.flag} {ne ? activeMeta.nameNe : activeMeta.name}
                </span>
                <span className="lesson-tag-chip">
                  {ne ? activeLesson.tagNe : activeLesson.tagEn}
                </span>
                {isResumed && (
                  <Chip
                    size="small"
                    color="primary"
                    variant="outlined"
                    label={t.resumeBadge}
                    sx={{ fontWeight: 600, fontSize: 11 }}
                  />
                )}
              </Stack>
              <Typography fontSize={20} fontWeight={800} sx={{ mt: 1 }}>
                {activeLesson.number}. {ne ? activeLesson.titleNe : activeLesson.titleEn}
              </Typography>
            </Box>

            <Stack direction="row" spacing={0.8} flexWrap="wrap">
              {[t.stepOverview, t.stepPractice, t.stepTest].map((label, idx) => (
                <button
                  key={label}
                  type="button"
                  className={`subtab-pill ${step === idx ? "active" : ""}`}
                  onClick={() => goToStep(idx)}
                >
                  {label}
                </button>
              ))}
            </Stack>
          </Stack>

          {/* Step 0: Lesson Start / Overview */}
          {step === 0 && (
            <Box sx={{ mt: 2.5 }}>
              <Box className="sentence-pattern-box" sx={{ mt: 0 }}>
                <Typography fontSize={14} lineHeight={1.75} color="text.primary">
                  {ne ? activeLesson.explanationNe : activeLesson.explanationEn}
                </Typography>
              </Box>

              <Box className="lesson-items-grid" sx={{ mt: 2.2 }}>
                {activeLesson.items?.map((item, idx) => (
                  <Paper key={idx} className="lesson-concept-card" elevation={0}>
                    <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                      <Typography fontSize={26} fontWeight={800} color="text.primary">
                        {item.char}
                      </Typography>
                      <Stack direction="row" spacing={0.5}>
                        <IconButton
                          size="small"
                          className="soft-audio-icon"
                          onClick={() => speakText(item.char, targetLanguage, 1.0)}
                          title={t.listen}
                        >
                          <VolumeUpRoundedIcon fontSize="small" />
                        </IconButton>
                      </Stack>
                    </Stack>
                    <Typography fontSize={13} fontWeight={700} color="primary.main" sx={{ mt: 0.6 }}>
                      {item.reading}
                    </Typography>
                    <Typography fontSize={12.5} color="text.secondary" sx={{ mt: 0.4 }}>
                      {ne ? item.meaningNe : item.meaningEn}
                    </Typography>
                  </Paper>
                ))}
              </Box>

              <Stack direction="row" justifyContent="flex-end" sx={{ mt: 3 }}>
                <Button
                  className="listen-purple-btn"
                  endIcon={<ArrowForwardRoundedIcon />}
                  onClick={() => goToStep(1)}
                  sx={{ px: 2.5, py: 1 }}
                >
                  {t.startPracticeBtn}
                </Button>
              </Stack>
            </Box>
          )}

          {/* Step 1: Guided Practice */}
          {step === 1 && currentPracticeItem && (
            <Box sx={{ mt: 2.5 }}>
              <Paper className="pronounce-card" elevation={0}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                  <Typography fontSize={13} fontWeight={700} color="text.secondary">
                    {ne ? "अभ्यास कार्ड" : "Practice Card"} {(practiceIdx % practiceItems.length) + 1} /{" "}
                    {practiceItems.length}
                  </Typography>
                  <Button
                    size="small"
                    className="listen-purple-btn"
                    startIcon={<VolumeUpRoundedIcon fontSize="small" />}
                    onClick={() => speakText(currentPracticeItem.char, targetLanguage, 0.9)}
                  >
                    {t.listen}
                  </Button>
                </Stack>

                <Typography fontSize={36} fontWeight={800} textAlign="center" sx={{ my: 1.5 }}>
                  {currentPracticeItem.char}
                </Typography>
                <Typography fontSize={13} color="text.secondary" textAlign="center" sx={{ mb: 2 }}>
                  {ne ? currentPracticeItem.meaningNe : currentPracticeItem.meaningEn}
                </Typography>

                <Stack direction={{ xs: "column", sm: "row" }} spacing={1} maxWidth={480} mx="auto">
                  <TextField
                    fullWidth
                    size="small"
                    placeholder={t.typeAnswerPlaceholder}
                    value={practiceInput}
                    onChange={(e) => {
                      setPracticeInput(e.target.value);
                      setPracticeFeedback(null);
                    }}
                  />
                  <Button
                    variant="outlined"
                    className="neutral-outline-btn"
                    onClick={handleCheckPractice}
                  >
                    {t.checkAnswer}
                  </Button>
                </Stack>

                {practiceFeedback && (
                  <Alert
                    severity={practiceFeedback === "correct" ? "success" : "info"}
                    sx={{ mt: 2, maxWidth: 480, mx: "auto", borderRadius: 2 }}
                  >
                    {practiceFeedback === "correct"
                      ? `${t.correctCheck} (${currentPracticeItem.reading})`
                      : `${ne ? "उच्चारण / सङ्केत:" : "Reading / Hint:"} ${currentPracticeItem.reading}`}
                  </Alert>
                )}

                <Stack direction="row" justifyContent="center" spacing={1} sx={{ mt: 2 }}>
                  {practiceItems.map((it, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className={`subtab-pill ${practiceIdx % practiceItems.length === idx ? "active" : ""}`}
                      onClick={() => {
                        setPracticeIdx(idx);
                        setPracticeInput("");
                        setPracticeFeedback(null);
                      }}
                    >
                      {it.char}
                    </button>
                  ))}
                </Stack>
              </Paper>

              <Stack direction="row" justifyContent="space-between" sx={{ mt: 3 }}>
                <Button
                  variant="outlined"
                  className="neutral-outline-btn"
                  startIcon={<ArrowBackRoundedIcon />}
                  onClick={() => goToStep(0)}
                >
                  {t.prevStepBtn}
                </Button>
                <Button
                  className="listen-purple-btn"
                  endIcon={<ArrowForwardRoundedIcon />}
                  onClick={() => goToStep(2)}
                >
                  {t.startTestBtn}
                </Button>
              </Stack>
            </Box>
          )}

          {/* Step 2: End-of-Lesson Test */}
          {step === 2 && (
            <Box sx={{ mt: 2.5 }}>
              {quizSubmitted && quizResult && (
                <Alert
                  severity={quizResult.passed ? "success" : "warning"}
                  sx={{ mb: 2.5, borderRadius: 2.5 }}
                >
                  <Typography fontWeight={800} fontSize={14}>
                    {quizResult.passed ? t.testPassedTitle : t.testRetryTitle}
                  </Typography>
                  <Typography fontSize={13} sx={{ mt: 0.4 }}>
                    {t.yourScore}: <b>{quizResult.score}%</b> ({quizResult.correct}/{quizResult.total}{" "}
                    {t.correctWord} • {quizResult.durationSec}s)
                  </Typography>
                </Alert>
              )}

              <Stack spacing={2}>
                {activeLesson.quiz?.map((q, qIdx) => {
                  const opts = ne ? q.optsNe : q.optsEn;
                  const picked = quizAnswers[qIdx];
                  return (
                    <Paper key={qIdx} className="listen-quiz-card" elevation={0}>
                      <Typography fontSize={14} fontWeight={700} sx={{ mb: 1.4 }}>
                        {qIdx + 1}. {ne ? q.qNe : q.qEn}
                      </Typography>
                      <Stack spacing={1}>
                        {opts.map((optText, oIdx) => {
                          const isPicked = picked === oIdx;
                          const isCorrectOpt = q.ans === oIdx;
                          let cls = "listen-opt-btn";
                          if (quizSubmitted) {
                            if (isCorrectOpt) cls += " correct";
                            else if (isPicked && !isCorrectOpt) cls += " wrong";
                          } else if (isPicked) {
                            cls += " selected";
                          }
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              disabled={quizSubmitted}
                              className={cls}
                              onClick={() =>
                                setQuizAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))
                              }
                            >
                              <Stack direction="row" justifyContent="space-between" alignItems="center" width="100%">
                                <span>{optText}</span>
                                {quizSubmitted && isCorrectOpt && (
                                  <CheckCircleRoundedIcon sx={{ fontSize: 18, color: "#10b981" }} />
                                )}
                                {quizSubmitted && isPicked && !isCorrectOpt && (
                                  <CancelRoundedIcon sx={{ fontSize: 18, color: "#ef4444" }} />
                                )}
                              </Stack>
                            </button>
                          );
                        })}
                      </Stack>
                      {quizSubmitted && (
                        <Typography fontSize={12} color="text.secondary" sx={{ mt: 1.2 }}>
                          <b>{t.explanationLabel}:</b> {ne ? q.expNe : q.expEn}
                        </Typography>
                      )}
                    </Paper>
                  );
                })}
              </Stack>

              <Stack direction="row" justifyContent="space-between" sx={{ mt: 3 }} flexWrap="wrap" gap={1}>
                <Button
                  variant="outlined"
                  className="neutral-outline-btn"
                  startIcon={<ArrowBackRoundedIcon />}
                  onClick={() => goToStep(1)}
                >
                  {t.prevStepBtn}
                </Button>

                {!quizSubmitted ? (
                  <Button
                    className="listen-purple-btn"
                    disabled={Object.keys(quizAnswers).length < (activeLesson.quiz?.length || 0)}
                    onClick={handleSubmitQuiz}
                  >
                    {t.submitTestBtn}
                  </Button>
                ) : (
                  <Stack direction="row" spacing={1.2}>
                    <Button
                      variant="outlined"
                      className="neutral-outline-btn"
                      onClick={handleRetake}
                    >
                      {t.retakeLessonTest}
                    </Button>
                    {quizResult?.passed && (
                      <Button
                        className="listen-purple-btn"
                        endIcon={<ArrowForwardRoundedIcon />}
                        onClick={handleNextLesson}
                      >
                        {t.nextLessonBtn}
                      </Button>
                    )}
                  </Stack>
                )}
              </Stack>
            </Box>
          )}
        </Paper>
      ) : (
        /* AI Practice & Tatoeba Sentence Corpus Studio */
        <Stack spacing={2}>
          <Paper className="content-card" elevation={0}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
              <Box>
                <Typography fontSize={16} fontWeight={800}>
                  {t.aiStudio}
                </Typography>
                <Typography fontSize={12.5} color="text.secondary">
                  {ne
                    ? "आफ्नो वाक्य वा अनुच्छेद विश्लेषण गर्नुहोस् र Tatoeba वाक्य जोडीहरू हेर्नुहोस्।"
                    : "Analyze your own sentences with AI and study real parallel-sentence pairs."}
                </Typography>
              </Box>
              <Button
                size="small"
                variant="outlined"
                className="neutral-outline-btn"
                startIcon={<RefreshRoundedIcon fontSize="small" />}
                onClick={loadExamples}
                disabled={datasetBusy}
              >
                {t.newRound}
              </Button>
            </Stack>

            <Box className="learning-columns">
              <Box>
                <TextField
                  multiline
                  minRows={5}
                  fullWidth
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder={
                    ne
                      ? "अध्ययन गर्न वाक्य वा अनुच्छेद लेख्नुहोस्..."
                      : "Enter a sentence or paragraph to study..."
                  }
                />
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mt: 1.5 }}>
                  {["translate", "grammar", "vocabulary", "correction", "quiz"].map((task) => (
                    <Button
                      key={task}
                      size="small"
                      className="listen-purple-btn"
                      disabled={aiBusy || !text.trim()}
                      onClick={() => runAiTask(task)}
                    >
                      {task[0].toUpperCase() + task.slice(1)}
                    </Button>
                  ))}
                </Stack>
              </Box>
              <Paper className="pronounce-card" elevation={0}>
                {aiBusy ? (
                  <Stack alignItems="center" justifyContent="center" sx={{ py: 5 }}>
                    <CircularProgress size={24} />
                  </Stack>
                ) : aiError ? (
                  <Alert severity="error">{aiError}</Alert>
                ) : aiResult ? (
                  <AIResponse value={aiResult} />
                ) : (
                  <Typography fontSize={12.5} color="text.secondary">
                    {ne
                      ? "नतिजा हेर्न बायाँतर्फ पाठ लेखेर बटन थिच्नुहोस्।"
                      : "Enter text on the left and pick an AI action."}
                  </Typography>
                )}
              </Paper>
            </Box>

            <Divider sx={{ my: 2.5 }} />
            <Typography fontSize={14} fontWeight={700} sx={{ mb: 1.2 }}>
              {datasetLangs.find((d) => d.value === datasetLang)?.label}
            </Typography>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
              <Button
                size="small"
                className="listen-purple-btn"
                disabled={datasetBusy}
                onClick={generateDatasetLesson}
                startIcon={<AutoAwesomeRoundedIcon />}
              >
                {ne ? "डेटासेट पाठ बनाउनुहोस्" : "Generate Dataset Lesson"}
              </Button>
              {datasetBusy && <CircularProgress size={18} />}
            </Stack>
            {datasetError && <Alert severity="error" sx={{ mb: 1 }}>{datasetError}</Alert>}
            {datasetResult && (
              <Paper className="pronounce-card" elevation={0} sx={{ mb: 1.5 }}>
                <AIResponse value={datasetResult} />
              </Paper>
            )}
            {examplesError && <Alert severity="error" sx={{ mb: 1 }}>{examplesError}</Alert>}
            <Stack spacing={1}>
              {examples.map((ex, i) => (
                <Paper key={i} className="test-history-row" elevation={0}>
                  <Box>
                    <Typography fontSize={13.5} fontWeight={700}>
                      {ex.source_text}
                    </Typography>
                    <Typography fontSize={12.5} color="text.secondary">
                      {ex.target_text}
                    </Typography>
                  </Box>
                </Paper>
              ))}
            </Stack>
          </Paper>
        </Stack>
      )}
    </Stack>
  );
}
