import {
  Box,
  Button,
  Chip,
  Grid2 as Grid,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import BookmarkBorderRoundedIcon from '@mui/icons-material/BookmarkBorderRounded';
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import LocalFireDepartmentOutlinedIcon from '@mui/icons-material/LocalFireDepartmentOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import MicNoneRoundedIcon from '@mui/icons-material/MicNoneRounded';
import TranslateRoundedIcon from '@mui/icons-material/TranslateRounded';

/**
 * Dashboard & Progress view matching Image 3.
 */
export default function DashboardView({
  user,
  supportLang,
  savedVocab,
  onNavigateModule,
}) {
  const userName = user?.full_name || 'Aarav Sharma';

  const stats = [
    {
      label: 'DAILY STREAK',
      value: '7 Days',
      sub: '+25 XP today',
      subColor: '#059669',
      icon: LocalFireDepartmentOutlinedIcon,
      iconBg: '#FEF3C7',
      iconColor: '#D97706',
    },
    {
      label: 'SAVED VOCAB',
      value: `${42 + savedVocab.length} Words`,
      sub: 'Across 5 languages',
      subColor: '#64748B',
      icon: BookmarkBorderRoundedIcon,
      iconBg: '#EEF2FF',
      iconColor: '#434EC7',
    },
    {
      label: 'PDFS ANALYZED',
      value: '12 Docs',
      sub: '60 MCQs generated',
      subColor: '#64748B',
      icon: DescriptionOutlinedIcon,
      iconBg: '#ECFDF5',
      iconColor: '#0D9488',
    },
    {
      label: 'COACH SCORE',
      value: '88%',
      sub: 'Interview Ready',
      subColor: '#059669',
      icon: EmojiEventsOutlinedIcon,
      iconBg: '#F3E8FF',
      iconColor: '#7C3AED',
    },
  ];

  const modules = [
    {
      id: 'studio',
      title: 'Multilingual Studio',
      description: 'Translate, inspect grammar tokens & take tiered quizzes.',
      icon: TranslateRoundedIcon,
      iconBg: '#EEF2FF',
      iconColor: '#434EC7',
    },
    {
      id: 'pdf',
      title: 'Reading & PDF AI',
      description: 'Extract summaries, 5 key terms & 5 interactive MCQs.',
      icon: MenuBookOutlinedIcon,
      iconBg: '#ECFDF5',
      iconColor: '#0D9488',
    },
    {
      id: 'coach',
      title: 'AI Interview Coach',
      description: 'Chat or speak with live grammar & clarity scoring.',
      icon: ChatBubbleOutlineRoundedIcon,
      iconBg: '#F3E8FF',
      iconColor: '#7C3AED',
    },
  ];

  return (
    <Stack spacing={3}>
      {/* Hero Gradient Banner */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 3, md: 4 },
          borderRadius: 4,
          color: '#FFFFFF',
          background: 'linear-gradient(125deg, #3F47B6 0%, #26609E 55%, #0D8C85 100%)',
          boxShadow: '0 16px 36px rgba(63, 71, 182, 0.16)',
        }}
      >
        <Chip
          label={`🔥 7-Day Learning Streak • Signed in as ${userName}`}
          size="small"
          sx={{
            mb: 2,
            bgcolor: 'rgba(255, 255, 255, 0.16)',
            color: '#FFFFFF',
            fontWeight: 600,
            fontSize: '0.75rem',
          }}
        />

        <Typography
          variant="h4"
          sx={{ fontWeight: 800, fontSize: { xs: '1.5rem', md: '1.95rem' }, mb: 1 }}
        >
          {supportLang === 'ne'
            ? `नमस्ते ${userName}! आज कुन भाषा अभ्यास गर्ने?`
            : `Hello ${userName}! Which language will you practice today?`}
        </Typography>

        <Typography
          variant="body2"
          sx={{ color: 'rgba(255, 255, 255, 0.86)', mb: 3, maxWidth: 680 }}
        >
          {supportLang === 'ne'
            ? 'व्याकरण विश्लेषण, PDF अध्ययन सारांश, र AI अन्तर्वार्ता अभ्यास एउटै प्लेटफर्ममा गर्नुहोस्।'
            : 'Analyze grammar tokens, summarize PDF study guides, and practice AI interviews in one workspace.'}
        </Typography>

        <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
          <Button
            variant="contained"
            onClick={() => onNavigateModule('studio')}
            startIcon={<TranslateRoundedIcon fontSize="small" />}
            sx={{
              bgcolor: '#FFFFFF',
              color: '#31358C',
              px: 2.5,
              py: 1.1,
              '&:hover': { bgcolor: '#F8FAFC' },
            }}
          >
            Start Learning Studio
          </Button>
          <Button
            variant="contained"
            onClick={() => onNavigateModule('coach')}
            startIcon={<MicNoneRoundedIcon fontSize="small" />}
            sx={{
              bgcolor: 'rgba(255, 255, 255, 0.18)',
              color: '#FFFFFF',
              border: '1px solid rgba(255, 255, 255, 0.25)',
              px: 2.5,
              py: 1.1,
              '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.26)' },
            }}
          >
            Practice Speaking
          </Button>
        </Stack>
      </Paper>

      {/* 4 KPI Stat Cards */}
      <Grid container spacing={2}>
        {stats.map(({ label, value, sub, subColor, icon: Icon, iconBg, iconColor }) => (
          <Grid key={label} size={{ xs: 12, sm: 6, lg: 3 }}>
            <Paper
              elevation={0}
              sx={{
                p: 2.25,
                borderRadius: 3.5,
                border: '1px solid #E5E9F2',
                bgcolor: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                gap: 2,
              }}
            >
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: 3,
                  bgcolor: iconBg,
                  color: iconColor,
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                }}
              >
                <Icon />
              </Box>
              <Box>
                <Typography
                  variant="caption"
                  sx={{ fontWeight: 700, color: '#94A3B8', fontSize: '0.68rem', letterSpacing: '0.05em' }}
                >
                  {label}
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
                  {value}
                </Typography>
                <Typography variant="caption" sx={{ color: subColor, fontWeight: 600 }}>
                  {sub}
                </Typography>
              </Box>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* Bottom 2-Column Section */}
      <Grid container spacing={2.5}>
        {/* Core Learning Modules */}
        <Grid size={{ xs: 12, lg: 8 }}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 4,
              border: '1px solid #E5E9F2',
              bgcolor: '#FFFFFF',
              height: '100%',
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2.5 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                Core Learning Modules
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Select a module to begin
              </Typography>
            </Stack>

            <Grid container spacing={2}>
              {modules.map(({ id, title, description, icon: Icon, iconBg, iconColor }) => (
                <Grid key={id} size={{ xs: 12, sm: 4 }}>
                  <Paper
                    elevation={0}
                    onClick={() => onNavigateModule(id)}
                    sx={{
                      p: 2.25,
                      height: '100%',
                      borderRadius: 3,
                      border: '1px solid #EEF2F7',
                      bgcolor: '#FAFBFD',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      transition: 'border-color 0.15s ease, transform 0.15s ease',
                      '&:hover': {
                        borderColor: iconColor,
                        transform: 'translateY(-2px)',
                      },
                    }}
                  >
                    <Box>
                      <Box
                        sx={{
                          width: 38,
                          height: 38,
                          borderRadius: 2.5,
                          bgcolor: iconBg,
                          color: iconColor,
                          display: 'grid',
                          placeItems: 'center',
                          mb: 2,
                        }}
                      >
                        <Icon fontSize="small" />
                      </Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.75 }}>
                        {title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.55, display: 'block', mb: 2 }}>
                        {description}
                      </Typography>
                    </Box>

                    <Stack direction="row" alignItems="center" spacing={0.5} sx={{ color: iconColor }}>
                      <Typography variant="caption" sx={{ fontWeight: 700 }}>
                        Open Module
                      </Typography>
                      <ChevronRightRoundedIcon sx={{ fontSize: 16 }} />
                    </Stack>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </Paper>
        </Grid>

        {/* Recent Vocabulary */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 4,
              border: '1px solid #E5E9F2',
              bgcolor: '#FFFFFF',
              height: '100%',
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2.25 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                Recent Vocabulary
              </Typography>
              <Chip
                label="SQLite Synced"
                size="small"
                sx={{
                  height: 22,
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  bgcolor: '#EEF2FF',
                  color: '#434EC7',
                }}
              />
            </Stack>

            <Stack spacing={1.5}>
              {savedVocab.slice(0, 3).map((item) => (
                <Box
                  key={item.word}
                  sx={{
                    p: 1.75,
                    borderRadius: 3,
                    border: '1px solid #EEF2F7',
                    bgcolor: '#FAFBFD',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <Box>
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>
                        {item.word}
                      </Typography>
                      <Chip
                        label={item.level}
                        size="small"
                        sx={{ height: 18, fontSize: '0.65rem', fontWeight: 700, bgcolor: '#E2E8F0' }}
                      />
                    </Stack>
                    <Typography variant="caption" color="text.secondary">
                      {supportLang === 'ne' ? item.ne : item.enMeaning}
                    </Typography>
                  </Box>
                  <BookmarkBorderRoundedIcon fontSize="small" sx={{ color: '#94A3B8' }} />
                </Box>
              ))}
            </Stack>
          </Paper>
        </Grid>
      </Grid>
    </Stack>
  );
}
