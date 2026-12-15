export function parseAIResponse(value) {
  if (typeof value !== "string") return value;

  const trimmed = value.trim();
  if (!trimmed || (trimmed[0] !== "{" && trimmed[0] !== "[")) {
    return value;
  }

  try {
    const parsed = JSON.parse(trimmed);
    return parsed !== null && typeof parsed === "object" ? parsed : value;
  } catch {
    return value;
  }
}

export function parseInlineMarkdown(value) {
  const tokenPattern = /(\*\*[^*\n]+?\*\*|__[^_\n]+?__|\*[^*\n]+?\*|_[^_\n]+?_)/g;
  return String(value).split(tokenPattern).filter(Boolean).map((part) => {
    if ((part.startsWith("**") && part.endsWith("**")) ||
        (part.startsWith("__") && part.endsWith("__"))) {
      return { type: "strong", text: part.slice(2, -2) };
    }
    if ((part.startsWith("*") && part.endsWith("*")) ||
        (part.startsWith("_") && part.endsWith("_"))) {
      return { type: "emphasis", text: part.slice(1, -1) };
    }
    return { type: "text", text: part };
  });
}

export function parseMarkdownText(value) {
  return String(value).split(/\r?\n/).map((line) => {
    if (!line.trim()) return { type: "blank" };

    const heading = line.match(/^\s{0,3}#{1,6}\s+(.+)$/);
    if (heading) return { type: "heading", parts: parseInlineMarkdown(heading[1]) };

    const bullet = line.match(/^\s*[-*+]\s+(.+)$/);
    if (bullet) return { type: "bullet", parts: parseInlineMarkdown(bullet[1]) };

    const numbered = line.match(/^\s*(\d+)[.)]\s+(.+)$/);
    if (numbered) {
      return {
        type: "numbered",
        number: numbered[1],
        parts: parseInlineMarkdown(numbered[2]),
      };
    }

    return { type: "paragraph", parts: parseInlineMarkdown(line) };
  });
}

export function getQuizAnswerIndex(question) {
  const value = question.answer_index ?? question.answerIndex ?? question.ans;
  return Number.isInteger(value) ? value : null;
}

export function evaluateQuiz(questions, answers) {
  const scoreable = questions.length > 0 && questions.every((question) => {
    const options = Array.isArray(question.options) ? question.options : [];
    const answer = getQuizAnswerIndex(question);
    return answer !== null && answer >= 0 && answer < options.length;
  });
  const answeredCount = questions.reduce(
    (count, _, index) => count + (Number.isInteger(answers[index]) ? 1 : 0),
    0,
  );
  const correctCount = questions.reduce(
    (count, question, index) =>
      count + (answers[index] === getQuizAnswerIndex(question) ? 1 : 0),
    0,
  );
  return { scoreable, answeredCount, correctCount };
}

export function getReadableError(error, fallback) {
  const detail = error?.response?.data?.detail;
  if (typeof detail === "string" && detail.trim()) return detail;

  if (Array.isArray(detail)) {
    const messages = detail.map((item) => {
      if (typeof item === "string") return item;
      if (!item || typeof item !== "object") return "";
      const location = Array.isArray(item.loc)
        ? item.loc.filter((part) => part !== "body").join(" > ")
        : "";
      const message = typeof item.msg === "string" ? item.msg : item.message;
      return [location, message].filter(Boolean).join(": ");
    }).filter(Boolean);

    if (messages.length) return messages.join("\n");
  }

  if (detail && typeof detail === "object") {
    if (typeof detail.message === "string" && detail.message.trim()) {
      return detail.message;
    }
    if (typeof detail.msg === "string" && detail.msg.trim()) {
      return detail.msg;
    }
  }

  return fallback;
}
