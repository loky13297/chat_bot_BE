import fs from "fs";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";



export async function loadPDFText(filePath) {
  try {
    const data = new Uint8Array(fs.readFileSync(filePath));

    const pdf = await pdfjsLib.getDocument({ data }).promise;

    let text = "";

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      text += content.items.map(item => item.str).join(" ") + "\n";
    }

    return text;

  } catch (err) {
    console.error("❌ PDF parse error:", err.message);
    throw new Error("Invalid or corrupted PDF");
  }
}

export async function loadPDFPages(filePath) {
  try {
    const data = new Uint8Array(fs.readFileSync(filePath));

    const pdf = await pdfjsLib.getDocument({ data }).promise;

    const pages = [];

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();

      const text = content.items.map(item => item.str).join(" ");

      pages.push({
        text,
        pageNumber: i, // 🔥 KEY PART
      });
    }

    return pages;

  } catch (err) {
    console.error("❌ PDF parse error:", err.message);
    throw new Error("Invalid or corrupted PDF");
  }
}