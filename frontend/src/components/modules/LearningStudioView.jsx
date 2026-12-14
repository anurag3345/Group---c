import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  Grid2 as Grid,
  IconButton,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import BookmarkBorderRoundedIcon from '@mui/icons-material/BookmarkBorderRounded';
import BookmarkRoundedIcon from '@mui/icons-material/BookmarkRounded';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import VolumeUpOutlinedIcon from '@mui/icons-material/VolumeUpOutlined';
import { STUDIO_SAMPLES, TARGET_LANGUAGES } from '../../data/polyglotData';

/**
 * Multilingual Learning & Grammar Studio matching Image 4.
 */
export default function LearningStudioView({
  targetLang,
  supportLang,
  savedVocab,
  onToggleSaveVocab,
}) {
  const langObj = TARGET_LANGUAGES.find((l) => l.code === targetLang) || TARGET_LANGUAGES[3];
  const sample = STUDIO_SAMPLES[targetLang] || STUDIO_SAMPLES.en;

  const [inputText, setInputText] = useState(sample.sentence);
  const [difficulty, setDifficulty] = useState('Easy');
  const [selectedOption, setSelectedOption] = useState('');
  const [analyzedNotice, setAnalyzedNotice] = useState(false);

  useEffect(() => {
    setInputText(sample.sentence);
    setSelectedOption('');
    setAnalyzedNotice(false);
  }, [targetLang, sample.sentence]);

  const quiz = sample.quizzes[difficulty];

  const handleListen = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(inputText);
      const langMap = { en: 'en-US', ja: 'ja-JP', ko: 'ko-KR', es: 'es-ES' };
      utterance.lang = langMap[targetLang] || 'en-US';
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <Stack spacing={2.5}>
      {/* Header Bar */}
      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          borderRadius: 3.5,
          border: '1px solid #E5E9F2',
          bgcolor: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 800 }}>
            {langObj.tag.toLowerCase()} {langObj.name} Learning &amp; Grammar Studio
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Powered by Gemini &amp; Groq Prompts • Explanations in{' '}
            <Box component="span" sx={{ color: '#0D9488', fontWeight: 700 }}>
              {supportLang === 'ne' ? 'Nepali (नेपाली)' : 'English'}
            </Box>
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.25}>
          <Button
            variant="outlined"
            size="small"
            startIcon={<RefreshRoundedIcon fontSize="small" />}
            onClick={() => {
              setInputText(sample.sentence);
              setAnalyzedNotice(false);
            }}
            sx={{ borderColor: '#E2E8F0', color: '#475569' }}
          >
            Reset Sample
          </Button>
          <Button
            variant="contained"
            size="small"
            startIcon={<AutoAwesomeRoundedIcon fontSize="small" />}
            onClick={() => setAnalyzedNotice(true)}
            sx={{ bgcolor: '#434EC7', px: 2 }}
          >
            {analyzedNotice ? 'Analyzed ✓' : 'Analyze Sentence'}
          </Button>
        </Stack>
      </Paper>

      {/* Top Row: Target Text + Bilingual Translation Output */}
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              borderRadius: 3.5,
              border: '1px solid #E5E9F2',
              bgcolor: '#FFFFFF',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <Box>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                <Typography variant="caption" sx={{ fontWeight: 700, color: '#94A3B8', letterSpacing: '0.05em' }}>
                  TARGET TEXT ({langObj.name.toUpperCase()})
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Script: {langObj.script}
                </Typography>
              </Stack>

              <TextField
                multiline
                rows={4}
                fullWidth
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                sx={{
                  mb: 2,
                  '& .MuiOutlinedInput-root': {
                    bgcolor: '#FAFBFD',
                    fontSize: '0.95rem',
                    fontWeight: 500,
                  },
                }}
              />
            </Box>

            <Box
              sx={{
                px: 1.5,
                py: 0.9,
                borderRadius: 2.5,
                bgcolor: '#F8FAFC',
                border: '1px solid #EEF2F7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1,
              }}
            >
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ fontStyle: 'italic', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
              >
                {sample.ipa}
              </Typography>
              <Button
                size="small"
                startIcon={<VolumeUpOutlinedIcon fontSize="small" />}
                onClick={handleListen}
                sx={{ color: '#434EC7', flexShrink: 0, fontSize: '0.78rem' }}
              >
                Listen
              </Button>
            </Box>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              borderRadius: 3.5,
              border: '1px solid #E5E9F2',
              bgcolor: '#FFFFFF',
              height: '100%',
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
              <Typography variant="caption" sx={{ fontWeight: 700, color: '#0D9488', letterSpacing: '0.05em' }}>
                ⇄ BILINGUAL TRANSLATION OUTPUT
              </Typography>
              <Chip
                label="EN + NE Ready"
                size="small"
                sx={{ height: 22, fontSize: '0.7rem', fontWeight: 700, bgcolor: '#ECFDF5', color: '#059669' }}
              />
            </Stack>

            <Stack spacing={1.5}>
              <Box
                sx={{
                  p: 2,
                  borderRadius: 3,
                  bgcolor: '#F4F7FF',
                  border: '1px solid #DCE4FA',
                }}
              >
                <Typography variant="caption" sx={{ fontWeight: 700, color: '#434EC7', display: 'block', mb: 0.5 }}>
                  GB ENGLISH TRANSLATION
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  {sample.enTranslation}
                </Typography>
              </Box>

              <Box
                sx={{
                  p: 2,
                  borderRadius: 3,
                  bgcolor: '#F0FDFA',
                  border: '1px solid #CCFBF1',
                }}
              >
                <Typography variant="caption" sx={{ fontWeight: 700, color: '#0D9488', display: 'block', mb: 0.5 }}>
                  NP नेपाली अनुवाद (NEPALI)
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  {sample.neTranslation}
                </Typography>
              </Box>
            </Stack>
          </Paper>
        </Grid>
      </Grid>

      {/* Middle Row: Sentence Structure & Grammar Breakdown */}
      <Paper
        elevation={0}
        sx={{
          p: 2.75,
          borderRadius: 3.5,
          border: '1px solid #E5E9F2',
          bgcolor: '#FFFFFF',
        }}
      >
        <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
          Sentence Structure &amp; Grammar Breakdown
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
          Token-by-token syntactic explanation in {supportLang === 'ne' ? 'Nepali' : 'English'}
        </Typography>

        <Grid container spacing={1.75}>
          {sample.tokens.map((tok) => (
            <Grid key={tok.phrase} size={{ xs: 12, sm: 6, lg: 3 }}>
              <Box
                sx={{
                  p: 2,
                  height: '100%',
                  borderRadius: 3,
                  border: '1px solid #EEF2F7',
                  bgcolor: '#FAFBFD',
                }}
              >
                <Typography variant="body2" sx={{ fontWeight: 700, color: '#31358C', mb: 0.75 }}>
                  {tok.phrase}
                </Typography>
                <Chip
                  label={tok.role}
                  size="small"
                  sx={{
                    height: 22,
                    fontSize: '0.7rem',
                    fontWeight: 600,
                    bgcolor: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    mb: 1.25,
                  }}
                />
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.55 }}>
                  {supportLang === 'ne' ? tok.ne : tok.en}
                </Typography>
              </Box>
            </Grid>
          ))}
        </Grid>
      </Paper>

      {/* Bottom Row: Key Vocabulary Cards + Practice Quiz */}
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, lg: 6 }}>
          <Paper
            elevation={0}
            sx={{
              p: 2.75,
              borderRadius: 3.5,
              border: '1px solid #E5E9F2',
              bgcolor: '#FFFFFF',
              height: '100%',
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                Key Vocabulary Cards
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Click bookmark to save
              </Typography>
            </Stack>

            <Grid container spacing={1.5}>
              {sample.vocab.map((item) => {
                const isSaved = savedVocab.some((v) => v.word === item.word);
                return (
                  <Grid key={item.word} size={{ xs: 12, sm: 6 }}>
                    <Box
                      sx={{
                        p: 1.75,
                        borderRadius: 3,
                        border: '1px solid #EEF2F7',
                        bgcolor: '#FAFBFD',
                        height: '100%',
                      }}
                    >
                      <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>
                            {item.word}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                            {item.ipa}
                          </Typography>
                        </Box>
                        <IconButton
                          size="small"
                          onClick={() => onToggleSaveVocab(item)}
                          aria-label={`Bookmark ${item.word}`}
                          sx={{ color: isSaved ? '#434EC7' : '#94A3B8' }}
                        >
                          {isSaved ? (
                            <BookmarkRoundedIcon fontSize="small" />
                          ) : (
                            <BookmarkBorderRoundedIcon fontSize="small" />
                          )}
                        </IconButton>
                      </Stack>

                      <Typography variant="caption" sx={{ color: '#0D9488', fontWeight: 700, display: 'block', mt: 0.75 }}>
                        {supportLang === 'ne' ? item.ne : item.enMeaning}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ fontStyle: 'italic', display: 'block', mt: 0.5 }}>
                        {item.example}
                      </Typography>
                    </Box>
                  </Grid>
                );
              })}
            </Grid>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, lg: 6 }}>
          <Paper
            elevation={0}
            sx={{
              p: 2.75,
              borderRadius: 3.5,
              border: '1px solid #E5E9F2',
              bgcolor: '#FFFFFF',
              height: '100%',
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                Practice Quiz
              </Typography>
              <Stack direction="row" spacing={0.5} sx={{ p: 0.4, bgcolor: '#F1F4F9', borderRadius: 2 }}>
                {['Easy', 'Medium', 'Hard'].map((lvl) => (
                  <Button
                    key={lvl}
                    size="small"
                    onClick={() => {
                      setDifficulty(lvl);
                      setSelectedOption('');
                    }}
                    sx={{
                      minWidth: 0,
                      px: 1.25,
                      py: 0.35,
                      fontSize: '0.75rem',
                      borderRadius: 1.5,
                      bgcolor: difficulty === lvl ? '#FFFFFF' : 'transparent',
                      color: difficulty === lvl ? '#434EC7' : '#64748B',
                    }}
                  >
                    {lvl}
                  </Button>
                ))}
              </Stack>
            </Stack>

            <Box
              sx={{
                p: 2.25,
                borderRadius: 3,
                border: '1px solid #EEF2F7',
                bgcolor: '#FAFBFD',
              }}
            >
              <Typography variant="body2" sx={{ fontWeight: 600, mb: 2 }}>
                {quiz.question}
              </Typography>

              <Grid container spacing={1.25}>
                {quiz.options.map((opt) => {
                  const chosen = selectedOption === opt;
                  const isCorrect = opt === quiz.answer;
                  let borderColor = '#E2E8F0';
                  let bgcolor = '#FFFFFF';
                  if (selectedOption) {
                    if (isCorrect) {
                      borderColor = '#10B981';
                      bgcolor = '#ECFDF5';
                    } else if (chosen) {
                      borderColor = '#EF4444';
                      bgcolor = '#FEF2F2';
                    }
                  }

                  return (
                    <Grid key={opt} size={{ xs: 12, sm: 6 }}>
                      <Button
                        fullWidth
                        variant="outlined"
                        onClick={() => setSelectedOption(opt)}
                        sx={{
                          justifyContent: 'flex-start',
                          py: 1.1,
                          px: 1.5,
                          borderColor,
                          bgcolor,
                          color: '#1E293B',
                          fontWeight: 500,
                          fontSize: '0.84rem',
                        }}
                      >
                        {opt}
                      </Button>
                    </Grid>
                  );
                })}
              </Grid>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Stack>
  );
}
