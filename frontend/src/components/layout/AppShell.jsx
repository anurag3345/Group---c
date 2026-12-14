import { useState } from 'react';
import {
  Avatar,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Drawer,
  IconButton,
  LinearProgress,
  ListItemIcon,
  Menu,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded';
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import TranslateRoundedIcon from '@mui/icons-material/TranslateRounded';
import { SUPPORT_LANGUAGES, TARGET_LANGUAGES } from '../../data/polyglotData';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard & Progress', icon: DashboardRoundedIcon },
  { id: 'studio', label: 'Multilingual Learning Studio', icon: TranslateRoundedIcon },
  { id: 'pdf', label: 'AI Reading & PDF Assistant', icon: MenuBookOutlinedIcon },
  { id: 'coach', label: 'Conversation & Interview Coach', icon: ChatBubbleOutlineRoundedIcon },
];

/**
 * Shared top bar + left sidebar workspace shell matching Images 3-6.
 */
export default function AppShell({
  activeModule,
  onSelectModule,
  targetLang,
  onChangeTargetLang,
  supportLang,
  onChangeSupportLang,
  user,
  onUpdateUser,
  onSignOut,
  children,
}) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [profileAnchor, setProfileAnchor] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsName, setSettingsName] = useState(user?.full_name || 'Aarav Sharma');

  const currentTarget =
    TARGET_LANGUAGES.find((l) => l.code === targetLang) || TARGET_LANGUAGES[0];

  const initials = (user?.full_name || 'Aarav Sharma')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const sidebarCards = (
    <Stack spacing={2}>
      {/* PLATFORM MODULES Card */}
      <Paper
        elevation={0}
        sx={{
          p: 1.75,
          borderRadius: 3.5,
          border: '1px solid #E5E9F2',
          bgcolor: '#FFFFFF',
        }}
      >
        <Typography
          variant="caption"
          sx={{
            display: 'block',
            px: 1,
            mb: 1.25,
            fontWeight: 700,
            color: '#94A3B8',
            letterSpacing: '0.06em',
            fontSize: '0.68rem',
          }}
        >
          PLATFORM MODULES
        </Typography>

        <Stack spacing={0.75}>
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeModule === id;
            return (
              <Button
                key={id}
                fullWidth
                onClick={() => {
                  onSelectModule(id);
                  setMobileNavOpen(false);
                }}
                startIcon={<Icon fontSize="small" />}
                sx={{
                  justifyContent: 'flex-start',
                  textAlign: 'left',
                  px: 1.5,
                  py: 1.1,
                  borderRadius: 2.5,
                  fontSize: '0.84rem',
                  fontWeight: active ? 600 : 500,
                  bgcolor: active ? '#434EC7' : 'transparent',
                  color: active ? '#FFFFFF' : '#334155',
                  '&:hover': {
                    bgcolor: active ? '#3943B2' : '#F8FAFC',
                  },
                }}
              >
                {label}
              </Button>
            );
          })}
        </Stack>
      </Paper>

      {/* ACTIVE SESSION Card */}
      <Paper
        elevation={0}
        sx={{
          p: 2,
          borderRadius: 3.5,
          border: '1px solid #E5E9F2',
          bgcolor: '#FFFFFF',
        }}
      >
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.5 }}>
          <Typography
            variant="caption"
            sx={{
              fontWeight: 700,
              color: '#94A3B8',
              letterSpacing: '0.06em',
              fontSize: '0.68rem',
            }}
          >
            ACTIVE SESSION
          </Typography>
          <Chip
            label="• API Ready"
            size="small"
            sx={{
              height: 22,
              fontSize: '0.7rem',
              fontWeight: 600,
              bgcolor: '#ECFDF5',
              color: '#059669',
            }}
          />
        </Stack>

        <Box
          sx={{
            p: 1.5,
            borderRadius: 2.5,
            bgcolor: '#F8FAFC',
            border: '1px solid #EEF2F7',
            mb: 2,
          }}
        >
          <Stack spacing={0.9}>
            <Stack direction="row" justifyContent="space-between">
              <Typography variant="caption" color="text.secondary">
                Target Language
              </Typography>
              <Typography variant="caption" sx={{ fontWeight: 700 }}>
                {currentTarget.tag.toLowerCase()} {currentTarget.name}
              </Typography>
            </Stack>
            <Stack direction="row" justifyContent="space-between">
              <Typography variant="caption" color="text.secondary">
                Support Mode
              </Typography>
              <Typography variant="caption" sx={{ fontWeight: 700, color: '#0D9488' }}>
                {supportLang === 'ne' ? 'नेपाली (Nepali)' : 'English'}
              </Typography>
            </Stack>
            <Stack direction="row" justifyContent="space-between">
              <Typography variant="caption" color="text.secondary">
                AI Engines
              </Typography>
              <Typography variant="caption" sx={{ fontWeight: 600 }}>
                Gemini + Groq
              </Typography>
            </Stack>
          </Stack>
        </Box>

        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.75 }}>
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
            Daily Goal
          </Typography>
          <Typography variant="caption" sx={{ fontWeight: 700, color: '#434EC7' }}>
            80%
          </Typography>
        </Stack>
        <LinearProgress
          variant="determinate"
          value={80}
          sx={{
            height: 6,
            borderRadius: 99,
            bgcolor: '#E2E8F0',
            mb: 2,
            '& .MuiLinearProgress-bar': {
              borderRadius: 99,
              background: 'linear-gradient(90deg, #434EC7 0%, #0D9488 100%)',
            },
          }}
        />

        <Button
          fullWidth
          variant="outlined"
          size="small"
          onClick={onSignOut}
          startIcon={<LogoutRoundedIcon fontSize="small" />}
          sx={{
            py: 0.85,
            borderColor: '#E2E8F0',
            color: '#475569',
            borderRadius: 2.5,
          }}
        >
          Sign Out
        </Button>
      </Paper>
    </Stack>
  );

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#F4F6FB' }}>
      {/* Top Navigation Bar */}
      <Box
        component="header"
        sx={{
          bgcolor: '#FFFFFF',
          borderBottom: '1px solid #E5E9F2',
          px: { xs: 2, md: 3 },
          py: 1.25,
          position: 'sticky',
          top: 0,
          zIndex: 20,
        }}
      >
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          spacing={2}
          flexWrap="wrap"
        >
          {/* Left Brand */}
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <IconButton
              onClick={() => setMobileNavOpen(true)}
              sx={{ display: { md: 'none' }, border: '1px solid #E2E8F0' }}
              size="small"
              aria-label="Open menu"
            >
              <MenuRoundedIcon fontSize="small" />
            </IconButton>

            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: 2.5,
                background: 'linear-gradient(135deg, #434EC7 0%, #0D9488 100%)',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <AutoAwesomeRoundedIcon sx={{ fontSize: 19, color: '#FFFFFF' }} />
            </Box>

            <Box>
              <Stack direction="row" alignItems="center" spacing={1}>
                <Typography variant="subtitle1" sx={{ fontWeight: 800, lineHeight: 1.1 }}>
                  Polyglot AI
                </Typography>
                <Chip
                  label="Student Workspace"
                  size="small"
                  sx={{
                    height: 20,
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    bgcolor: '#EEF2FF',
                    color: '#434EC7',
                  }}
                />
              </Stack>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: { xs: 'none', sm: 'block' } }}
              >
                Multilingual Learning, Reading &amp; Conversation Assistant
              </Typography>
            </Box>
          </Stack>

          {/* Right Switchers & Profile */}
          <Stack direction="row" alignItems="center" spacing={1.5} flexWrap="wrap" useFlexGap>
            {/* Target Language Pill Bar */}
            <Paper
              elevation={0}
              sx={{
                display: { xs: 'none', lg: 'flex' },
                alignItems: 'center',
                gap: 0.5,
                px: 1,
                py: 0.5,
                borderRadius: 3,
                border: '1px solid #E5E9F2',
                bgcolor: '#F8FAFC',
              }}
            >
              <Typography variant="caption" color="text.secondary" sx={{ px: 0.75, fontWeight: 600 }}>
                Target:
              </Typography>
              {TARGET_LANGUAGES.map((lang) => {
                const active = targetLang === lang.code;
                return (
                  <Button
                    key={lang.code}
                    size="small"
                    onClick={() => onChangeTargetLang(lang.code)}
                    sx={{
                      minWidth: 0,
                      px: 1.25,
                      py: 0.45,
                      borderRadius: 2,
                      fontSize: '0.78rem',
                      bgcolor: active ? '#434EC7' : 'transparent',
                      color: active ? '#FFFFFF' : '#475569',
                      '&:hover': {
                        bgcolor: active ? '#3842B5' : '#EEF2F7',
                      },
                    }}
                  >
                    <Box component="span" sx={{ fontSize: '0.66rem', opacity: 0.85, mr: 0.5 }}>
                      {lang.tag}
                    </Box>
                    {lang.name}
                  </Button>
                );
              })}
            </Paper>

            {/* Support Mode Toggle (EN / नेपाली) */}
            <Paper
              elevation={0}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                p: 0.45,
                borderRadius: 3,
                border: '1px solid #99F6E4',
                bgcolor: '#F0FDFA',
              }}
            >
              <Button
                size="small"
                onClick={() => onChangeSupportLang('en')}
                sx={{
                  minWidth: 0,
                  px: 1.1,
                  py: 0.4,
                  borderRadius: 2,
                  fontSize: '0.76rem',
                  bgcolor: supportLang === 'en' ? '#0D9488' : 'transparent',
                  color: supportLang === 'en' ? '#FFFFFF' : '#0F766E',
                }}
              >
                GB EN
              </Button>
              <Button
                size="small"
                onClick={() => onChangeSupportLang('ne')}
                sx={{
                  minWidth: 0,
                  px: 1.25,
                  py: 0.4,
                  borderRadius: 2,
                  fontSize: '0.76rem',
                  bgcolor: supportLang === 'ne' ? '#0D9488' : 'transparent',
                  color: supportLang === 'ne' ? '#FFFFFF' : '#0F766E',
                }}
              >
                NP नेपाली
              </Button>
            </Paper>

            {/* User Profile Pill + Dropdown */}
            <Paper
              elevation={0}
              onClick={(e) => setProfileAnchor(e.currentTarget)}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                px: 1.25,
                py: 0.5,
                borderRadius: 3,
                border: '1px solid #E5E9F2',
                bgcolor: '#FFFFFF',
                cursor: 'pointer',
                '&:hover': { borderColor: '#CBD5E1', bgcolor: '#FAFBFD' },
              }}
            >
              <Avatar
                sx={{
                  width: 28,
                  height: 28,
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  background: 'linear-gradient(135deg, #434EC7 0%, #0D9488 100%)',
                }}
              >
                {initials}
              </Avatar>
              <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
                <Typography variant="caption" sx={{ fontWeight: 700, display: 'block', lineHeight: 1.15 }}>
                  {user?.full_name || 'Aarav Sharma'}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.68rem' }}>
                  {currentTarget.tag.toLowerCase()} {currentTarget.name}
                </Typography>
              </Box>
              <KeyboardArrowDownRoundedIcon fontSize="small" sx={{ color: '#94A3B8' }} />
            </Paper>

            <Menu
              anchorEl={profileAnchor}
              open={Boolean(profileAnchor)}
              onClose={() => setProfileAnchor(null)}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
              slotProps={{
                paper: {
                  elevation: 0,
                  sx: {
                    mt: 1,
                    minWidth: 235,
                    borderRadius: 3,
                    border: '1px solid #E5E9F2',
                    boxShadow: '0 14px 36px rgba(15, 23, 42, 0.10)',
                  },
                },
              }}
            >
              <Box sx={{ px: 2, py: 1.5 }}>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                  {user?.full_name || 'Aarav Sharma'}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                  {user?.email || 'aarav.sharma@polyglot.edu.np'}
                </Typography>
                <Chip
                  label="Student Learner"
                  size="small"
                  sx={{
                    height: 22,
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    bgcolor: '#EEF2FF',
                    color: '#434EC7',
                  }}
                />
              </Box>
              <Divider />
              <MenuItem
                onClick={() => {
                  setProfileAnchor(null);
                  setSettingsName(user?.full_name || 'Aarav Sharma');
                  setSettingsOpen(true);
                }}
                sx={{ py: 1.15, fontSize: '0.84rem' }}
              >
                <ListItemIcon>
                  <SettingsOutlinedIcon fontSize="small" sx={{ color: '#64748B' }} />
                </ListItemIcon>
                Account &amp; Language Settings
              </MenuItem>
              <MenuItem
                onClick={() => {
                  setProfileAnchor(null);
                  onSignOut();
                }}
                sx={{ py: 1.15, fontSize: '0.84rem', color: '#DC2626' }}
              >
                <ListItemIcon>
                  <LogoutRoundedIcon fontSize="small" sx={{ color: '#DC2626' }} />
                </ListItemIcon>
                Sign Out
              </MenuItem>
            </Menu>

            <Dialog
              open={settingsOpen}
              onClose={() => setSettingsOpen(false)}
              maxWidth="xs"
              fullWidth
            >
              <DialogTitle sx={{ fontWeight: 700 }}>Account &amp; Language Settings</DialogTitle>
              <DialogContent>
                <Stack spacing={2} sx={{ pt: 1 }}>
                  <TextField
                    label="Full Name"
                    size="small"
                    fullWidth
                    value={settingsName}
                    onChange={(e) => setSettingsName(e.target.value)}
                  />
                  <TextField
                    select
                    label="Target Language"
                    size="small"
                    fullWidth
                    value={targetLang}
                    onChange={(e) => onChangeTargetLang(e.target.value)}
                  >
                    {TARGET_LANGUAGES.map((lang) => (
                      <MenuItem key={lang.code} value={lang.code}>
                        {lang.fullLabel}
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    select
                    label="Support Language"
                    size="small"
                    fullWidth
                    value={supportLang}
                    onChange={(e) => onChangeSupportLang(e.target.value)}
                  >
                    {SUPPORT_LANGUAGES.map((lang) => (
                      <MenuItem key={lang.code} value={lang.code}>
                        {lang.fullLabel}
                      </MenuItem>
                    ))}
                  </TextField>
                </Stack>
              </DialogContent>
              <DialogActions sx={{ px: 3, pb: 2.5 }}>
                <Button onClick={() => setSettingsOpen(false)} color="inherit">
                  Cancel
                </Button>
                <Button
                  variant="contained"
                  onClick={() => {
                    if (onUpdateUser && settingsName.trim()) {
                      onUpdateUser({ ...user, full_name: settingsName.trim() });
                    }
                    setSettingsOpen(false);
                  }}
                >
                  Save Changes
                </Button>
              </DialogActions>
            </Dialog>
          </Stack>
        </Stack>
      </Box>

      {/* Body Layout: Sidebar + Main Content */}
      <Box
        sx={{
          maxWidth: 1440,
          mx: 'auto',
          px: { xs: 2, md: 3 },
          py: 3,
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '240px 1fr' },
          gap: 3,
          alignItems: 'start',
        }}
      >
        {/* Desktop Sidebar */}
        <Box sx={{ display: { xs: 'none', md: 'block' } }}>{sidebarCards}</Box>

        {/* Mobile Drawer */}
        <Drawer
          open={mobileNavOpen}
          onClose={() => setMobileNavOpen(false)}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': { width: 270, p: 2, bgcolor: '#F4F6FB' },
          }}
        >
          {sidebarCards}
        </Drawer>

        {/* Active Module Content */}
        <Box sx={{ minWidth: 0 }}>{children}</Box>
      </Box>
    </Box>
  );
}
