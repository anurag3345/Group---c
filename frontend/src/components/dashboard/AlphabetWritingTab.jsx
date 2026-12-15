import { useEffect, useMemo, useRef, useState } from "react";
import { Box, Button, IconButton, Paper, Stack, Typography } from "@mui/material";
import VolumeUpRoundedIcon from "@mui/icons-material/VolumeUpRounded";
import GridOnRoundedIcon from "@mui/icons-material/GridOnRounded";
import UndoRoundedIcon from "@mui/icons-material/UndoRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import { useLearning } from "../../context/LearningContext";
import { getCurriculum, speakText } from "../../data/curriculumIndex";

export default function AlphabetWritingTab() {
  const { targetLanguage, uiLanguage, t } = useLearning();
  const ne = uiLanguage === "ne";
  const curriculum = getCurriculum(targetLanguage);
  const scripts = curriculum.scripts || [];

  const [scriptIdx, setScriptIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [showGuide, setShowGuide] = useState(true);
  const [checkAnswer, setCheckAnswer] = useState(null);

  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  const historyRef = useRef([]);

  useEffect(() => {
    setScriptIdx(0);
    setCharIdx(0);
    setCheckAnswer(null);
  }, [targetLanguage]);

  useEffect(() => {
    setCharIdx(0);
    setCheckAnswer(null);
  }, [scriptIdx]);

  const activeScript = scripts[scriptIdx] || scripts[0];
  const chars = activeScript?.chars || [];
  const activeChar = chars[charIdx] || chars[0];

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    historyRef.current = [];
  };

  useEffect(() => {
    clearCanvas();
    setCheckAnswer(null);
  }, [activeChar?.char, targetLanguage, scriptIdx]);

  const getPoint = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const ctx = canvas.getContext("2d");
    historyRef.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    drawingRef.current = true;
    const pt = getPoint(e);
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#312e81";
    ctx.lineWidth = 8;
  };

  const handlePointerMove = (e) => {
    if (!drawingRef.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext("2d");
    const pt = getPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    if (!canvas || historyRef.current.length === 0) return;
    const ctx = canvas.getContext("2d");
    const prev = historyRef.current.pop();
    ctx.putImageData(prev, 0, 0);
  };

  const quizOptions = useMemo(() => {
    if (!activeChar) return [];
    const raw = [activeChar.reading, ...(activeChar.distractors || ["e", "o"])];
    // Deterministic ordering rotated by charIdx so answer isn't always first
    const shift = charIdx % raw.length;
    return raw.map((_, idx) => raw[(idx + shift) % raw.length]);
  }, [activeChar, charIdx]);

  if (!activeScript || !activeChar) return null;

  return (
    <Paper className="content-card" elevation={0}>
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 1.8 }}>
        {scripts.map((sc, idx) => (
          <button
            key={sc.id}
            type="button"
            className={`subtab-pill ${scriptIdx === idx ? "active" : ""}`}
            onClick={() => setScriptIdx(idx)}
          >
            {ne ? sc.labelNe : sc.labelEn}
          </button>
        ))}
      </Stack>

      <Typography className="subtab-desc">
        {ne ? activeScript.descNe : activeScript.descEn}
      </Typography>

      <Box className="char-selector-grid">
        {chars.map((item, idx) => (
          <button
            key={`${item.char}-${idx}`}
            type="button"
            className={`char-tile-btn ${charIdx === idx ? "selected" : ""}`}
            onClick={() => setCharIdx(idx)}
          >
            <span className="char-tile-main">{item.char}</span>
            <span className="char-tile-reading">{item.reading}</span>
          </button>
        ))}
      </Box>

      <Box className="alphabet-detail-grid">
        <Paper className="pronounce-card" elevation={0}>
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap={1.5}>
            <Box>
              <Typography className="big-char-display">{activeChar.char}</Typography>
              <Typography className="big-char-ipa">{activeChar.ipa}</Typography>
            </Box>
            <Stack spacing={0.8}>
              <Button
                size="small"
                className="listen-purple-btn"
                startIcon={<VolumeUpRoundedIcon fontSize="small" />}
                onClick={() => speakText(activeChar.char, targetLanguage, 1.0)}
              >
                {t.listen}
              </Button>
              <Button
                size="small"
                variant="outlined"
                className="slow-outline-btn"
                startIcon={<VolumeUpRoundedIcon fontSize="small" />}
                onClick={() => speakText(activeChar.char, targetLanguage, 0.55)}
              >
                {t.slow}
              </Button>
            </Stack>
          </Stack>

          <Box sx={{ mt: 2 }}>
            <Typography fontSize={12} fontWeight={700} color="text.primary">
              {t.howToPronounce}
            </Typography>
            <Typography fontSize={12.5} color="text.secondary" sx={{ mt: 0.4, lineHeight: 1.6 }}>
              {ne ? activeChar.pronNe : activeChar.pronEn}
            </Typography>
          </Box>

          <Box className="example-word-box">
            <Box>
              <Typography fontSize={11} color="text.secondary">
                {t.exampleWord}
              </Typography>
              <Typography fontSize={13.5} fontWeight={700} sx={{ mt: 0.2 }}>
                {activeChar.example} •{" "}
                <span style={{ color: "#10b981" }}>
                  {ne ? activeChar.exampleMeaningNe : activeChar.exampleMeaningEn}
                </span>
              </Typography>
            </Box>
            <IconButton
              size="small"
              className="soft-audio-icon"
              onClick={() => speakText(activeChar.example.split(" ")[0], targetLanguage, 0.9)}
            >
              <VolumeUpRoundedIcon fontSize="small" />
            </IconButton>
          </Box>
        </Paper>

        <Paper className="stroke-pad-card" elevation={0}>
          <Typography fontSize={13} fontWeight={700}>
            {t.strokePadTitle}
          </Typography>
          <Typography fontSize={11.5} color="text.secondary" sx={{ mt: 0.2 }}>
            {t.strokePadSub}
          </Typography>

          <Stack direction="row" spacing={0.8} sx={{ mt: 1.4, mb: 1.5 }}>
            <Button
              size="small"
              className={`pad-tool-btn ${showGuide ? "active" : ""}`}
              startIcon={<GridOnRoundedIcon sx={{ fontSize: 14 }} />}
              onClick={() => setShowGuide((g) => !g)}
            >
              {t.guideBtn}
            </Button>
            <Button
              size="small"
              className="pad-tool-btn"
              startIcon={<UndoRoundedIcon sx={{ fontSize: 14 }} />}
              onClick={handleUndo}
            >
              {t.undoBtn}
            </Button>
            <Button
              size="small"
              className="pad-tool-btn danger"
              startIcon={<DeleteOutlineRoundedIcon sx={{ fontSize: 14 }} />}
              onClick={clearCanvas}
            >
              {t.clearBtn}
            </Button>
          </Stack>

          <Box className="stroke-canvas-box">
            {showGuide && (
              <>
                <div className="canvas-crosshair-h" />
                <div className="canvas-crosshair-v" />
                <span className="canvas-watermark">{activeChar.char}</span>
              </>
            )}
            <canvas
              ref={canvasRef}
              width={260}
              height={220}
              className="stroke-canvas"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
            />
          </Box>
        </Paper>
      </Box>

      <Box className="quick-recognition-bar">
        <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap">
          <Typography fontSize={13.5} fontWeight={700}>
            {t.quickCheckPrefix} <span style={{ fontSize: 17 }}>{activeChar.char}</span> = ?
          </Typography>
          {checkAnswer && (
            <Typography
              fontSize={12}
              fontWeight={700}
              color={checkAnswer === activeChar.reading ? "success.main" : "error.main"}
            >
              {checkAnswer === activeChar.reading ? t.correctCheck : t.tryAgainCheck}
            </Typography>
          )}
        </Stack>
        <Stack direction="row" spacing={1}>
          {quizOptions.map((opt) => {
            const isSelected = checkAnswer === opt;
            const isCorrect = opt === activeChar.reading;
            return (
              <button
                key={opt}
                type="button"
                className={`quick-opt-btn ${
                  isSelected ? (isCorrect ? "correct" : "wrong") : ""
                }`}
                onClick={() => setCheckAnswer(opt)}
              >
                {opt}
              </button>
            );
          })}
        </Stack>
      </Box>
    </Paper>
  );
}
