import { useNavigate } from "react-router-dom";
import { Box, Button, Paper, Stack, Typography } from "@mui/material";
import { useLearning } from "../../context/LearningContext";
import { getCurriculum } from "../../data/curriculumIndex";

export default function TestsHistoryTab() {
  const { targetLanguage, uiLanguage, getLangProgress, saveLessonCheckpoint, t } = useLearning();
  const navigate = useNavigate();
  const ne = uiLanguage === "ne";
  const curriculum = getCurriculum(targetLanguage);
  const langState = getLangProgress(targetLanguage);
  const history = langState.test_history || [];

  const handleRetake = (lessonId) => {
    saveLessonCheckpoint(targetLanguage, lessonId, 2);
    navigate("/learning", { state: { lessonId, step: 2 } });
  };

  return (
    <Paper className="content-card" elevation={0}>
      <Typography fontSize={16} fontWeight={800} sx={{ mb: 2 }}>
        {t.testsHistoryTitle}
      </Typography>

      {history.length === 0 ? (
        <Box sx={{ py: 4, textAlign: "center" }}>
          <Typography fontSize={13.5} color="text.secondary" sx={{ mb: 2 }}>
            {t.noTestsYet}
          </Typography>
          <Button
            className="listen-purple-btn"
            onClick={() => {
              const first = curriculum.lessons[0];
              if (first) {
                saveLessonCheckpoint(targetLanguage, first.id, 0);
                navigate("/learning", { state: { lessonId: first.id, step: 0 } });
              }
            }}
          >
            {t.startFirstTest}
          </Button>
        </Box>
      ) : (
        <Stack spacing={1.2}>
          {history.map((item) => {
            const lessonMeta = curriculum.lessons.find((l) => l.id === item.lesson_id);
            const title = lessonMeta
              ? `${lessonMeta.number}. ${ne ? lessonMeta.titleNe : lessonMeta.titleEn}`
              : `${item.lesson_number || ""}. ${item.lesson_title}`;
            const pass = item.score >= 70;
            return (
              <Paper key={item.lesson_id} className="test-history-row" elevation={0}>
                <Box>
                  <Typography fontSize={14} fontWeight={700} color="text.primary">
                    {title}
                  </Typography>
                  <Typography fontSize={12} color="text.secondary" sx={{ mt: 0.3 }}>
                    {item.date} • {item.correct}/{item.total} {t.correctWord} • {item.duration_sec}s
                  </Typography>
                </Box>
                <Stack direction="row" alignItems="center" spacing={1.2}>
                  <span className={`score-badge ${pass ? "pass" : "warn"}`}>
                    {item.score}%
                  </span>
                  <Button
                    size="small"
                    variant="outlined"
                    className="neutral-outline-btn"
                    onClick={() => handleRetake(item.lesson_id)}
                  >
                    {t.retakeTest}
                  </Button>
                </Stack>
              </Paper>
            );
          })}
        </Stack>
      )}
    </Paper>
  );
}
