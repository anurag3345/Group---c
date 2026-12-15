import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert, Box, Button, CircularProgress, Paper, Stack, TextField, Typography } from "@mui/material";
import SendRoundedIcon from "@mui/icons-material/SendRounded";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import { learningApi } from "../api/client";
import { useLearning } from "../context/LearningContext";
import { getLangMeta } from "../data/i18n";

export default function Conversation() {
  const navigate = useNavigate();
  const { targetLanguage, uiLanguage, t } = useLearning();
  const ne = uiLanguage === "ne";
  const activeMeta = getLangMeta(targetLanguage);

  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: ne
        ? `नमस्ते! आज हामी ${activeMeta.nameNe} अभ्यास गरौं। तपाईं आफ्नो लक्षित भाषामा जवाफ दिन सक्नुहुन्छ।`
        : `Hello! Let's practise ${activeMeta.name} together. You can reply in your target language.`,
    },
  ]);
  const [message, setMessage] = useState("");
  const [mode, setMode] = useState("conversation");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sessionId] = useState(() => crypto.randomUUID());

  const send = async () => {
    if (!message.trim() || busy) return;
    const current = message.trim();
    setMessage("");
    setMessages((m) => [...m, { role: "user", content: current }]);
    setBusy(true);
    setError("");
    try {
      const { data } = await learningApi.conversation({
        message: current,
        language: targetLanguage,
        topic: mode === "interview" ? "job interview practice" : "everyday conversation",
        mode,
        session_id: sessionId,
      });
      setMessages((m) => [...m, { role: "assistant", content: data.reply }]);
    } catch (e) {
      setError(e.response?.data?.detail || "Could not get an AI response. Check backend AI keys.");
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
        <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1} sx={{ pb: 1.5, borderBottom: "1px solid #eef1f6" }}>
          <Box>
            <Typography fontSize={17} fontWeight={800}>
              {activeMeta.flag} {ne ? activeMeta.nameNe : activeMeta.name} — {t.interviewCoach}
            </Typography>
          </Box>
          <Stack direction="row" spacing={1}>
            <button
              type="button"
              className={`subtab-pill ${mode === "conversation" ? "active" : ""}`}
              onClick={() => setMode("conversation")}
            >
              {ne ? "दैनिक कुराकानी" : "Everyday Chat"}
            </button>
            <button
              type="button"
              className={`subtab-pill ${mode === "interview" ? "active" : ""}`}
              onClick={() => setMode("interview")}
            >
              {ne ? "अन्तर्वार्ता अभ्यास" : "Interview Practice"}
            </button>
          </Stack>
        </Stack>

        <Box className="messages" sx={{ maxHeight: 420, overflowY: "auto", py: 2 }}>
          {messages.map((m, i) => (
            <Box key={i} className={`message-row ${m.role}`}>
              <Box className={`message-bubble ${m.role}`}>{m.content}</Box>
            </Box>
          ))}
          {busy && (
            <Box className="message-row assistant">
              <Box className="message-bubble assistant">
                <CircularProgress size={16} />
              </Box>
            </Box>
          )}
        </Box>

        {error && <Alert severity="error" sx={{ mb: 1.5 }}>{error}</Alert>}

        <Stack direction="row" spacing={1}>
          <TextField
            fullWidth
            size="small"
            placeholder={
              ne ? `${activeMeta.nameNe} मा जवाफ लेख्नुहोस्...` : `Reply in ${activeMeta.name}...`
            }
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
          />
          <Button
            className="listen-purple-btn"
            onClick={send}
            disabled={busy || !message.trim()}
            endIcon={<SendRoundedIcon />}
          >
            {ne ? "पठाउनुहोस्" : "Send"}
          </Button>
        </Stack>
      </Paper>
    </Stack>
  );
}
