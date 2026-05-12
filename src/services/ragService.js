import {
  buildContextPrompt,
  engineerContext,
  engineerQuery,
  isWeakAnswer,
  isWeakContext,
} from "./contextEngineer.js";
import { askLLM } from "./llmService.js";
import { hasVectorStore, similaritySearchWithScore } from "./vectorStore.js";

const LOW_SIMILARITY_SCORE = 0.9;

async function getDirectAnswer(question) {
  const answer = await askLLM(question);

  return {
    answer,
    source: "LLM",
  };
}

export async function getAnswer(question) {
  const query = engineerQuery(question);

  console.log("Question:", query.normalizedQuestion);

  if (!query.normalizedQuestion) {
    return {
      answer: "Please ask a question.",
      source: "SYSTEM",
    };
  }

  if (!hasVectorStore()) {
    return await getDirectAnswer(query.normalizedQuestion);
  }

  const results = await similaritySearchWithScore(query.searchQuery, 8);

  if (!results || results.length === 0) {
    return await getDirectAnswer(query.normalizedQuestion);
  }

  const engineeredContext = engineerContext(results);

  console.log("Best similarity score:", engineeredContext.bestScore);
  console.log("Context length:", engineeredContext.context.length);

  if (
    engineeredContext.bestScore > LOW_SIMILARITY_SCORE ||
    isWeakContext(engineeredContext.context)
  ) {
    console.log("Weak PDF context, using direct LLM answer");
    return await getDirectAnswer(query.normalizedQuestion);
  }

  const prompt = buildContextPrompt({
    question: query.normalizedQuestion,
    context: engineeredContext.context,
  });

  const answer = await askLLM(prompt, {
    systemPrompt: "You are a precise PDF question-answering assistant.",
  });

  if (isWeakAnswer(answer)) {
    console.log("PDF answer was weak, using direct LLM answer");
    return await getDirectAnswer(query.normalizedQuestion);
  }

  return {
    answer,
    source: "PDF",
    pages: engineeredContext.pages,
  };
}
