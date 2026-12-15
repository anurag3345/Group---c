import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  FormControlLabel,
  Paper,
  Radio,
  RadioGroup,
  Stack,
  Typography,
} from "@mui/material";
import {
  evaluateQuiz,
  getQuizAnswerIndex,
  parseInlineMarkdown,
  parseMarkdownText,
  parseAIResponse,
} from "../utils/aiResponse";

const LABELS = {
  detected_language: "Detected language",
  translation: "Translation",
  notes: "Note",
  items: "Vocabulary",
  term: "Word or expression",
  word: "Word",
  reading: "Pronunciation",
  part_of_speech: "Part of speech",
  meaning: "Meaning",
  example: "Example",
  example_translation: "Example translation",
  corrected_text: "Corrected sentence",
  original_text: "Original text",
  explanation: "Explanation",
  issues: "Corrections",
  summary: "Summary",
  key_points: "Key points",
  difficult_topics: "Difficult concepts",
  vocabulary: "Key vocabulary",
  questions: "Practice quiz",
  practice_questions: "Practice quiz",
  lesson_title: "Lesson",
  learning_objectives: "Learning objectives",
  sentence_walkthroughs: "Sentence walkthroughs",
  original: "Source sentence",
  pronunciation_or_reading: "Pronunciation or reading",
  grammar_point: "Grammar point",
  study_tip: "Study tip",
  dataset_source: "Dataset source",
  dataset_examples_used: "Dataset examples used",
  feedback: "Feedback",
  strengths: "Strengths",
  areas_to_improve: "Areas to improve",
  score: "Score",
};

function labelFor(key) {
  return LABELS[key] || key.replace(/[_-]+/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function displayValue(value) {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "number") return String(value);
  return value;
}

function InlineParts({ parts }) {
  return parts.map((part, index) => {
    if (part.type === "strong") return <strong key={index}>{part.text}</strong>;
    if (part.type === "emphasis") return <em key={index}>{part.text}</em>;
    return <span key={index}>{part.text}</span>;
  });
}

function InlineMarkdown({ value }) {
  return <InlineParts parts={parseInlineMarkdown(value)} />;
}

function MarkdownText({ value, fontSize = 12.5, color = "text.primary" }) {
  return (
    <Box sx={{ fontSize, color, overflowWrap: "anywhere" }}>
      {parseMarkdownText(value).map((line, index) => {
        if (line.type === "blank") return <Box key={index} sx={{ height: 0.6 }} />;
        if (line.type === "heading") {
          return (
            <Typography key={index} component="div" fontSize={fontSize + 1} fontWeight={800} sx={{ mt: 0.5 }}>
              <InlineParts parts={line.parts} />
            </Typography>
          );
        }
        if (line.type === "bullet" || line.type === "numbered") {
          return (
            <Box key={index} sx={{ display: "flex", gap: 0.8, pl: 0.5, mb: 0.35 }}>
              <span aria-hidden={line.type === "bullet" ? "true" : undefined}>
                {line.type === "bullet" ? "•" : `${line.number}.`}
              </span>
              <span><InlineParts parts={line.parts} /></span>
            </Box>
          );
        }

        return (
          <Typography key={index} component="div" fontSize={fontSize} color={color} sx={{ whiteSpace: "pre-wrap", mb: 0.35 }}>
            <InlineParts parts={line.parts} />
          </Typography>
        );
      })}
    </Box>
  );
}

function VocabularyList({ entries }) {
  return (
    <Stack spacing={1}>
      {entries.map((entry, index) => (
        <Paper key={`${entry.term || entry.word || "entry"}-${index}`} elevation={0} sx={{ p: 1.25, border: "1px solid", borderColor: "divider", borderRadius: 2 }}>
          <Typography fontSize={14} fontWeight={800}>
            {typeof (entry.term || entry.word) === "string" || typeof (entry.term || entry.word) === "number"
              ? <InlineMarkdown value={entry.term || entry.word} />
              : `Entry ${index + 1}`}
            {typeof entry.reading === "string" ? ` (${entry.reading})` : ""}
          </Typography>
          {typeof entry.part_of_speech === "string" && (
            <Typography fontSize={11.5} color="text.secondary"><InlineMarkdown value={entry.part_of_speech} /></Typography>
          )}
          {["meaning", "translation", "example", "example_translation"].map((key) => (
            entry[key] ? (
              <Box key={key} sx={{ mt: 0.5 }}>
                <Typography component="span" fontSize={12.5} fontWeight={700}>{labelFor(key)}: </Typography>
                <FieldValue value={entry[key]} />
              </Box>
            ) : null
          ))}
        </Paper>
      ))}
    </Stack>
  );
}

function optionLabel(option) {
  if (typeof option === "string" || typeof option === "number") return String(option);
  if (option && typeof option === "object") {
    const value = option.text ?? option.label ?? option.value;
    return typeof value === "string" || typeof value === "number" ? String(value) : "";
  }
  return "";
}

function Quiz({ questions }) {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const { scoreable, answeredCount, correctCount } = evaluateQuiz(questions, answers);

  return (
    <Stack spacing={1.2}>
      {questions.map((question, index) => {
        const options = Array.isArray(question.options) ? question.options : [];
        const answer = getQuizAnswerIndex(question);
        const hasAnswer = answer !== null && answer >= 0 && answer < options.length;
        return (
          <Paper key={`${typeof question.question === "string" ? question.question : "question"}-${index}`} elevation={0} sx={{ p: 1.25, border: "1px solid", borderColor: "divider", borderRadius: 2 }}>
            <Typography fontSize={13.5} fontWeight={800} sx={{ mb: 0.75 }}>
              Question {index + 1}. {typeof question.question === "string" ? <InlineMarkdown value={question.question} /> : "Practice question"}
            </Typography>
            {options.length > 0 ? (
              <RadioGroup
                value={answers[index] === undefined ? "" : String(answers[index])}
                onChange={(event) => {
                  if (!submitted) {
                    setAnswers((current) => ({ ...current, [index]: Number(event.target.value) }));
                  }
                }}
              >
                {options.map((option, optionIndex) => {
                  const correct = submitted && hasAnswer && optionIndex === answer;
                  const incorrect = submitted && answers[index] === optionIndex && hasAnswer && optionIndex !== answer;
                  return (
                    <FormControlLabel
                      key={optionIndex}
                      value={String(optionIndex)}
                      disabled={submitted}
                      control={<Radio size="small" />}
                      label={(
                        <Typography fontSize={12.5} color={correct ? "success.main" : incorrect ? "error.main" : "text.primary"}>
                          <InlineMarkdown value={optionLabel(option)} />
                        </Typography>
                      )}
                      sx={{ my: -0.3 }}
                    />
                  );
                })}
              </RadioGroup>
            ) : (
              <Typography fontSize={12.5} color="text.secondary">No answer choices were provided.</Typography>
            )}
            {submitted && question.explanation && (
              <Box sx={{ mt: 0.5 }}>
                <Typography fontSize={12} fontWeight={700} color="text.secondary">Explanation:</Typography>
                <FieldValue value={question.explanation} />
              </Box>
            )}
            {submitted && !hasAnswer && (
              <Alert severity="warning" sx={{ mt: 0.75 }}>The answer key for this question is unavailable.</Alert>
            )}
          </Paper>
        );
      })}
      {scoreable ? (
        <>
          <Button
            size="small"
            variant="contained"
            disabled={submitted || answeredCount !== questions.length}
            onClick={() => setSubmitted(true)}
            sx={{ alignSelf: "flex-start" }}
          >
            Check answers
          </Button>
          {submitted && (
            <Alert severity={correctCount === questions.length ? "success" : "info"}>
              Score: {correctCount} of {questions.length} correct.
            </Alert>
          )}
        </>
      ) : (
        <Alert severity="info">Answers are shown for practice; this response does not include a complete answer key.</Alert>
      )}
    </Stack>
  );
}

function FieldValue({ value, depth = 0 }) {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value !== "object") {
    return <MarkdownText value={displayValue(value)} />;
  }
  if (Array.isArray(value)) {
    if (!value.length) return null;
    if (value.every((item) => item && typeof item === "object" && (item.term || item.word))) {
      return <VocabularyList entries={value} />;
    }
    if (value.every((item) => item && typeof item === "object" && item.question)) {
      return <Quiz questions={value} />;
    }
    return (
      <Stack spacing={0.75}>
        {value.map((item, index) => (
          <Paper key={index} elevation={0} sx={{ p: 1, bgcolor: depth % 2 ? "background.paper" : "action.hover", borderRadius: 1.5 }}>
            <FieldValue value={item} depth={depth + 1} />
          </Paper>
        ))}
      </Stack>
    );
  }
  return <ObjectFields value={value} depth={depth + 1} />;
}

function ObjectFields({ value, depth = 0 }) {
  const rawTitle = value.lesson_title || value.title;
  const title = typeof rawTitle === "string" || typeof rawTitle === "number" ? rawTitle : null;
  const ignoredKeys = new Set(["document_id", ...(title ? ["lesson_title", "title"] : [])]);
  const entries = Object.entries(value).filter(([key, item]) => !ignoredKeys.has(key) && item !== null && item !== undefined && item !== "");

  return (
    <Stack spacing={1.1}>
      {title && <Typography fontSize={15} fontWeight={800}>{title}</Typography>}
      {entries.map(([key, item]) => {
        if ((key === "items" || key === "vocabulary") && Array.isArray(item) && item.length > 0 && item.every((entry) => entry && typeof entry === "object" && (entry.term || entry.word))) {
          return (
            <Box key={key}>
              <Typography fontSize={12.5} fontWeight={800} sx={{ mb: 0.6 }}>{labelFor(key)}</Typography>
              <VocabularyList entries={item} />
            </Box>
          );
        }
        if ((key === "questions" || key === "practice_questions") && Array.isArray(item) && item.length > 0 && item.every((question) => question && typeof question === "object" && question.question)) {
          return (
            <Box key={key}>
              <Typography fontSize={12.5} fontWeight={800} sx={{ mb: 0.6 }}>{labelFor(key)}</Typography>
              <Quiz questions={item} />
            </Box>
          );
        }
        return (
          <Box key={key}>
            <Typography fontSize={12.5} fontWeight={800} sx={{ mb: 0.35 }}>{labelFor(key)}</Typography>
            <FieldValue value={item} depth={depth + 1} />
          </Box>
        );
      })}
    </Stack>
  );
}

export default function AIResponse({ value }) {
  const response = parseAIResponse(value);
  if (response === null || response === undefined || response === "") {
    return <Typography fontSize={12.5} color="text.secondary">No response content was returned.</Typography>;
  }
  if (typeof response === "string" || typeof response === "number" || typeof response === "boolean") {
    return <FieldValue value={response} />;
  }
  if (!Array.isArray(response) && Object.keys(response).length === 0) {
    return <Typography fontSize={12.5} color="text.secondary">No response content was returned.</Typography>;
  }
  if (Array.isArray(response)) {
    return <FieldValue value={response} />;
  }
  return <ObjectFields value={response} />;
}
