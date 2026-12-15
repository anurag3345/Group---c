import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert, Box, Button, CircularProgress, Paper, Stack, TextField, Typography } from "@mui/material";
import SendRoundedIcon from "@mui/icons-material/SendRounded";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import MicRoundedIcon from "@mui/icons-material/MicRounded";
import StopRoundedIcon from "@mui/icons-material/StopRounded";
import VolumeUpRoundedIcon from "@mui/icons-material/VolumeUpRounded";
import { learningApi } from "../api/client";
import { useLearning } from "../context/LearningContext";
import { getLangMeta } from "../data/i18n";
import AIResponse from "../components/AIResponse";
import { getReadableError } from "../utils/aiResponse";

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
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const recognitionRef = useRef(null);
  const submitLockRef = useRef(false);

  const recognitionSupported = Boolean(
    typeof window !== "undefined" &&
    (window.SpeechRecognition || window.webkitSpeechRecognition)
  );
  const speechSupported = Boolean(
    typeof window !== "undefined" && "speechSynthesis" in window
  );

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setListening(false);
  };

  useEffect(() => {
    return () => {
      stopListening();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const submitText = async (text, requestedMode = mode) => {
    if (!text.trim() || busy || submitLockRef.current) return;
    submitLockRef.current = true;
    const current = text.trim();
    setMessage("");
    setMessages((m) => [...m, { role: "user", content: current }]);
    setBusy(true);
    setError("");
    try {
      const { data } = await learningApi.conversation({
        message: current,
        language: targetLanguage,
        topic: requestedMode === "interview" ? "job interview practice" : "everyday conversation",
        mode: requestedMode,
        session_id: sessionId,
      });
      setMessages((m) => [...m, { role: "assistant", content: data.reply }]);
      if (requestedMode === "interview" && speechSupported) {
        stopListening();
        const utterance = new SpeechSynthesisUtterance(data.reply);
        utterance.lang =
          targetLanguage === "ja" ? "ja-JP"
          : targetLanguage === "ko" ? "ko-KR"
          : targetLanguage === "es" ? "es-ES"
          : targetLanguage === "ne" ? "ne-NP"
          : "en-US";
        utterance.onstart = () => setSpeaking(true);
        utterance.onend = () => setSpeaking(false);
        utterance.onerror = () => setSpeaking(false);
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utterance);
      }
    } catch (e) {
      setError(getReadableError(e, "Could not get an AI response. Please try again."));
    } finally {
      setBusy(false);
      submitLockRef.current = false;
    }
  };

  const send = () => submitText(message);

  const startListening = () => {
    if (!recognitionSupported || busy || speaking) return;
    if (recognitionRef.current) return;

    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new Recognition();
    recognition.lang =
      targetLanguage === "ja" ? "ja-JP"
      : targetLanguage === "ko" ? "ko-KR"
      : targetLanguage === "es" ? "es-ES"
      : targetLanguage === "ne" ? "ne-NP"
      : "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onstart = () => setListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript?.trim();
      if (transcript) submitText(transcript);
    };
    recognition.onerror = (event) => {
      setListening(false);
      recognitionRef.current = null;
      if (event.error === "not-allowed") {
        setError("Microphone access was not allowed. You can use the typed-answer fallback.");
      } else if (event.error !== "aborted") {
        setError("Speech recognition was unavailable. You can use the typed-answer fallback.");
      }
    };
    recognition.onend = () => {
      setListening(false);
      recognitionRef.current = null;
    };
    recognitionRef.current = recognition;
    recognition.start();
  };

  const activateInterview = () => {
    if (mode === "interview") return;
    setMode("interview");
    setError("");
    setMessages([
      {
        role: "assistant",
        content: ne
          ? "अन्तर्वार्ता सुरू गर्दैछु। पहिलो प्रश्न तयार गर्दैछु..."
          : "Starting the interview. Preparing the first question...",
      },
    ]);
    submitText(
      ne
        ? "अन्तर्वार्ता सुरू गर्नुहोस्। एक प्रश्न सोध्नुहोस्।"
        : "Start the job interview and ask me the first question.",
      "interview"
    );
  };

  const endInterview = () => {
    stopListening();
    submitText("Please stop asking questions and give my final interview evaluation with strengths and areas to improve.");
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
              onClick={() => {
                stopListening();
                if (typeof window !== "undefined" && "speechSynthesis" in window) {
                  window.speechSynthesis.cancel();
                  setSpeaking(false);
                }
                setMode("conversation");
              }}
            >
              {ne ? "दैनिक कुराकानी" : "Everyday Chat"}
            </button>
            <button
              type="button"
              className={`subtab-pill ${mode === "interview" ? "active" : ""}`}
              onClick={activateInterview}
            >
              {ne ? "अन्तर्वार्ता अभ्यास" : "Interview Practice"}
            </button>
          </Stack>
        </Stack>

        {mode === "interview" && (
          <Stack
            direction={{ xs: "column", sm: "row" }}
            alignItems="center"
            spacing={1.5}
            sx={{ py: 1.5, borderBottom: "1px solid #eef1f6" }}
          >
            <Box
              sx={{
                width: 54,
                height: 54,
                borderRadius: "50%",
                display: "grid",
                placeItems: "center",
                bgcolor: listening ? "error.main" : speaking ? "primary.main" : "action.selected",
                color: listening || speaking ? "common.white" : "primary.main",
                fontWeight: 900,
              }}
            >
              AI
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography fontSize={14} fontWeight={800}>
                {ne ? "AI अन्तर्वार्ता सञ्चालक" : "AI Interviewer"}
              </Typography>
              <Typography fontSize={12} color="text.secondary">
                {speaking
                  ? (ne ? "बोल्दैछ..." : "Speaking...")
                  : listening
                    ? (ne ? "सुन्दैछ..." : "Listening...")
                    : (ne ? "तपाईंको उत्तरको प्रतीक्षा..." : "Waiting for your answer")}
              </Typography>
              {!recognitionSupported && (
                <Typography fontSize={11} color="warning.main" sx={{ mt: 0.5 }}>
                  {ne
                    ? "यो ब्राउजरमा आवाज पहचान उपलब्ध छैन। टाइप गरेर उत्तर दिन सक्नुहुन्छ।"
                    : "Voice recognition is unavailable in this browser. Typed answers are supported."}
                </Typography>
              )}
            </Box>
            <Stack direction="row" spacing={1}>
              <Button
                size="small"
                variant="contained"
                startIcon={listening ? <StopRoundedIcon /> : <MicRoundedIcon />}
                onClick={listening ? stopListening : startListening}
                disabled={busy || speaking}
              >
                {listening
                  ? (ne ? "रोक्नुहोस्" : "Stop")
                  : (ne ? "आवाजमा उत्तर" : "Answer by voice")}
              </Button>
              <Button
                size="small"
                variant="outlined"
                startIcon={<VolumeUpRoundedIcon />}
                onClick={endInterview}
                disabled={busy}
              >
                {ne ? "अन्तर्वार्ता समाप्त" : "End interview"}
              </Button>
            </Stack>
          </Stack>
        )}

        <Box className="messages" sx={{ maxHeight: 420, overflowY: "auto", py: 2 }}>
          {messages.map((m, i) => (
            <Box key={i} className={`message-row ${m.role}`}>
              <Box className={`message-bubble ${m.role}`}>
                {m.role === "assistant" ? <AIResponse value={m.content} /> : m.content}
              </Box>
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
