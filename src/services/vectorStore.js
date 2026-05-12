import { MemoryVectorStore } from "langchain/vectorstores/memory";
import { embeddings } from "./embeddingService.js";

let vectorStore;

export async function createVectorStore(docs) {
  vectorStore = await MemoryVectorStore.fromDocuments(docs, embeddings);
}

export function hasVectorStore() {
  return !!vectorStore;
}


export async function similaritySearchWithScore(query, count = 3) {
  if (!vectorStore) return [];

  return await vectorStore.similaritySearchWithScore(query, count);
}
