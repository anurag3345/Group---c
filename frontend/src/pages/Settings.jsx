import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert, Box, Button, MenuItem, Paper, Stack, TextField, Typography } from "@mui/material";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import { useLearning } from "../context/LearningContext";
import { LANGUAGES } from "../data/i18n";

export default function Settings() {
  const navigate = useNavigate();
  const { targetLanguage, setTargetLanguage, uiLanguage, setUiLanguage, t } = useLearning();
  const [saved, setSaved] = useState(false);
  const ne = uiLanguage === "ne";

  return (
    <Stack spacing={2}>
      <Box>
        <Button
          size="small"
          variant="outlined"
          className="neutral-outline-btn"
          startIcon={<ArrowBackRoundedIcon fontSize="small" />}
          onClick={() => navigate("/")}
        >
          {t.backToDashboard}
        </Button>
      </Box>
      <Paper className="content-card" elevation={0} sx={{ maxWidth: 620 }}>
        <Typography fontSize={18} fontWeight={800}>
          {ne ? "भाषा र ड्यासबोर्ड सेटिङ" : "Language & Dashboard Settings"}
        </Typography>
        <Stack spacing={2} sx={{ mt: 2 }}>
          <TextField
            select
            size="small"
            label={t.firstLearnLabel}
            value={targetLanguage}
            onChange={(e) => {
              setTargetLanguage(e.target.value);
              setSaved(true);
            }}
          >
            {LANGUAGES.map((l) => (
              <MenuItem key={l.code} value={l.code}>
                {l.flag} {ne ? l.nameNe : l.name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            size="small"
            label={t.uiLangLabel}
            value={uiLanguage}
            onChange={(e) => {
              setUiLanguage(e.target.value);
              setSaved(true);
            }}
          >
            <MenuItem value="en">English (EN)</MenuItem>
            <MenuItem value="ne">नेपाली (NE)</MenuItem>
          </TextField>
          {saved && <Alert severity="success">{t.profileSaved}</Alert>}
        </Stack>
      </Paper>
    </Stack>
  );
}
