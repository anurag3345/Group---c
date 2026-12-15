import { useEffect, useMemo, useState } from "react";
import { Alert, Box, Button, IconButton, Paper, Stack, Typography } from "@mui/material";
import VolumeUpRoundedIcon from "@mui/icons-material/VolumeUpRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import { useLearning } from "../../context/LearningContext";
import { getCurriculum, speakText } from "../../data/curriculumIndex";

export default function VocabularyTab() {
  const { targetLanguage, uiLanguage, awardPracticeXp, t } = useLearning();
  const ne = uiLanguage === "ne";
  const curriculum = getCurriculum(targetLanguage);
  const categories = curriculum.vocabCategories || [];

  const [catIdx, setCatIdx] = useState(0);
  const [flipped, setFlipped] = useState({});
  const [matchSeed, setMatchSeed] = useState(0);
  const [selectedWord, setSelectedWord] = useState(null);
  const [matchedWords, setMatchedWords] = useState([]);
  const [wrongFlash, setWrongFlash] = useState(null);

  useEffect(() => {
    setCatIdx(0);
    setFlipped({});
    setSelectedWord(null);
    setMatchedWords([]);
  }, [targetLanguage]);

  useEffect(() => {
    setFlipped({});
    setSelectedWord(null);
    setMatchedWords([]);
  }, [catIdx, matchSeed]);

  const activeCategory = categories[catIdx] || categories[0];
  const items = activeCategory?.items || [];

  const shuffledMeanings = useMemo(() => {
    const arr = [...items];
    // Deterministic shuffle per seed so New Round reorders cleanly
    for (let i = arr.length - 1; i > 0; i--) {
      const j = (i + matchSeed + catIdx + 1) % arr.length;
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    if (arr.length > 1 && arr[0].word === items[0]?.word) {
      arr.push(arr.shift());
    }
    return arr;
  }, [items, matchSeed, catIdx]);

  const handleMeaningClick = (item) => {
    if (!selectedWord || matchedWords.includes(item.word)) return;
    if (selectedWord === item.word) {
      const next = [...matchedWords, item.word];
      setMatchedWords(next);
      setSelectedWord(null);
      if (next.length === items.length) {
        awardPracticeXp(targetLanguage, `vocab-match-${activeCategory.id}-${matchSeed}`, 10, 1);
      }
    } else {
      setWrongFlash(item.word);
      setTimeout(() => setWrongFlash(null), 550);
    }
  };

  if (!activeCategory) return null;

  return (
    <Stack spacing={2}>
      <Paper className="content-card" elevation={0}>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 1.5 }}>
          {categories.map((c, idx) => (
            <button
              key={c.id}
              type="button"
              className={`subtab-pill ${catIdx === idx ? "active" : ""}`}
              onClick={() => setCatIdx(idx)}
            >
              {ne ? c.labelNe : c.labelEn}
            </button>
          ))}
        </Stack>

        <Typography fontSize={12} color="text.secondary" sx={{ mb: 1.8 }}>
          {t.vocabFlipHint}
        </Typography>

        <Box className="vocab-flashcard-grid">
          {items.map((item) => {
            const isFlipped = Boolean(flipped[item.word]);
            return (
              <Paper
                key={item.word}
                elevation={0}
                className={`vocab-flashcard ${isFlipped ? "flipped" : ""}`}
                onClick={() =>
                  setFlipped((prev) => ({ ...prev, [item.word]: !prev[item.word] }))
                }
              >
                {!isFlipped ? (
                  <Stack justifyContent="space-between" sx={{ height: "100%" }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                      <Box>
                        <Typography fontSize={22} fontWeight={800} color="text.primary">
                          {item.word}
                        </Typography>
                        <Typography fontSize={12.5} fontWeight={600} color="primary.main" sx={{ mt: 0.3 }}>
                          {item.reading}
                        </Typography>
                      </Box>
                      <IconButton
                        size="small"
                        className="audio-square-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          speakText(item.word, targetLanguage);
                        }}
                      >
                        <VolumeUpRoundedIcon fontSize="small" />
                      </IconButton>
                    </Stack>
                    <Typography fontSize={11} color="text.secondary" sx={{ mt: 2 }}>
                      {t.vocabFlipHint} ↺
                    </Typography>
                  </Stack>
                ) : (
                  <Stack justifyContent="space-between" sx={{ height: "100%" }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                      <Box>
                        <Typography fontSize={11} fontWeight={700} color="primary.main">
                          {t.vocabMeaningLabel}
                        </Typography>
                        <Typography fontSize={17} fontWeight={800} color="text.primary">
                          {ne ? item.meaningNe : item.meaningEn}
                        </Typography>
                      </Box>
                      <IconButton
                        size="small"
                        className="audio-square-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          speakText(item.example, targetLanguage);
                        }}
                      >
                        <VolumeUpRoundedIcon fontSize="small" />
                      </IconButton>
                    </Stack>
                    <Box sx={{ mt: 1.2, pt: 1, borderTop: "1px dashed #e2e8f0" }}>
                      <Typography fontSize={12.5} fontWeight={600} color="text.primary">
                        {item.example}
                      </Typography>
                      <Typography fontSize={11.5} color="text.secondary">
                        {ne ? item.exampleMeaningNe : item.exampleMeaningEn}
                      </Typography>
                    </Box>
                  </Stack>
                )}
              </Paper>
            );
          })}
        </Box>
      </Paper>

      <Paper className="content-card" elevation={0}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
          <Box>
            <Typography fontSize={15} fontWeight={800}>
              {t.matchTitle}
            </Typography>
            <Typography fontSize={12} color="text.secondary">
              {t.matchSub}
            </Typography>
          </Box>
          <Button
            size="small"
            variant="outlined"
            startIcon={<RefreshRoundedIcon fontSize="small" />}
            className="neutral-outline-btn"
            onClick={() => setMatchSeed((s) => s + 1)}
          >
            {t.newRound}
          </Button>
        </Stack>

        {matchedWords.length === items.length && items.length > 0 && (
          <Alert severity="success" sx={{ mb: 1.5, borderRadius: 2 }}>
            {t.matchDone}
          </Alert>
        )}

        <Box className="match-grid">
          <Stack spacing={1}>
            {items.map((item) => {
              const isMatched = matchedWords.includes(item.word);
              const isSelected = selectedWord === item.word;
              return (
                <button
                  key={item.word}
                  type="button"
                  disabled={isMatched}
                  className={`match-item-btn ${isSelected ? "selected" : ""} ${
                    isMatched ? "matched" : ""
                  }`}
                  onClick={() => setSelectedWord(item.word)}
                >
                  {item.word}
                </button>
              );
            })}
          </Stack>
          <Stack spacing={1}>
            {shuffledMeanings.map((item) => {
              const isMatched = matchedWords.includes(item.word);
              const isWrong = wrongFlash === item.word;
              return (
                <button
                  key={`${item.word}-m`}
                  type="button"
                  disabled={isMatched}
                  className={`match-item-btn ${isMatched ? "matched" : ""} ${
                    isWrong ? "wrong" : ""
                  }`}
                  onClick={() => handleMeaningClick(item)}
                >
                  {ne ? item.meaningNe : item.meaningEn}
                </button>
              );
            })}
          </Stack>
        </Box>
      </Paper>
    </Stack>
  );
}
