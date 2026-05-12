import { processPDF } from "../services/pdfService.js";

export async function uploadController(req, res) {
  try {
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    console.log("File info:", file);

    //Check size
    if (file.size === 0) {
      return res.status(400).json({ error: "Empty file" });
    }

    //Check type
    if (file.mimetype !== "application/pdf") {
      return res.status(400).json({ error: "Only PDF allowed" });
    }

    await processPDF(file.path);

    res.json({ message: "PDF processed" });
  } catch (err) {
    console.log(err, "error");
  }
}
