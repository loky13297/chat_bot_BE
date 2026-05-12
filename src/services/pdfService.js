import { loadPDFPages, loadPDFText } from "./pdfLoader.js";
import { RecursiveCharacterTextSplitter } from "langchain/text_splitter";
import { createVectorStore } from "./vectorStore.js";

export async function processPDF(filePath) {
  console.log("Processing PDF:", filePath);
  const pages = await loadPDFPages(filePath);
  // const text = await loadPDFText(filePath);

  // console.log("Extracted text length:", text.length);

  //Split text
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1500,
    chunkOverlap: 200,
  });

  // const docs = await splitter.createDocuments([text]);

  // console.log("Docs created:", docs.length);

  // //Create vector store
  // await createVectorStore(docs);


    let allDocs = [];

  for (const page of pages) {
    const docs = await splitter.createDocuments([page.text]);

    // attach page number to each chunk
    const docsWithMeta = docs.map(doc => ({
      ...doc,
      metadata: {
        page: page.pageNumber,
      },
    }));

    allDocs.push(...docsWithMeta);
  }

  console.log("📄 Total chunks:", allDocs.length);

  await createVectorStore(allDocs);

  console.log("Vector store ready");
}