import { useEffect, useState } from "react";
import { Box, Button, IconButton, Paper, Stack, Typography } from "@mui/material";
import VolumeUpRoundedIcon from "@mui/icons-material/VolumeUpRounded";
import MicNoneRoundedIcon from "@mui/icons-material/MicNoneRounded";
import { useLearning } from "../../context/LearningContext";
import { getCurriculum, speakText } from "../../data/curriculumIndex";

export default function ListeningSpeakingTab() {
  const { targetLanguage, uiLanguage, getLangProgress, awardPracticeXp, t } = useLearning();
  const ne = uiLanguage === "ne";
  const curriculum = getCurriculum(targetLanguage);
  const { identify = [], shadowing = [] } = curriculum.listening || {};
  const langState = getLangProgress(targetLanguage);
  const practicedList = langState.practiced_items || [];

  const [picked, setPicked] = useState({});

  useEffect(() => {
    setPicked({});
  }, [targetLanguage]);

  return (
    <Stack spacing={2}>
      <Paper className="content-card" elevation={0}>
        <Typography fontSize={16} fontWeight={800}>
          {t.listenIdentify}
        </Typography>
        <Typography fontSize={12.5} color="text.secondary" sx={{ mt: 0.3, mb: 2 }}>
          {t.listenIdentifySub}
        </Typography>

        <Stack spacing={1.8}>
          {identify.map((q, qIdx) => {
            const selected = picked[q.id];
            return (
              <Paper key={q.id} className="listen-quiz-card" elevation={0}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.4 }}>
                  <Button
                    size="small"
                    className="listen-purple-btn"
                    startIcon={<VolumeUpRoundedIcon fontSize="small" />}
                    onClick={() => speakText(q.audioText, targetLanguage, 0.9)}
                  >
                    {t.playNativeAudio}
                  </Button>
                  <Typography fontSize={12} fontWeight={700} color="text.secondary">
                    #{qIdx + 1}
                  </Typography>
                </Stack>

                <Box className="listen-options-grid">
                  {q.options.map((opt, idx) => {
                    const isPicked = selected === idx;
                    const isCorrect = idx === q.answerIndex;
                    return (
                      <button
                        key={idx}
                        type="button"
                        className={`listen-opt-btn ${
                          isPicked ? (isCorrect ? "correct" : "wrong") : ""
                        }`}
                        onClick={() =>
                          setPicked((prev) => ({ ...prev, [q.id]: idx }))
                        }
                      >
                        {ne ? opt.ne : opt.en}
                      </button>
                    );
                  })}
                </Box>
              </Paper>
            );
          })}
        </Stack>
      </Paper>

      <Paper className="content-card" elevation={0}>
        <Stack direction="row" alignItems="center" spacing={0.8}>
          <MicNoneRoundedIcon sx={{ fontSize: 19, color: "#4f46e5" }} />
          <Typography fontSize={16} fontWeight={800}>
            {t.shadowingTitle}
          </Typography>
        </Stack>
        <Typography fontSize={12.5} color="text.secondary" sx={{ mt: 0.3, mb: 2 }}>
          {t.shadowingSub}
        </Typography>

        <Stack spacing={1.2}>
          {shadowing.map((phrase) => {
            const done = practicedList.includes(phrase.id);
            return (
              <Paper key={phrase.id} className="shadowing-card" elevation={0}>
                <Box>
                  <Typography fontSize={15} fontWeight={800} color="text.primary">
                    {phrase.text}
                  </Typography>
                  <Typography fontSize={12} fontWeight={600} color="primary.main" sx={{ mt: 0.2 }}>
                    {phrase.reading}
                  </Typography>
                  <Typography fontSize={12} color="text.secondary" sx={{ mt: 0.2 }}>
                    {ne ? phrase.meaningNe : phrase.meaningEn}
                  </Typography>
                </Box>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <IconButton
                    size="small"
                    className="soft-audio-icon"
                    onClick={() => speakText(phrase.text, targetLanguage, 0.85)}
                  >
                    <VolumeUpRoundedIcon fontSize="small" />
                  </IconButton>
                  <Button
                    size="small"
                    className={done ? "practiced-done-btn" : "listen-purple-btn"}
                    onClick={() => awardPracticeXp(targetLanguage, phrase.id, 10, 1)}
                  >
                    {done ? t.practicedDoneBtn : t.practicedAloudBtn}
                  </Button>
                </Stack>
              </Paper>
            );
          })}
        </Stack>
      </Paper>
    </Stack>
  );
}
