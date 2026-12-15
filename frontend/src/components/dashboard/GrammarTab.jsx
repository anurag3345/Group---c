import { useEffect, useState } from "react";
import { Box, Paper, Stack, Typography } from "@mui/material";
import { useLearning } from "../../context/LearningContext";
import { getCurriculum } from "../../data/curriculumIndex";

export default function GrammarTab() {
  const { targetLanguage, uiLanguage, t } = useLearning();
  const ne = uiLanguage === "ne";
  const curriculum = getCurriculum(targetLanguage);
  const grammarList = curriculum.grammar || [];
  const [selectedOpts, setSelectedOpts] = useState({});

  useEffect(() => {
    setSelectedOpts({});
  }, [targetLanguage]);

  return (
    <Stack spacing={2}>
      {grammarList.map((g) => {
        const picked = selectedOpts[g.id];
        return (
          <Paper key={g.id} className="content-card" elevation={0}>
            <Typography fontSize={16} fontWeight={800} color="text.primary">
              {ne ? g.titleNe : g.titleEn}
            </Typography>
            <Typography fontSize={13} color="text.secondary" sx={{ mt: 0.8, lineHeight: 1.65 }}>
              {ne ? g.explanationNe : g.explanationEn}
            </Typography>

            <Box className="sentence-pattern-box">
              <Typography className="pattern-eyebrow">{t.sentencePattern}</Typography>
              <Typography fontSize={15} fontWeight={800} color="text.primary" sx={{ mt: 0.4 }}>
                {g.pattern}
              </Typography>
            </Box>

            <Typography fontSize={12} fontWeight={700} color="text.secondary" sx={{ mt: 1.8, mb: 1 }}>
              {t.wordBreakdown}
            </Typography>
            <Stack direction="row" spacing={1.2} flexWrap="wrap" useFlexGap>
              {g.breakdown.map((b, idx) => (
                <Box key={idx} className="breakdown-token-card">
                  <Typography fontSize={14} fontWeight={700} color="text.primary">
                    {b.token}
                  </Typography>
                  <Typography fontSize={11.5} color="text.secondary" sx={{ mt: 0.3 }}>
                    {ne ? b.roleNe : b.roleEn}
                  </Typography>
                </Box>
              ))}
            </Stack>

            <Box sx={{ mt: 2, pt: 1.6, borderTop: "1px solid #eef1f6" }}>
              <Typography fontSize={12.5} fontWeight={700} color="text.primary" sx={{ mb: 1 }}>
                {t.quickGrammarPractice}{" "}
                <span style={{ fontWeight: 600 }}>
                  {ne ? g.quiz.questionNe : g.quiz.questionEn}
                </span>
              </Typography>
              <Box className="grammar-quiz-grid">
                {g.quiz.options.map((opt, idx) => {
                  const isPicked = picked === idx;
                  const isCorrect = idx === g.quiz.answerIndex;
                  return (
                    <button
                      key={idx}
                      type="button"
                      className={`grammar-opt-btn ${
                        isPicked ? (isCorrect ? "correct" : "wrong") : ""
                      }`}
                      onClick={() =>
                        setSelectedOpts((prev) => ({ ...prev, [g.id]: idx }))
                      }
                    >
                      {ne ? opt.ne : opt.en}
                    </button>
                  );
                })}
              </Box>
            </Box>
          </Paper>
        );
      })}
    </Stack>
  );
}
