import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert, Box, Button, CircularProgress, MenuItem, Paper, Stack, TextField, Typography } from "@mui/material";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import { learningApi } from "../api/client";
import { useLearning } from "../context/LearningContext";
import { LANGUAGES } from "../data/i18n";

export default function Reading() {
  const navigate = useNavigate();
  const { uiLanguage, t } = useLearning();
  const ne = uiLanguage === "ne";

  const [text, setText] = useState("");
  const [file, setFile] = useState(null);
  const [output, setOutput] = useState("en");
  const [explain, setExplain] = useState(uiLanguage);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const analyze = async () => {
    setBusy(true);
    setError("");
    setResult(null);
    try {
      let data;
      if (file) {
        const fd = new FormData();
        fd.append("file", file);
        data = (await learningApi.readPdf(fd, output, explain)).data;
      } else {
        data = (await learningApi.readText({ text, output_language: output, explanation_language: explain })).data;
      }
      setResult(data);
    } catch (e) {
      setError(e.response?.data?.detail || "Unable to analyze this material.");
    } finally {
      setBusy(false);
    }
  };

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

      <Paper className="content-card" elevation={0}>
        <Typography fontSize={18} fontWeight={800}>
          {t.readingAssistant}
        </Typography>
        <Typography fontSize={12.5} color="text.secondary" sx={{ mt: 0.3, mb: 2 }}>
          {ne
            ? "पाठ वा PDF बाट सारांश, मुख्य शब्द र अभ्यास प्रश्न निकाल्नुहोस्।"
            : "Extract text, summarize, learn key terms, and generate practice questions."}
        </Typography>

        <Box className="reading-grid">
          <Box>
            <Box className="upload-zone" sx={{ mt: 0 }}>
              <CloudUploadOutlinedIcon />
              <Typography>{ne ? "PDF कागजात छान्नुहोस्" : "Choose a PDF document"}</Typography>
              <Button component="label" variant="outlined" sx={{ mt: 1 }}>
                {ne ? "PDF खोज्नुहोस्" : "Browse PDF"}
                <input
                  hidden
                  type="file"
                  accept="application/pdf"
                  onChange={(e) => {
                    setFile(e.target.files?.[0] || null);
                    setText("");
                  }}
                />
              </Button>
              {file && (
                <Typography variant="caption" sx={{ mt: 1 }}>
                  {file.name}
                </Typography>
              )}
            </Box>
            <Typography className="auth-or">{ne ? "वा पाठ टाँस्नुहोस्" : "OR PASTE TEXT"}</Typography>
            <TextField
              multiline
              minRows={6}
              fullWidth
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                if (e.target.value) setFile(null);
              }}
              placeholder={ne ? "कम्तीमा ३० अक्षरको पाठ टाँस्नुहोस्..." : "Paste your reading passage here (at least 30 characters)..."}
            />
            <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
              <TextField
                select
                label={ne ? "आउटपुट भाषा" : "Output language"}
                size="small"
                fullWidth
                value={output}
                onChange={(e) => setOutput(e.target.value)}
              >
                {LANGUAGES.map((x) => (
                  <MenuItem key={x.code} value={x.code}>
                    {ne ? x.nameNe : x.name}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                label={ne ? "व्याख्या भाषा" : "Explain in"}
                size="small"
                fullWidth
                value={explain}
                onChange={(e) => setExplain(e.target.value)}
              >
                {LANGUAGES.map((x) => (
                  <MenuItem key={x.code} value={x.code}>
                    {ne ? x.nameNe : x.name}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
            <Button
              fullWidth
              className="listen-purple-btn"
              disabled={busy || (!file && text.trim().length < 30)}
              onClick={analyze}
              startIcon={<AutoAwesomeRoundedIcon />}
              sx={{ mt: 2, py: 1 }}
            >
              {ne ? "AI अध्ययन किट बनाउनुहोस्" : "Generate AI Study Kit"}
            </Button>
          </Box>

          <Paper className="pronounce-card" elevation={0}>
            <Typography fontSize={14} fontWeight={700} sx={{ mb: 1.2 }}>
              {ne ? "अध्ययन नतिजा" : "Study Results"}
            </Typography>
            {busy ? (
              <Box className="empty-result">
                <CircularProgress />
              </Box>
            ) : error ? (
              <Alert severity="error">{error}</Alert>
            ) : result ? (
              <pre style={{ margin: 0, whiteSpace: "pre-wrap", fontSize: 12 }}>
                {JSON.stringify(result, null, 2)}
              </pre>
            ) : (
              <Typography fontSize={12.5} color="text.secondary">
                {ne
                  ? "सारांश, ५ मुख्य शब्द र ५ प्रश्न यहाँ देखिनेछन्।"
                  : "Summary, 5 key terms, and 5 MCQs will appear here."}
              </Typography>
            )}
          </Paper>
        </Box>
      </Paper>
    </Stack>
  );
}
