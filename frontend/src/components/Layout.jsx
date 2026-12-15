import { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import {
  Alert, AppBar, Avatar, Box, Button, Dialog, DialogContent, Divider,
  IconButton, Menu, MenuItem, Popover, Stack, TextField, Toolbar, Typography
} from "@mui/material";
import KeyboardArrowDownRoundedIcon from "@mui/icons-material/KeyboardArrowDownRounded";
import LocalFireDepartmentRoundedIcon from "@mui/icons-material/LocalFireDepartmentRounded";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import NotificationsNoneRoundedIcon from "@mui/icons-material/NotificationsNoneRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import { useAuth } from "../context/AuthContext";
import { useLearning } from "../context/LearningContext";
import { authApi } from "../api/client";
import { LANGUAGES, getLangMeta } from "../data/i18n";

export default function Layout() {
  const { user, updateUser, logout } = useAuth();
  const {
    targetLanguage,
    setTargetLanguage,
    uiLanguage,
    setUiLanguage,
    progressData,
    getLangProgress,
    t,
  } = useLearning();
  const navigate = useNavigate();

  const [langAnchor, setLangAnchor] = useState(null);
  const [toolsAnchor, setToolsAnchor] = useState(null);
  const [notifAnchor, setNotifAnchor] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [editName, setEditName] = useState(user?.name || "");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState("");

  const ne = uiLanguage === "ne";
  const activeMeta = getLangMeta(targetLanguage);
  const langStats = getLangProgress(targetLanguage);

  const initials = (user?.name || "S")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("");
  const firstName = (user?.name || "Student").split(/\s+/)[0];

  const openProfile = () => {
    setEditName(user?.name || "");
    setProfileMsg("");
    setProfileOpen(true);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!editName.trim() || editName.trim().length < 2) return;
    setSavingProfile(true);
    setProfileMsg("");
    try {
      const { data } = await authApi.updateMe({ name: editName.trim() });
      updateUser(data);
      setProfileMsg(t.profileSaved);
    } catch {
      updateUser({ ...user, name: editName.trim() });
      setProfileMsg(t.profileSaved);
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <Box className="app-shell">
      <AppBar position="sticky" elevation={0} className="top-navbar">
        <Toolbar className="top-navbar-inner">
          <Stack direction="row" alignItems="center" spacing={1.8}>
            <button
              type="button"
              className="brand-btn"
              onClick={() => navigate("/")}
            >
              <Box className="logo-square sm">P</Box>
              <Typography className="navbar-brand-text">Polyglot AI</Typography>
            </button>

            <Button
              size="small"
              className="studying-dropdown-btn"
              onClick={(e) => setLangAnchor(e.currentTarget)}
              endIcon={<KeyboardArrowDownRoundedIcon fontSize="small" />}
            >
              <span className="studying-label">{t.studying}</span>
              <span className="studying-flag">{activeMeta.flag}</span>
              <span className="studying-name">{ne ? activeMeta.nameNe : activeMeta.name}</span>
            </Button>
            <Menu
              anchorEl={langAnchor}
              open={Boolean(langAnchor)}
              onClose={() => setLangAnchor(null)}
              PaperProps={{ sx: { borderRadius: 3, minWidth: 220, mt: 0.8 } }}
            >
              {LANGUAGES.map((l) => {
                const st = getLangProgress(l.code);
                return (
                  <MenuItem
                    key={l.code}
                    selected={l.code === targetLanguage}
                    onClick={() => {
                      setTargetLanguage(l.code);
                      setLangAnchor(null);
                    }}
                    sx={{ display: "flex", justifyContent: "space-between", gap: 2, py: 1 }}
                  >
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Typography fontWeight={800} fontSize={12} color="text.secondary">
                        {l.flag}
                      </Typography>
                      <Box>
                        <Typography fontSize={13} fontWeight={600}>
                          {ne ? l.nameNe : l.name}
                        </Typography>
                        <Typography fontSize={11} color="text.secondary">
                          {l.native}
                        </Typography>
                      </Box>
                    </Stack>
                    <Typography fontSize={11} fontWeight={700} color="primary.main">
                      {st.completedCount}/{st.totalLessons}
                    </Typography>
                  </MenuItem>
                );
              })}
            </Menu>
          </Stack>

          <Stack direction="row" alignItems="center" spacing={1} sx={{ ml: "auto" }}>
            <Button
              size="small"
              className="ai-tools-pill"
              startIcon={<AutoAwesomeRoundedIcon sx={{ fontSize: 15 }} />}
              endIcon={<KeyboardArrowDownRoundedIcon sx={{ fontSize: 15 }} />}
              onClick={(e) => setToolsAnchor(e.currentTarget)}
            >
              {t.aiTools}
            </Button>
            <Menu
              anchorEl={toolsAnchor}
              open={Boolean(toolsAnchor)}
              onClose={() => setToolsAnchor(null)}
              PaperProps={{ sx: { borderRadius: 3, minWidth: 220, mt: 0.8 } }}
            >
              <MenuItem onClick={() => { setToolsAnchor(null); navigate("/learning", { state: { openStudio: true } }); }}>
                {t.aiStudio}
              </MenuItem>
              <MenuItem onClick={() => { setToolsAnchor(null); navigate("/reading"); }}>
                {t.readingAssistant}
              </MenuItem>
              <MenuItem onClick={() => { setToolsAnchor(null); navigate("/conversation"); }}>
                {t.interviewCoach}
              </MenuItem>
            </Menu>

            <Box className="stat-pill streak-pill">
              <LocalFireDepartmentRoundedIcon sx={{ fontSize: 16, color: "#f97316" }} />
              <span>{progressData.streak || 1}</span>
            </Box>

            <Box className="stat-pill xp-pill">
              <StarRoundedIcon sx={{ fontSize: 16, color: "#10b981" }} />
              <span>
                {progressData.xp || 0} {t.xpSuffix}
              </span>
            </Box>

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

            <IconButton
              size="small"
              className="notif-bell-btn"
              onClick={(e) => setNotifAnchor(e.currentTarget)}
            >
              <NotificationsNoneRoundedIcon fontSize="small" />
              <span className="notif-dot" />
            </IconButton>
            <Popover
              open={Boolean(notifAnchor)}
              anchorEl={notifAnchor}
              onClose={() => setNotifAnchor(null)}
              anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
              transformOrigin={{ vertical: "top", horizontal: "right" }}
              PaperProps={{ sx: { p: 2, borderRadius: 3, width: 280, mt: 1 } }}
            >
              <Typography fontWeight={700} fontSize={13} sx={{ mb: 1 }}>
                {t.notificationsTitle}
              </Typography>
              <Divider sx={{ mb: 1.2 }} />
              <Stack spacing={1}>
                <Typography fontSize={12} color="text.secondary">
                  • {t.notifGoal}: <b>{progressData.daily_minutes || 0}/15m</b>
                </Typography>
                {langStats.areasToReview.length > 0 ? (
                  <Typography fontSize={12} color="text.secondary">
                    • {t.notifReview}{" "}
                    <b>
                      {ne
                        ? langStats.areasToReview[0].tagNe
                        : langStats.areasToReview[0].tagEn}
                    </b>
                  </Typography>
                ) : (
                  <Typography fontSize={12} color="text.secondary">
                    • {t.notifAllGood}
                  </Typography>
                )}
              </Stack>
            </Popover>

            <Button className="profile-pill-btn" onClick={openProfile}>
              <Avatar className="profile-avatar">{initials}</Avatar>
              <span className="profile-first-name">{firstName}</span>
            </Button>
          </Stack>
        </Toolbar>
      </AppBar>

      <main className="page-container">
        <Outlet />
      </main>

      <Dialog
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: 4, p: 0.5 } }}
      >
        <DialogContent sx={{ p: 3 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2.2 }}>
            <Typography fontSize={17} fontWeight={800}>
              {t.studentProfile}
            </Typography>
            <IconButton size="small" onClick={() => setProfileOpen(false)}>
              <CloseRoundedIcon fontSize="small" />
            </IconButton>
          </Stack>

          <Box className="profile-summary-box">
            <Avatar className="profile-modal-avatar">{initials}</Avatar>
            <Box>
              <Typography fontWeight={700} fontSize={14}>
                {user?.name}
              </Typography>
              <Typography fontSize={12} color="text.secondary">
                {user?.email}
              </Typography>
            </Box>
          </Box>

          <Box component="form" onSubmit={handleSaveProfile} sx={{ mt: 2 }}>
            <label className="field-label">{t.fullNameLabel}</label>
            <TextField
              fullWidth
              size="small"
              value={editName}
              onChange={(e) => {
                setEditName(e.target.value);
                setProfileMsg("");
              }}
              inputProps={{ minLength: 2 }}
              required
            />
            {profileMsg && (
              <Alert severity="success" sx={{ mt: 1.5, borderRadius: 2 }}>
                {profileMsg}
              </Alert>
            )}
            <Stack direction="row" spacing={1.2} sx={{ mt: 2.2 }}>
              <Button
                type="submit"
                fullWidth
                className="primary-purple-btn"
                disabled={savingProfile}
              >
                {savingProfile ? t.saving : t.saveProfile}
              </Button>
              <Button
                type="button"
                variant="outlined"
                className="logout-outline-btn"
                startIcon={<LogoutRoundedIcon fontSize="small" />}
                onClick={() => {
                  setProfileOpen(false);
                  logout();
                  navigate("/auth");
                }}
              >
                {t.logOut}
              </Button>
            </Stack>
          </Box>
        </DialogContent>
      </Dialog>
    </Box>
  );
}
