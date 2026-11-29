import "dotenv/config";
import { ChatGroq } from "@langchain/groq";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

export const groqLLM = new ChatGroq({
  model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
  temperature: 0.2,
});

export const googleLLM = new ChatGoogleGenerativeAI({
  model: process.env.GOOGLE_MODEL || "gemini-2.5-flash",
  temperature: 0.2,
});

export const groqLLM2 = new ChatGroq({
  model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
  temperature: 0.2,
});

export const getModel = (agent) => {
  if (agent === "image") {
    return groqLLM2;
  }
  if (agent === "chat") {
    return groqLLM;
  }
  if (agent === "default") {
    return groqLLM;
  }
  return groqLLM;
};
