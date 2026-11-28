import "dotenv/config";
import { ChatGroq } from "@langchain/groq";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

export const groqLLM = new ChatGroq({
  model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
  temperature: 0.2,
});

export const googleLLM = new ChatGoogleGenerativeAI({
  model: process.env.GOOGLE_MODEL || "gemini-2.5-flash",
  temperature: 0.2,
});

export const getModel = (agent = "default") => {
  if (process.env.GROQ_API_KEY) {
    return groqLLM;
  }
  if (process.env.GOOGLE_API_KEY) {
    return googleLLM;
  }
  return groqLLM;
};
