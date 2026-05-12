import { getAnswer } from "../services/ragService.js";

export async function chatController(req, res) {
  const { message } = req.body;

  const reply = await getAnswer(message);

  res.json({ reply });
}