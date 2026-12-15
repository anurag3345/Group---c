import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert, Box, Button, Checkbox, FormControlLabel, IconButton, InputAdornment,
  MenuItem, Paper, Stack, TextField, Typography
} from "@mui/material";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import VolumeUpRoundedIcon from "@mui/icons-material/VolumeUpRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import VisibilityOffRoundedIcon from "@mui/icons-material/VisibilityOffRounded";
import PersonAddAlt1RoundedIcon from "@mui/icons-material/PersonAddAlt1Rounded";
import LoginRoundedIcon from "@mui/icons-material/LoginRounded";
import DrawRoundedIcon from "@mui/icons-material/DrawRounded";
import FactCheckOutlinedIcon from "@mui/icons-material/FactCheckOutlined";
import TranslateRoundedIcon from "@mui/icons-material/TranslateRounded";
import { authApi, profileApi } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useLearning } from "../context/LearningContext";
import { LANGUAGES, getLangMeta } from "../data/i18n";
import { speakText } from "../data/curriculumIndex";

export default function AuthPage() {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [selectedLang, setSelectedLang] = useState("ja");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const googleHiddenBtn = useRef(null);
  const { acceptSession } = useAuth();
  const { uiLanguage, setUiLanguage, setTargetLanguage, refreshProfile, t } = useLearning();
  const navigate = useNavigate();

  const ne = uiLanguage === "ne";
  const activeMeta = getLangMeta(selectedLang);

  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId) return;
    const init = () => {
      if (!window.google?.accounts?.id || !googleHiddenBtn.current) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (response) => {
          setBusy(true);
          setError("");
          try {
            const { data } = await authApi.google(response.credential);
            acceptSession(data, true);
            await refreshProfile();
            navigate("/");
          } catch (err) {
            setError(err.response?.data?.detail || "Google sign-in failed.");
          } finally {
            setBusy(false);
          }
        },
      });
      window.google.accounts.id.renderButton(googleHiddenBtn.current, {
        theme: "outline",
        size: "large",
        width: 340,
      });
    };
    if (window.google?.accounts?.id) {
      init();
      return;
    }
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = init;
    document.head.appendChild(script);
    return () => {
      script.onload = null;
    };
  }, [acceptSession, navigate, refreshProfile]);

  const handleGoogleClick = () => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId) {
      setError(
        ne
          ? "Google लग-इन प्रयोग गर्न VITE_GOOGLE_CLIENT_ID सेट गर्नुहोस् वा इमेल/डेमो खाता प्रयोग गर्नुहोस्।"
          : "Google sign-in requires VITE_GOOGLE_CLIENT_ID & backend GOOGLE_CLIENT_ID. Use email login or the Demo Learner Account below."
      );
      return;
    }
    const clickable = googleHiddenBtn.current?.querySelector("div[role=button]");
    if (clickable) clickable.click();
    else window.google?.accounts?.id?.prompt();
  };

  const handleDemo = async () => {
    setError("");
    setBusy(true);
    try {
      const { data } = await authApi.demo();
      acceptSession(data, true);
      await refreshProfile();
      navigate("/");
    } catch (err) {
      const detail = err.response?.data?.detail;
      setError(detail || "Unable to start demo account. Check that the FastAPI backend is running.");
    } finally {
      setBusy(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (mode === "register") {
      if (password.length < 6) {
        setError(ne ? "पासवर्ड कम्तीमा ६ अक्षरको हुनुपर्छ।" : "Password must be at least 6 characters.");
        return;
      }
      if (password !== confirmPassword) {
        setError(ne ? "पासवर्डहरू मेल खाएनन्।" : "Passwords do not match.");
        return;
      }
    }
    setBusy(true);
    try {
      const { data } =
        mode === "login"
          ? await authApi.login({ email, password })
          : await authApi.register({ name, email, password });
      acceptSession(data, remember);
      if (mode === "register") {
        localStorage.setItem("polyglot_target", selectedLang);
        localStorage.setItem("polyglot_ui_language", uiLanguage);
        setTargetLanguage(selectedLang);
        await profileApi
          .save({
            target_language: selectedLang,
            ui_language: uiLanguage,
            level: "beginner",
            completed_lessons: [],
            last_lesson: `${selectedLang}:${selectedLang}-1`,
            progress_data: {
              xp: 0,
              streak: 1,
              daily_minutes: 0,
              languages: {
                [selectedLang]: {
                  level: "beginner",
                  completed_lessons: [],
                  last_lesson: `${selectedLang}-1`,
                  last_step: 0,
                  test_history: [],
                  practiced_items: [],
                },
              },
            },
          })
          .catch(() => {});
      }
      await refreshProfile();
      navigate("/");
    } catch (err) {
      const detail = err.response?.data?.detail;
      setError(
        Array.isArray(detail)
          ? detail.map((x) => x.msg).join(", ")
          : detail || "Unable to connect. Check that the FastAPI backend is running."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Box className="landing-page">
      <Box className="landing-header">
        <Box className="landing-header-inner">
          <Stack direction="row" alignItems="center" spacing={1.4}>
            <Box className="logo-square">P</Box>
            <Box>
              <Typography className="logo-title">Polyglot AI</Typography>
              <Typography className="logo-sub">{t.brandSub}</Typography>
            </Box>
          </Stack>
          <Stack direction="row" alignItems="center" spacing={1.2}>
            <Box className="lang-toggle-pill">
              <button
                type="button"
                className={uiLanguage === "en" ? "active" : ""}
                onClick={() => setUiLanguage("en")}
              >
                EN
              </button>
              <button
                type="button"
                className={uiLanguage === "ne" ? "active" : ""}
                onClick={() => setUiLanguage("ne")}
              >
                नेपाली
              </button>
            </Box>
            <Button
              size="small"
              className={`header-auth-btn ${mode === "login" ? "filled-dark" : "ghost"}`}
              onClick={() => {
                setMode("login");
                setError("");
              }}
            >
              {t.logIn}
            </Button>
            <Button
              size="small"
              className={`header-auth-btn ${mode === "register" ? "filled-purple" : "filled-dark"}`}
              onClick={() => {
                setMode("register");
                setError("");
              }}
            >
              {t.register}
            </Button>
          </Stack>
        </Box>
      </Box>

      <Box className="landing-container">
        <Box className="landing-grid">
          <Box className="landing-hero">
            <Box className="hero-pill">
              <AutoAwesomeRoundedIcon sx={{ fontSize: 15 }} />
              <span>{t.heroBadge}</span>
            </Box>
            <Typography component="h1" className="hero-headline">
              {t.heroTitle}
            </Typography>
            <Typography className="hero-subtext">{t.heroSub}</Typography>

            <Paper className="preview-char-card" elevation={0}>
              <Box className="preview-char-tile">{activeMeta.previewChar}</Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography className="preview-eyebrow">
                  {t.tryCharLabel} • {ne ? activeMeta.previewScriptNe : activeMeta.previewScript}
                </Typography>
                <Typography className="preview-char-line">
                  <b>{activeMeta.previewChar}</b> — <span className="ipa-accent">{activeMeta.previewReading}</span>{" "}
                  <span className="preview-muted">
                    ({t.asIn} {ne ? activeMeta.previewExampleNe : activeMeta.previewExample})
                  </span>
                </Typography>
              </Box>
              <Button
                size="small"
                variant="outlined"
                startIcon={<VolumeUpRoundedIcon />}
                className="preview-listen-btn"
                onClick={() => speakText(activeMeta.previewChar, activeMeta.code)}
              >
                {t.listen}
              </Button>
            </Paper>

            <Typography className="choose-lang-label">{t.chooseLangBegin}</Typography>
            <Box className="choose-lang-grid">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  className={`choose-lang-card ${selectedLang === lang.code ? "selected" : ""}`}
                  onClick={() => setSelectedLang(lang.code)}
                >
                  <span className="lang-flag-code">{lang.flag}</span>
                  <span className="lang-card-name">{ne ? lang.nameNe : lang.name}</span>
                  <span className="lang-card-native">{lang.native}</span>
                </button>
              ))}
            </Box>
          </Box>

          <Paper className="auth-panel-card" elevation={0}>
            <Box className="auth-segment">
              <button
                type="button"
                className={mode === "register" ? "active" : ""}
                onClick={() => {
                  setMode("register");
                  setError("");
                }}
              >
                <PersonAddAlt1RoundedIcon sx={{ fontSize: 16 }} />
                <span>{t.register}</span>
              </button>
              <button
                type="button"
                className={mode === "login" ? "active" : ""}
                onClick={() => {
                  setMode("login");
                  setError("");
                }}
              >
                <LoginRoundedIcon sx={{ fontSize: 16 }} />
                <span>{t.logIn}</span>
              </button>
            </Box>

            <Button
              fullWidth
              variant="outlined"
              className="google-btn"
              onClick={handleGoogleClick}
              disabled={busy}
            >
              <span className="google-g">G</span>
              <span>{t.continueGoogle}</span>
            </Button>
            <div ref={googleHiddenBtn} style={{ display: "none" }} />

            <Box className="auth-or">{t.orDivider}</Box>

            {error && (
              <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
                {error}
              </Alert>
            )}

            <Box component="form" onSubmit={submit}>
              {mode === "login" ? (
                <Stack spacing={1.8}>
                  <Box>
                    <Typography className="auth-card-title">{t.welcomeBackLearner}</Typography>
                    <Typography className="auth-card-sub">{t.loginSub}</Typography>
                  </Box>
                  <Box>
                    <label className="field-label">{t.emailLabel}</label>
                    <TextField
                      fullWidth
                      size="small"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </Box>
                  <Box>
                    <label className="field-label">{t.passwordLabel}</label>
                    <TextField
                      fullWidth
                      size="small"
                      type={show ? "text" : "password"}
                      placeholder="At least 6 characters"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton size="small" onClick={() => setShow((v) => !v)}>
                              {show ? <VisibilityOffRoundedIcon fontSize="small" /> : <VisibilityRoundedIcon fontSize="small" />}
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Box>
                  <FormControlLabel
                    control={
                      <Checkbox
                        size="small"
                        checked={remember}
                        onChange={(e) => setRemember(e.target.checked)}
                      />
                    }
                    label={<Typography variant="caption" fontWeight={500}>{t.rememberMe}</Typography>}
                  />
                  <Button type="submit" fullWidth className="primary-purple-btn" disabled={busy}>
                    {busy ? "..." : t.logIn}
                  </Button>
                  <Button
                    type="button"
                    fullWidth
                    className="demo-learner-btn"
                    disabled={busy}
                    onClick={handleDemo}
                    startIcon={<AutoAwesomeRoundedIcon sx={{ fontSize: 16 }} />}
                  >
                    {t.demoButton}
                  </Button>
                  <Typography className="auth-switch-text">
                    {t.newToPolyglot}{" "}
                    <button type="button" onClick={() => { setMode("register"); setError(""); }}>
                      {t.register}
                    </button>
                  </Typography>
                </Stack>
              ) : (
                <Stack spacing={1.5}>
                  <Box>
                    <Typography className="auth-card-title">{t.createAccountTitle}</Typography>
                    <Typography className="auth-card-sub">{t.createAccountSub}</Typography>
                  </Box>
                  <Box>
                    <label className="field-label">{t.fullNameLabel}</label>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="e.g., Aarav Sharma"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      inputProps={{ minLength: 2 }}
                    />
                  </Box>
                  <Box>
                    <label className="field-label">{t.emailLabel}</label>
                    <TextField
                      fullWidth
                      size="small"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </Box>
                  <Stack direction="row" spacing={1.2}>
                    <Box flex={1}>
                      <label className="field-label">{t.passwordLabel}</label>
                      <TextField
                        fullWidth
                        size="small"
                        type={show ? "text" : "password"}
                        placeholder="At least 6 characters"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton size="small" onClick={() => setShow((v) => !v)}>
                                {show ? <VisibilityOffRoundedIcon fontSize="small" /> : <VisibilityRoundedIcon fontSize="small" />}
                              </IconButton>
                            </InputAdornment>
                          ),
                        }}
                      />
                    </Box>
                    <Box flex={1}>
                      <label className="field-label">{t.confirmPasswordLabel}</label>
                      <TextField
                        fullWidth
                        size="small"
                        type={show ? "text" : "password"}
                        placeholder="Re-enter your password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                      />
                    </Box>
                  </Stack>
                  <Stack direction="row" spacing={1.2}>
                    <Box flex={1}>
                      <label className="field-label">{t.firstLearnLabel}</label>
                      <TextField
                        select
                        fullWidth
                        size="small"
                        value={selectedLang}
                        onChange={(e) => setSelectedLang(e.target.value)}
                      >
                        {LANGUAGES.map((l) => (
                          <MenuItem key={l.code} value={l.code}>
                            {l.flag} {ne ? l.nameNe : l.name}
                          </MenuItem>
                        ))}
                      </TextField>
                    </Box>
                    <Box flex={1}>
                      <label className="field-label">{t.uiLangLabel}</label>
                      <TextField
                        select
                        fullWidth
                        size="small"
                        value={uiLanguage}
                        onChange={(e) => setUiLanguage(e.target.value)}
                      >
                        <MenuItem value="en">English (EN)</MenuItem>
                        <MenuItem value="ne">नेपाली (NE)</MenuItem>
                      </TextField>
                    </Box>
                  </Stack>
                  <Button type="submit" fullWidth className="primary-purple-btn" disabled={busy}>
                    {busy ? "..." : t.createAccountBtn}
                  </Button>
                  <Typography className="auth-switch-text">
                    {t.alreadyHaveAccount}{" "}
                    <button type="button" onClick={() => { setMode("login"); setError(""); }}>
                      {t.logIn}
                    </button>
                  </Typography>
                </Stack>
              )}
            </Box>
          </Paper>
        </Box>

        <Box className="landing-features">
          <Paper className="landing-feature-card" elevation={0}>
            <Box className="feature-icon-box purple"><DrawRoundedIcon fontSize="small" /></Box>
            <Typography className="feature-card-title">{t.feat1Title}</Typography>
            <Typography className="feature-card-desc">{t.feat1Desc}</Typography>
          </Paper>
          <Paper className="landing-feature-card" elevation={0}>
            <Box className="feature-icon-box green"><FactCheckOutlinedIcon fontSize="small" /></Box>
            <Typography className="feature-card-title">{t.feat2Title}</Typography>
            <Typography className="feature-card-desc">{t.feat2Desc}</Typography>
          </Paper>
          <Paper className="landing-feature-card" elevation={0}>
            <Box className="feature-icon-box amber"><TranslateRoundedIcon fontSize="small" /></Box>
            <Typography className="feature-card-title">{t.feat3Title}</Typography>
            <Typography className="feature-card-desc">{t.feat3Desc}</Typography>
          </Paper>
        </Box>
      </Box>
    </Box>
  );
}
