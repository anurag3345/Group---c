
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import SendRoundedIcon from "@mui/icons-material/SendRounded";
import { learningApi } from "../api/client";
import { useLearning } from "../context/LearningContext";
import { LANGUAGES } from "../data/i18n";
import AIResponse from "../components/AIResponse";
import { getReadableError } from "../utils/aiResponse";

export default function Reading() {
  const navigate = useNavigate();
  const { uiLanguage, t } = useLearning();
  const ne = uiLanguage === "ne";

  const [text, setText] = useState("");
  const [file, setFile] = useState(null);
  const [output, setOutput] = useState("en");
  const [explain, setExplain] = useState(uiLanguage);
  const [result, setResult] = useState(null);
  const [documentId, setDocumentId] = useState(null);
  const [pdfUploaded, setPdfUploaded] = useState(false);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState([]);
  const [sessionId, setSessionId] = useState(null);
  const [chatBusy, setChatBusy] = useState(false);
  const [chatError, setChatError] = useState("");

  const hasToken = Boolean(
    localStorage.getItem("polyglot_token") ||
    sessionStorage.getItem("polyglot_token")
  );

  const resetDocumentChat = () => {
    setDocumentId(null);
    setPdfUploaded(false);
    setSessionId(null);
    setChatMessages([]);
    setChatInput("");
    setChatError("");
  };

  const analyze = async () => {
    setBusy(true);
    setError("");
    setResult(null);
    resetDocumentChat();

    try {
      let data;

      if (file) {
        const fd = new FormData();
        fd.append("file", file);

        data = (
          await learningApi.readPdf(fd, output, explain)
        ).data;
      } else {
        data = (
          await learningApi.readText({
            text,
            output_language: output,
            explanation_language: explain,
          })
        ).data;
      }

      setResult(data);

      if (file) {
        setPdfUploaded(true);
        setDocumentId(data.document_id || null);
      }
    } catch (e) {
      setError(getReadableError(e, "Unable to analyze this material."));
    } finally {
      setBusy(false);
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0] || null;

    setFile(selectedFile);
    setText("");
    setResult(null);
    setError("");
    resetDocumentChat();

    // Allow selecting the same file again later.
    e.target.value = "";
  };

  const handleTextChange = (e) => {
    const newText = e.target.value;

    setText(newText);

    if (newText.trim()) {
      setFile(null);
      setResult(null);
      setError("");
      resetDocumentChat();
    }
  };

  const sendChatMessage = async () => {
    const message = chatInput.trim();

    if (
      !message ||
      !hasToken ||
      !documentId ||
      chatBusy
    ) {
      return;
    }

    setChatBusy(true);
    setChatError("");
    setChatInput("");

    setChatMessages((previous) => [
      ...previous,
      { role: "user", content: message },
    ]);

    try {
      const response = await learningApi.conversation({
        message,
        language: explain,
        topic: `Questions about ${file?.name || "the uploaded PDF"}`,
        mode: "conversation",
        document_id: documentId,
        ...(sessionId ? { session_id: sessionId } : {}),
      });

      setSessionId(response.data.session_id);

      setChatMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: response.data.reply,
        },
      ]);
    } catch (e) {
      setChatError(getReadableError(e, "Unable to send your question. Please try again."));
      setChatInput(message);
    } finally {
      setChatBusy(false);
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

        <Typography
          fontSize={12.5}
          color="text.secondary"
          sx={{ mt: 0.3, mb: 2 }}
        >
          {ne
            ? "पाठ वा PDF बाट सारांश, मुख्य शब्द र अभ्यास प्रश्न निकाल्नुहोस्।"
            : "Extract text, summarize, learn key terms, and generate practice questions."}
        </Typography>

        <Box className="reading-grid">
          <Box>
            <Box className="upload-zone" sx={{ mt: 0 }}>
              <CloudUploadOutlinedIcon />

              <Typography>
                {ne ? "PDF कागजात छान्नुहोस्" : "Choose a PDF document"}
              </Typography>

              <Button component="label" variant="outlined" sx={{ mt: 1 }}>
                {ne ? "PDF खोज्नुहोस्" : "Browse PDF"}

                <input
                  hidden
                  type="file"
                  accept="application/pdf"
                  onChange={handleFileChange}
                />
              </Button>

              {file && (
                <Typography variant="caption" sx={{ mt: 1 }}>
                  {file.name}
                </Typography>
              )}
            </Box>

            <Typography className="auth-or">
              {ne ? "वा पाठ टाँस्नुहोस्" : "OR PASTE TEXT"}
            </Typography>

            <TextField
              multiline
              minRows={6}
              fullWidth
              value={text}
              onChange={handleTextChange}
              placeholder={
                ne
                  ? "कम्तीमा ३० अक्षरको पाठ टाँस्नुहोस्..."
                  : "Paste your reading passage here (at least 30 characters)..."
              }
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
              {ne
                ? "AI अध्ययन किट बनाउनुहोस्"
                : "Generate AI Study Kit"}
            </Button>
          </Box>

          <Paper className="pronounce-card" elevation={0}>
            <Typography
              fontSize={14}
              fontWeight={700}
              sx={{ mb: 1.2 }}
            >
              {ne ? "अध्ययन नतिजा" : "Study Results"}
            </Typography>

            {busy ? (
              <Box className="empty-result">
                <CircularProgress />
              </Box>
            ) : error ? (
              <Alert severity="error">{error}</Alert>
            ) : result ? (
              <Box sx={{ maxHeight: 520, overflowY: "auto" }}>
                <AIResponse value={result} />
              </Box>
            ) : (
              <Typography fontSize={12.5} color="text.secondary">
                {ne
                  ? "सारांश, ५ मुख्य शब्द र ५ प्रश्न यहाँ देखिनेछन्।"
                  : "Summary, 5 key terms, and 5 MCQs will appear here."}
              </Typography>
            )}
          </Paper>
        </Box>

        {pdfUploaded && (
          <Paper
            elevation={0}
            sx={{
              mt: 3,
              p: { xs: 1.5, sm: 2 },
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 2,
            }}
          >
            <Typography fontSize={17} fontWeight={800}>
              {ne ? "PDF सँग कुराकानी गर्नुहोस्" : "Chat with your PDF"}
            </Typography>

            <Typography
              fontSize={12.5}
              color="text.secondary"
              sx={{ mt: 0.5, mb: 2 }}
            >
              {file?.name || "Uploaded PDF"} ·{" "}
              {ne
                ? "यस कागजातबारे थप प्रश्न सोध्नुहोस्।"
                : "Ask follow-up questions about this document without uploading it again."}
            </Typography>

            {!hasToken ? (
              <Alert severity="info" sx={{ mb: 2 }}>
                {ne
                  ? "PDF सँग कुराकानी गर्न पहिले लगइन गर्नुहोस्। अध्ययन किट भने लगइन नगरी पनि बनाउन सकिन्छ। लगइन गरेपछि PDF फेरि अपलोड गर्नुहोस्।"
                  : "Please sign in and upload your PDF again to start a saved conversation. Anonymous uploads can still generate a study kit, but document chat requires an account."}

                <Button
                  size="small"
                  onClick={() => navigate("/auth")}
                  sx={{ ml: 1 }}
                >
                  {ne ? "लगइन" : "Sign in"}
                </Button>
              </Alert>
            ) : !documentId ? (
              <Alert severity="warning" sx={{ mb: 2 }}>
                {ne
                  ? "कागजात कुराकानीका लागि सुरक्षित हुन सकेन। कृपया PDF फेरि अपलोड गर्नुहोस्।"
                  : "This PDF was not saved to your account. Please upload it again to enable document chat."}
              </Alert>
            ) : (
              <>
                <Stack spacing={1.5} sx={{ mb: 2 }}>
                  {chatMessages.map((item, index) => (
                    <Box
                      key={`${index}-${item.role}`}
                      sx={{
                        display: "flex",
                        justifyContent:
                          item.role === "user" ? "flex-end" : "flex-start",
                      }}
                    >
                      <Box
                        sx={{
                          maxWidth: "90%",
                          p: 1.5,
                          borderRadius: 2,
                          bgcolor:
                            item.role === "user"
                              ? "action.selected"
                              : "background.default",
                          border: "1px solid",
                          borderColor: "divider",
                        }}
                      >
                        <Typography
                          fontSize={11}
                          fontWeight={800}
                          color="text.secondary"
                          sx={{ mb: 0.5 }}
                        >
                          {item.role === "user"
                            ? ne ? "तपाईं" : "You"
                            : "Polyglot AI"}
                        </Typography>

                        {item.role === "assistant" ? (
                          <AIResponse value={item.content} />
                        ) : (
                          <Typography
                            fontSize={13.5}
                            sx={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}
                          >
                            {item.content}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  ))}

                  {chatBusy && (
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                      }}
                    >
                      <CircularProgress size={17} />
                      <Typography fontSize={12} color="text.secondary">
                        {ne
                          ? "उत्तर तयार हुँदैछ..."
                          : "Thinking about your PDF..."}
                      </Typography>
                    </Box>
                  )}
                </Stack>

                {chatError && (
                  <Alert severity="error" sx={{ mb: 1.5 }}>
                    {chatError}
                  </Alert>
                )}

                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={1}
                  alignItems="stretch"
                >
                  <TextField
                    fullWidth
                    multiline
                    maxRows={4}
                    size="small"
                    value={chatInput}
                    disabled={!hasToken || !documentId || chatBusy}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (
                        e.key === "Enter" &&
                        !e.shiftKey &&
                        !e.nativeEvent.isComposing
                      ) {
                        e.preventDefault();
                        sendChatMessage();
                      }
                    }}
                    placeholder={
                      ne
                        ? "यस PDF बारे प्रश्न सोध्नुहोस्..."
                        : "Ask anything about this PDF..."
                    }
                  />

                  <Button
                    variant="contained"
                    disabled={
                      !hasToken ||
                      !documentId ||
                      chatBusy ||
                      !chatInput.trim()
                    }
                    onClick={sendChatMessage}
                    endIcon={<SendRoundedIcon />}
                    sx={{ minWidth: { sm: 110 } }}
                  >
                    {ne ? "पठाउनुहोस्" : "Send"}
                  </Button>
                </Stack>

                <Typography
                  fontSize={11}
                  color="text.secondary"
                  sx={{ mt: 1 }}
                >
                  {ne
                    ? "उत्तरहरू अपलोड गरिएको PDF को सामग्रीमा आधारित हुनेछन्।"
                    : "Answers are grounded in the uploaded PDF. If the document does not contain an answer, the AI should tell you."}
                </Typography>
              </>
            )}
          </Paper>
        )}
      </Paper>
    </Stack>
  );
}
