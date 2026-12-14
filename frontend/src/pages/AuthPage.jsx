import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Container,
  Divider,
  FormControlLabel,
  Grid2 as Grid,
  IconButton,
  InputAdornment,
  Link,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';
import KeyRoundedIcon from '@mui/icons-material/KeyRounded';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import MailOutlineRoundedIcon from '@mui/icons-material/MailOutlineRounded';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import TranslateRoundedIcon from '@mui/icons-material/TranslateRounded';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { ALL_REGISTER_TARGET_LANGUAGES, SUPPORT_LANGUAGES } from '../data/polyglotData';
import { loginUser, registerUser } from '../services/authService';

const FEATURES = [
  {
    title: 'Grammar & Vocabulary Studio',
    subtitle: 'Token breakdowns & tiered quizzes (Easy/Medium/Hard)',
  },
  {
    title: 'Smart PDF Study Kit',
    subtitle: 'Instant summaries, 5 key terms & 5 interactive MCQs',
  },
  {
    title: 'AI Conversation & Interview Coach',
    subtitle: 'Real-time voice & text feedback on grammar & clarity',
  },
];

function getPasswordStrength(password) {
  if (!password) return { segments: 0, label: 'Enter password', color: '#E2E8F0' };
  let score = 1;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 2) return { segments: score, label: 'Weak', color: '#EF4444' };
  if (score === 3) return { segments: 3, label: 'Fair', color: '#F59E0B' };
  if (score === 4) return { segments: 4, label: 'Good', color: '#10B981' };
  return { segments: 5, label: 'Strong', color: '#0D9488' };
}

/**
 * Combined Sign In & Create Account page matching the Polyglot AI Student Edition design.
 */
export default function AuthPage({ initialMode = 'login' }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const [loginForm, setLoginForm] = useState({
    email: 'aarav.sharma@polyglot.edu.np',
    password: '•••••••••••••',
    rememberMe: true,
  });

  const [registerForm, setRegisterForm] = useState({
    fullName: '',
    email: '',
    password: '',
    targetLanguage: 'ja',
    nativeLanguage: 'ne',
  });

  const strength = getPasswordStrength(registerForm.password);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setErrorMsg('');
    setInfoMsg('');
  };

  const saveSessionAndGo = (userObj, token = null) => {
    if (token) {
      localStorage.setItem('polyglot_token', token);
    }
    localStorage.setItem('polyglot_user', JSON.stringify(userObj));
    navigate('/dashboard');
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    if (!loginForm.email.trim() || !loginForm.password) {
      setErrorMsg('Please enter both your email and password.');
      return;
    }

    setLoading(true);
    try {
      const data = await loginUser(loginForm);
      saveSessionAndGo(
        data.user || {
          full_name: 'Aarav Sharma',
          email: loginForm.email,
          target_language: 'en',
          native_language: 'ne',
        },
        data.access_token
      );
    } catch (err) {
      setErrorMsg(err.message || 'Unable to sign in. Try Demo Student Login below.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    if (
      !registerForm.fullName.trim() ||
      !registerForm.email.trim() ||
      !registerForm.password
    ) {
      setErrorMsg('Please complete all required registration fields.');
      return;
    }
    if (registerForm.password.length < 8) {
      setErrorMsg('Password must be at least 8 characters long.');
      return;
    }
    if (registerForm.targetLanguage === registerForm.nativeLanguage) {
      setErrorMsg('Preferred Target Language and Explain Concepts In must be different.');
      return;
    }

    setLoading(true);
    try {
      const data = await registerUser(registerForm);
      saveSessionAndGo(
        data.user || {
          full_name: registerForm.fullName.trim(),
          email: registerForm.email.trim(),
          target_language: registerForm.targetLanguage,
          native_language: registerForm.nativeLanguage,
        },
        data.access_token
      );
    } catch (err) {
      setErrorMsg(err.message || 'Unable to create account.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = () => {
    saveSessionAndGo({
      full_name: 'Aarav Sharma',
      email: 'aarav.sharma@polyglot.edu.np',
      target_language: 'en',
      native_language: 'ne',
    });
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: '#EFF2F8',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        py: { xs: 2, md: 4 },
        px: { xs: 1.5, sm: 3 },
      }}
    >
      <Container maxWidth="lg" disableGutters>
        <Paper
          elevation={0}
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '43% 57%' },
            borderRadius: 5,
            overflow: 'hidden',
            boxShadow: '0 24px 64px rgba(15, 23, 42, 0.10)',
            border: '1px solid #E5E9F2',
            bgcolor: '#FFFFFF',
            minHeight: { md: 650 },
          }}
        >
          {/* Left Gradient Brand Panel */}
          <Box
            sx={{
              background: 'linear-gradient(155deg, #31358C 0%, #3F47B6 48%, #0D8C85 100%)',
              color: '#FFFFFF',
              p: { xs: 3.5, md: 4.5 },
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <Box>
              {/* Brand Header */}
              <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 4 }}>
                <Box
                  sx={{
                    width: 42,
                    height: 42,
                    borderRadius: 2.5,
                    bgcolor: 'rgba(255, 255, 255, 0.15)',
                    border: '1px solid rgba(255, 255, 255, 0.22)',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  <AutoAwesomeRoundedIcon sx={{ fontSize: 22, color: '#FFFFFF' }} />
                </Box>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.15 }}>
                    Polyglot AI
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.78)' }}>
                    Multilingual Learning Assistant
                  </Typography>
                </Box>
              </Stack>

              {/* Pill Badge */}
              <Box
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.75,
                  px: 1.5,
                  py: 0.6,
                  borderRadius: 99,
                  bgcolor: 'rgba(255, 255, 255, 0.14)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  mb: 2.5,
                }}
              >
                <TranslateRoundedIcon sx={{ fontSize: 14 }} />
                <Typography variant="caption" sx={{ fontWeight: 600 }}>
                  5 Languages • Gemini + Groq AI
                </Typography>
              </Box>

              {/* Headline */}
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 800,
                  fontSize: { xs: '1.75rem', md: '2.05rem' },
                  lineHeight: 1.18,
                  letterSpacing: '-0.02em',
                  mb: 1.75,
                }}
              >
                Master Languages, Study PDFs &amp; Ace Interviews.
              </Typography>

              <Typography
                variant="body2"
                sx={{
                  color: 'rgba(255, 255, 255, 0.84)',
                  lineHeight: 1.65,
                  mb: 3.5,
                }}
              >
                An all-in-one AI study companion supporting English, Japanese, Korean, Spanish,
                and Nepali explanations.
              </Typography>

              {/* 3 Glass Feature Cards */}
              <Stack spacing={1.5}>
                {FEATURES.map((item) => (
                  <Box
                    key={item.title}
                    sx={{
                      p: 1.75,
                      borderRadius: 3,
                      bgcolor: 'rgba(255, 255, 255, 0.10)',
                      border: '1px solid rgba(255, 255, 255, 0.16)',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 1.5,
                    }}
                  >
                    <CheckCircleOutlineRoundedIcon
                      sx={{ fontSize: 18, color: '#99F6E4', mt: 0.25 }}
                    />
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 700, lineHeight: 1.3 }}>
                        {item.title}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.78)' }}>
                        {item.subtitle}
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </Stack>
            </Box>

            {/* Footer */}
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              sx={{ pt: 3, mt: 3, borderTop: '1px solid rgba(255, 255, 255, 0.14)' }}
            >
              <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.75)' }}>
                React + FastAPI + SQLite
              </Typography>
              <Typography variant="caption" sx={{ fontWeight: 700 }}>
                v1.0 Student Edition
              </Typography>
            </Stack>
          </Box>

          {/* Right Form Panel */}
          <Box
            sx={{
              p: { xs: 3, sm: 4.5, md: 5.5 },
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            }}
          >
            {/* Segmented Switcher */}
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                p: 0.6,
                borderRadius: 3,
                bgcolor: '#F1F4F9',
                mb: 3,
              }}
            >
              <Button
                onClick={() => switchMode('login')}
                sx={{
                  py: 1,
                  borderRadius: 2.5,
                  bgcolor: mode === 'login' ? '#FFFFFF' : 'transparent',
                  color: mode === 'login' ? '#31358C' : '#64748B',
                  fontWeight: 700,
                  boxShadow: mode === 'login' ? '0 2px 8px rgba(15, 23, 42, 0.06)' : 'none',
                  '&:hover': {
                    bgcolor: mode === 'login' ? '#FFFFFF' : 'rgba(255,255,255,0.5)',
                  },
                }}
              >
                Sign In (Login)
              </Button>
              <Button
                onClick={() => switchMode('register')}
                sx={{
                  py: 1,
                  borderRadius: 2.5,
                  bgcolor: mode === 'register' ? '#FFFFFF' : 'transparent',
                  color: mode === 'register' ? '#31358C' : '#64748B',
                  fontWeight: 700,
                  boxShadow: mode === 'register' ? '0 2px 8px rgba(15, 23, 42, 0.06)' : 'none',
                  '&:hover': {
                    bgcolor: mode === 'register' ? '#FFFFFF' : 'rgba(255,255,255,0.5)',
                  },
                }}
              >
                Create Account
              </Button>
            </Box>

            {errorMsg && (
              <Alert
                severity="error"
                icon={<ErrorOutlineRoundedIcon fontSize="small" />}
                sx={{
                  mb: 2.5,
                  borderRadius: 2.5,
                  bgcolor: '#FEF2F2',
                  color: '#991B1B',
                  border: '1px solid #FECACA',
                }}
              >
                {errorMsg}
              </Alert>
            )}

            {infoMsg && (
              <Alert severity="info" sx={{ mb: 2.5, borderRadius: 2.5 }}>
                {infoMsg}
              </Alert>
            )}

            {mode === 'login' ? (
              <Box component="form" onSubmit={handleLoginSubmit} noValidate>
                <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5 }}>
                  Welcome back
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  Sign in to resume your saved vocabulary, PDFs, and AI coaching sessions.
                </Typography>

                <Stack spacing={2.25}>
                  <Box>
                    <Typography variant="caption" sx={{ fontWeight: 600, display: 'block', mb: 0.75 }}>
                      Email or Username
                    </Typography>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="aarav.sharma@polyglot.edu.np"
                      value={loginForm.email}
                      onChange={(e) => setLoginForm((p) => ({ ...p, email: e.target.value }))}
                      slotProps={{
                        input: {
                          startAdornment: (
                            <InputAdornment position="start">
                              <MailOutlineRoundedIcon fontSize="small" sx={{ color: '#94A3B8' }} />
                            </InputAdornment>
                          ),
                        },
                      }}
                    />
                  </Box>

                  <Box>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.75 }}>
                      <Typography variant="caption" sx={{ fontWeight: 600 }}>
                        Password
                      </Typography>
                      <Link
                        href="#forgot"
                        onClick={(e) => {
                          e.preventDefault();
                          setInfoMsg('Use Demo Student Login below or contact your workspace admin.');
                        }}
                        underline="hover"
                        sx={{ fontSize: '0.78rem', fontWeight: 600, color: '#434EC7' }}
                      >
                        Forgot password?
                      </Link>
                    </Stack>
                    <TextField
                      fullWidth
                      size="small"
                      type={showPassword ? 'text' : 'password'}
                      value={loginForm.password}
                      onChange={(e) => setLoginForm((p) => ({ ...p, password: e.target.value }))}
                      slotProps={{
                        input: {
                          startAdornment: (
                            <InputAdornment position="start">
                              <LockOutlinedIcon fontSize="small" sx={{ color: '#94A3B8' }} />
                            </InputAdornment>
                          ),
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                size="small"
                                onClick={() => setShowPassword((s) => !s)}
                                aria-label="Toggle password visibility"
                              >
                                {showPassword ? (
                                  <VisibilityOffOutlinedIcon fontSize="small" />
                                ) : (
                                  <VisibilityOutlinedIcon fontSize="small" />
                                )}
                              </IconButton>
                            </InputAdornment>
                          ),
                        },
                      }}
                    />
                  </Box>

                  <FormControlLabel
                    control={
                      <Checkbox
                        size="small"
                        checked={loginForm.rememberMe}
                        onChange={(e) =>
                          setLoginForm((p) => ({ ...p, rememberMe: e.target.checked }))
                        }
                        color="primary"
                      />
                    }
                    label={
                      <Typography variant="body2" color="text.secondary">
                        Keep me signed in on this device
                      </Typography>
                    }
                  />

                  <Button
                    type="submit"
                    variant="contained"
                    fullWidth
                    disabled={loading}
                    startIcon={
                      loading ? (
                        <CircularProgress size={16} color="inherit" />
                      ) : (
                        <KeyRoundedIcon fontSize="small" />
                      )
                    }
                    sx={{
                      py: 1.35,
                      bgcolor: '#434EC7',
                      fontSize: '0.95rem',
                      '&:hover': { bgcolor: '#3640B0' },
                    }}
                  >
                    Sign In to Workspace
                  </Button>

                  <Divider sx={{ my: 0.5 }}>
                    <Typography variant="caption" color="text.secondary">
                      or quick access
                    </Typography>
                  </Divider>

                  <Grid container spacing={1.5}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Button
                        fullWidth
                        variant="outlined"
                        onClick={handleDemoLogin}
                        startIcon={<AutoAwesomeRoundedIcon fontSize="small" />}
                        sx={{
                          py: 1.1,
                          borderColor: '#99F6E4',
                          bgcolor: '#F0FDFA',
                          color: '#0F766E',
                          fontSize: '0.84rem',
                          '&:hover': { bgcolor: '#CCFBF1', borderColor: '#5EEAD4' },
                        }}
                      >
                        Demo Student Login
                      </Button>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Button
                        fullWidth
                        variant="outlined"
                        onClick={handleDemoLogin}
                        sx={{
                          py: 1.1,
                          borderColor: '#E2E8F0',
                          color: '#1E293B',
                          fontSize: '0.84rem',
                          '&:hover': { bgcolor: '#F8FAFC', borderColor: '#CBD5E1' },
                        }}
                      >
                        <Box
                          component="span"
                          sx={{
                            mr: 1,
                            fontWeight: 800,
                            background:
                              'linear-gradient(90deg, #4285F4, #EA4335, #FBBC05, #34A853)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                          }}
                        >
                          G
                        </Box>
                        Continue with Google
                      </Button>
                    </Grid>
                  </Grid>
                </Stack>
              </Box>
            ) : (
              <Box component="form" onSubmit={handleRegisterSubmit} noValidate>
                <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5 }}>
                  Create your student account
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
                  Personalize your target language and explanation language preferences.
                </Typography>

                <Stack spacing={2}>
                  <Box>
                    <Typography variant="caption" sx={{ fontWeight: 600, display: 'block', mb: 0.6 }}>
                      Full Name
                    </Typography>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="e.g., Aarav Sharma"
                      value={registerForm.fullName}
                      onChange={(e) =>
                        setRegisterForm((p) => ({ ...p, fullName: e.target.value }))
                      }
                      slotProps={{
                        input: {
                          startAdornment: (
                            <InputAdornment position="start">
                              <PersonOutlineRoundedIcon fontSize="small" sx={{ color: '#94A3B8' }} />
                            </InputAdornment>
                          ),
                        },
                      }}
                    />
                  </Box>

                  <Box>
                    <Typography variant="caption" sx={{ fontWeight: 600, display: 'block', mb: 0.6 }}>
                      Email Address
                    </Typography>
                    <TextField
                      fullWidth
                      size="small"
                      type="email"
                      placeholder="student@college.edu.np"
                      value={registerForm.email}
                      onChange={(e) =>
                        setRegisterForm((p) => ({ ...p, email: e.target.value }))
                      }
                      slotProps={{
                        input: {
                          startAdornment: (
                            <InputAdornment position="start">
                              <MailOutlineRoundedIcon fontSize="small" sx={{ color: '#94A3B8' }} />
                            </InputAdornment>
                          ),
                        },
                      }}
                    />
                  </Box>

                  <Box>
                    <Typography variant="caption" sx={{ fontWeight: 600, display: 'block', mb: 0.6 }}>
                      Password
                    </Typography>
                    <TextField
                      fullWidth
                      size="small"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Create a strong password"
                      value={registerForm.password}
                      onChange={(e) =>
                        setRegisterForm((p) => ({ ...p, password: e.target.value }))
                      }
                      slotProps={{
                        input: {
                          startAdornment: (
                            <InputAdornment position="start">
                              <LockOutlinedIcon fontSize="small" sx={{ color: '#94A3B8' }} />
                            </InputAdornment>
                          ),
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                size="small"
                                onClick={() => setShowPassword((s) => !s)}
                                aria-label="Toggle password visibility"
                              >
                                {showPassword ? (
                                  <VisibilityOffOutlinedIcon fontSize="small" />
                                ) : (
                                  <VisibilityOutlinedIcon fontSize="small" />
                                )}
                              </IconButton>
                            </InputAdornment>
                          ),
                        },
                      }}
                    />

                    {/* 5-segment strength bar */}
                    <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 1 }}>
                      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 0.6, flex: 1 }}>
                        {[1, 2, 3, 4, 5].map((idx) => (
                          <Box
                            key={idx}
                            sx={{
                              height: 4,
                              borderRadius: 99,
                              bgcolor: idx <= strength.segments ? strength.color : '#E2E8F0',
                              transition: 'background-color 0.2s ease',
                            }}
                          />
                        ))}
                      </Box>
                      <Typography variant="caption" color="text.secondary" sx={{ minWidth: 92, textAlign: 'right' }}>
                        {strength.label}
                      </Typography>
                    </Stack>
                  </Box>

                  <Grid container spacing={1.5}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Typography variant="caption" sx={{ fontWeight: 600, display: 'block', mb: 0.6 }}>
                        Preferred Target Language
                      </Typography>
                      <TextField
                        select
                        fullWidth
                        size="small"
                        value={registerForm.targetLanguage}
                        onChange={(e) =>
                          setRegisterForm((p) => ({ ...p, targetLanguage: e.target.value }))
                        }
                      >
                        {ALL_REGISTER_TARGET_LANGUAGES.map((lang) => (
                          <MenuItem key={lang.code} value={lang.code}>
                            {lang.fullLabel}
                          </MenuItem>
                        ))}
                      </TextField>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Typography variant="caption" sx={{ fontWeight: 600, display: 'block', mb: 0.6 }}>
                        Explain Concepts In
                      </Typography>
                      <TextField
                        select
                        fullWidth
                        size="small"
                        value={registerForm.nativeLanguage}
                        onChange={(e) =>
                          setRegisterForm((p) => ({ ...p, nativeLanguage: e.target.value }))
                        }
                      >
                        {SUPPORT_LANGUAGES.map((lang) => (
                          <MenuItem key={lang.code} value={lang.code}>
                            {lang.fullLabel}
                          </MenuItem>
                        ))}
                      </TextField>
                    </Grid>
                  </Grid>

                  <Button
                    type="submit"
                    variant="contained"
                    fullWidth
                    disabled={loading}
                    startIcon={
                      loading ? (
                        <CircularProgress size={16} color="inherit" />
                      ) : (
                        <CheckCircleOutlineRoundedIcon fontSize="small" />
                      )
                    }
                    sx={{
                      mt: 0.5,
                      py: 1.35,
                      background: 'linear-gradient(90deg, #3F47B6 0%, #0D8C85 100%)',
                      fontSize: '0.95rem',
                    }}
                  >
                    Create Account &amp; Start Learning
                  </Button>
                </Stack>
              </Box>
            )}
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}
