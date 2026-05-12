import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config();
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

export async function askLLM(prompt, options = {}) {
  const systemPrompt = options.systemPrompt || "You are a helpful assistant.";

  const res = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    temperature: 0,
    messages: [
      {
        role: "system",   
        content: systemPrompt
      },
      {
        role: "user",
        content: prompt
      }
    ]
  });

  return res.choices[0].message.content;
}
