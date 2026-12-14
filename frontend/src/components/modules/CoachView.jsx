import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  Grid2 as Grid,
  IconButton,
  LinearProgress,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import BusinessCenterOutlinedIcon from '@mui/icons-material/BusinessCenterOutlined';
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';
import MicNoneRoundedIcon from '@mui/icons-material/MicNoneRounded';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import { COACH_MODES, TARGET_LANGUAGES } from '../../data/polyglotData';

/**
 * Conversation & Interview Coach matching Image 6.
 */
export default function CoachView({ targetLang, supportLang }) {
  const [coachMode, setCoachMode] = useState('everyday');
  const [messages, setMessages] = useState(COACH_MODES.everyday.initialMessages);
  const [draft, setDraft] = useState('');

  const langObj = TARGET_LANGUAGES.find((l) => l.code === targetLang) || TARGET_LANGUAGES[3];
  const modeData = COACH_MODES[coachMode];

  useEffect(() => {
    setMessages(COACH_MODES[coachMode].initialMessages);
  }, [coachMode]);

  const handleSend = (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;

    const nextMessages = [
      ...messages,
      { sender: 'user', text },
      {
        sender: 'ai',
        text: `Nice response! Your phrasing is clear and natural in ${langObj.name}. Would you like to expand on that with a concrete example?`,
        subtext:
          supportLang === 'ne'
            ? 'राम्रो उत्तर! तपाईंको वाक्य स्पष्ट र स्वाभाविक छ। के तपाईं एउटा उदाहरण थप्न सक्नुहुन्छ?'
            : 'Clear phrasing! Try adding one specific example to practice follow-up questions.',
      },
    ];
    setMessages(nextMessages);
    setDraft('');
  };

  const handleSimulateVoice = () => {
    setDraft('We structured the frontend into modular React components connected to FastAPI.');
  };

  return (
    <Grid container spacing={2.5}>
      {/* Left: Chat Workspace */}
      <Grid size={{ xs: 12, lg: 8 }}>
        <Paper
          elevation={0}
          sx={{
            p: 2.5,
            borderRadius: 3.5,
            border: '1px solid #E5E9F2',
            bgcolor: '#FFFFFF',
            display: 'flex',
            flexDirection: 'column',
            minHeight: 580,
            justifyContent: 'space-between',
          }}
        >
          {/* Chat Header */}
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            flexWrap="wrap"
            gap={1.5}
            sx={{ pb: 2, borderBottom: '1px solid #E5E9F2' }}
          >
            <Stack direction="row" alignItems="center" spacing={1.5}>
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: 2.5,
                  bgcolor: '#434EC7',
                  color: '#FFFFFF',
                  display: 'grid',
                  placeItems: 'center',
                  fontWeight: 800,
                  fontSize: '0.85rem',
                }}
              >
                AI
              </Box>
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                  {langObj.tag.toLowerCase()} {langObj.name} AI Coach
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {modeData.subtitle}
                </Typography>
              </Box>
            </Stack>

            {/* Mode Switcher */}
            <Stack direction="row" spacing={0.5} sx={{ p: 0.45, bgcolor: '#F1F4F9', borderRadius: 2.5 }}>
              <Button
                size="small"
                startIcon={<ChatBubbleOutlineRoundedIcon sx={{ fontSize: 15 }} />}
                onClick={() => setCoachMode('everyday')}
                sx={{
                  px: 1.5,
                  py: 0.55,
                  fontSize: '0.78rem',
                  borderRadius: 2,
                  bgcolor: coachMode === 'everyday' ? '#FFFFFF' : 'transparent',
                  color: coachMode === 'everyday' ? '#434EC7' : '#64748B',
                }}
              >
                Everyday Chat
              </Button>
              <Button
                size="small"
                startIcon={<BusinessCenterOutlinedIcon sx={{ fontSize: 15 }} />}
                onClick={() => setCoachMode('interview')}
                sx={{
                  px: 1.5,
                  py: 0.55,
                  fontSize: '0.78rem',
                  borderRadius: 2,
                  bgcolor: coachMode === 'interview' ? '#FFFFFF' : 'transparent',
                  color: coachMode === 'interview' ? '#434EC7' : '#64748B',
                }}
              >
                Interview Practice
              </Button>
            </Stack>
          </Stack>

          {/* Messages List */}
          <Stack spacing={2} sx={{ py: 2.5, flex: 1, overflowY: 'auto' }}>
            {messages.map((msg, idx) =>
              msg.sender === 'ai' ? (
                <Paper
                  key={idx}
                  elevation={0}
                  sx={{
                    p: 2,
                    maxWidth: '80%',
                    alignSelf: 'flex-start',
                    borderRadius: 3,
                    border: '1px solid #E5E9F2',
                    bgcolor: '#FFFFFF',
                  }}
                >
                  <Typography variant="body2" sx={{ fontWeight: 500, mb: msg.subtext ? 1 : 0 }}>
                    {msg.text}
                  </Typography>
                  {msg.subtext && (
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{
                        display: 'block',
                        pt: 0.75,
                        borderTop: '1px solid #F1F5F9',
                      }}
                    >
                      {msg.subtext}
                    </Typography>
                  )}
                </Paper>
              ) : (
                <Box
                  key={idx}
                  sx={{
                    p: 2,
                    maxWidth: '75%',
                    alignSelf: 'flex-end',
                    borderRadius: 3,
                    bgcolor: '#434EC7',
                    color: '#FFFFFF',
                  }}
                >
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {msg.text}
                  </Typography>
                </Box>
              )
            )}
          </Stack>

          {/* Input Bar */}
          <Stack
            component="form"
            onSubmit={handleSend}
            direction="row"
            spacing={1.25}
            alignItems="center"
            sx={{ pt: 2, borderTop: '1px solid #E5E9F2' }}
          >
            <IconButton
              onClick={handleSimulateVoice}
              aria-label="Simulate voice input"
              sx={{
                bgcolor: '#F1F4F9',
                borderRadius: 2.5,
                p: 1.1,
                color: '#475569',
              }}
            >
              <MicNoneRoundedIcon fontSize="small" />
            </IconButton>

            <TextField
              fullWidth
              size="small"
              placeholder={`Reply in ${langObj.name} or click mic to simulate voice...`}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />

            <Button
              type="submit"
              variant="contained"
              endIcon={<SendRoundedIcon fontSize="small" />}
              sx={{
                bgcolor: '#434EC7',
                px: 2.5,
                py: 1,
                flexShrink: 0,
              }}
            >
              Send
            </Button>
          </Stack>
        </Paper>
      </Grid>

      {/* Right: Live Feedback & Scoring */}
      <Grid size={{ xs: 12, lg: 4 }}>
        <Paper
          elevation={0}
          sx={{
            p: 2.75,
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
            <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 2.5 }}>
              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                  Live Feedback &amp; Scoring
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Real-time AI evaluation rubric
                </Typography>
              </Box>
              <Box
                sx={{
                  px: 1.5,
                  py: 0.75,
                  borderRadius: 2.5,
                  bgcolor: '#EEF2FF',
                  textAlign: 'center',
                }}
              >
                <Typography variant="h6" sx={{ fontWeight: 800, color: '#434EC7', lineHeight: 1 }}>
                  {modeData.score}
                </Typography>
                <Typography variant="caption" sx={{ fontSize: '0.62rem', fontWeight: 700, color: '#434EC7' }}>
                  SCORE
                </Typography>
              </Box>
            </Stack>

            {/* 4 Rubric Bars */}
            <Stack spacing={1.75} sx={{ mb: 3 }}>
              {modeData.rubric.map((metric) => (
                <Box key={metric.label}>
                  <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                    <Typography variant="caption" sx={{ fontWeight: 600 }}>
                      {metric.label}
                    </Typography>
                    <Typography variant="caption" sx={{ fontWeight: 700 }}>
                      {metric.value}%
                    </Typography>
                  </Stack>
                  <LinearProgress
                    variant="determinate"
                    value={metric.value}
                    sx={{
                      height: 6,
                      borderRadius: 99,
                      bgcolor: '#E2E8F0',
                      '& .MuiLinearProgress-bar': { bgcolor: metric.color, borderRadius: 99 },
                    }}
                  />
                </Box>
              ))}
            </Stack>

            {/* Key Strength */}
            <Box
              sx={{
                p: 2,
                borderRadius: 3,
                bgcolor: '#ECFDF5',
                border: '1px solid #A7F3D0',
                mb: 1.75,
              }}
            >
              <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mb: 0.5 }}>
                <CheckCircleOutlineRoundedIcon sx={{ fontSize: 16, color: '#059669' }} />
                <Typography variant="caption" sx={{ fontWeight: 700, color: '#065F46' }}>
                  Key Strength
                </Typography>
              </Stack>
              <Typography variant="caption" sx={{ color: '#047857', lineHeight: 1.55, display: 'block' }}>
                {supportLang === 'ne' ? modeData.strengthNe : modeData.strengthEn}
              </Typography>
            </Box>

            {/* Suggested Improvement */}
            <Box
              sx={{
                p: 2,
                borderRadius: 3,
                bgcolor: '#FFFBEB',
                border: '1px solid #FDE68A',
              }}
            >
              <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mb: 0.5 }}>
                <ErrorOutlineRoundedIcon sx={{ fontSize: 16, color: '#D97706' }} />
                <Typography variant="caption" sx={{ fontWeight: 700, color: '#92400E' }}>
                  Suggested Improvement
                </Typography>
              </Stack>
              <Typography variant="caption" sx={{ color: '#B45309', lineHeight: 1.55, display: 'block' }}>
                {supportLang === 'ne' ? modeData.improvementNe : modeData.improvementEn}
              </Typography>
            </Box>
          </Box>

          <Paper
            elevation={0}
            sx={{
              mt: 2.5,
              px: 1.5,
              py: 1,
              borderRadius: 2.5,
              bgcolor: '#F8FAFC',
              border: '1px solid #E5E9F2',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <Typography variant="caption" color="text.secondary">
              {modeData.promptMode}
            </Typography>
            <Chip
              label="SQLite Logged"
              size="small"
              sx={{ height: 20, fontSize: '0.68rem', fontWeight: 700, bgcolor: '#ECFDF5', color: '#0D9488' }}
            />
          </Paper>
        </Paper>
      </Grid>
    </Grid>
  );
}
