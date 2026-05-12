const DEFAULT_MAX_CHARS = 6000;

const badAnswerSignals = [
  "not found",
  "does not mention",
  "not mentioned",
  "no information",
  "cannot find",
  "i don't know",
  "provide more context",
];

export function engineerQuery(question) {
  const normalizedQuestion = String(question || "").trim().replace(/\s+/g, " ");

  return {
    originalQuestion: question,
    normalizedQuestion,
    searchQuery: normalizedQuestion,
  };
}

export function engineerContext(results, options = {}) {
  const maxChars = options.maxChars || DEFAULT_MAX_CHARS;
  const threshold = options.threshold || 1.2;
  const fallbackCount = options.fallbackCount || 5;

  if (!Array.isArray(results) || results.length === 0) {
    return {
      context: "",
      docs: [],
      pages: "",
      bestScore: null,
    };
  }

  const bestScore = results[0]?.[1] ?? null;
  let filtered = results.filter(([, score]) => score < threshold);

  if (filtered.length === 0) {
    filtered = results.slice(0, fallbackCount);
  }

  const seen = new Set();
  const docs = [];
  let totalChars = 0;

  for (const [doc, score] of filtered) {
    const text = String(doc.pageContent || "").trim();

    if (!text || seen.has(text)) {
      continue;
    }

    if (totalChars + text.length > maxChars && docs.length > 0) {
      break;
    }

    seen.add(text);
    totalChars += text.length;
    docs.push({ doc, score, text });
  }

  const context = docs
    .map(({ doc, text }, index) => {
      const page = doc.metadata?.page ? `page ${doc.metadata.page}` : "unknown page";
      return `[Source ${index + 1}, ${page}]\n${text}`;
    })
    .join("\n\n");

  const pages = [
    ...new Set(docs.map(({ doc }) => doc.metadata?.page).filter(Boolean)),
  ].join(", ");

  return {
    context,
    docs,
    pages,
    bestScore,
  };
}

export function buildContextPrompt({ question, context }) {
  return `You are the context engineer for a PDF question-answering assistant.

Your job:
- Answer using only the supplied PDF context.
- Prefer the most relevant source snippets over general knowledge.
- Keep the answer short, clean, and directly useful.
- Mention page numbers when they are available.
- If the context does not contain the answer, say exactly: "Not found in PDF"

PDF context:
${context}

Question:
${question}`;
}

export function isWeakContext(context) {
  return !context || context.trim().length < 50;
}

export function isWeakAnswer(answer) {
  const normalizedAnswer = String(answer || "").toLowerCase();
  return badAnswerSignals.some(signal => normalizedAnswer.includes(signal));
}
