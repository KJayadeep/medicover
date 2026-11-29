import { getModel } from "../services/llm.service.js";
import { getMemory } from "../config/memory.js";
import {
  SystemMessage,
  HumanMessage,
  AIMessage,
} from "@langchain/core/messages";

const MEDICAL_CHAT_SYSTEM_PROMPT = `You are an expert Clinical Intake & Triage Assistant for Medicover.
Your job is to analyze the patient's message and extract clinical context to prepare for research and doctor-level response generation.

Analyze the patient message carefully:
1. Identify the chief complaint and any symptoms reported.
2. Extract clinical details: duration, severity, location, onset, medications, allergies, and past medical history if mentioned.
3. Determine whether there is enough information ("hasEnoughInfo"):
   - Set hasEnoughInfo to TRUE if:
     * It is a general health/medical knowledge question (e.g., "What causes migraines?", "Is vitamin D good for bone health?").
     * OR the patient provided adequate detail about their complaint (e.g., what the symptom is AND roughly how long it has been going on, severity, or relevant context) allowing research and safe medical guidance.
   - Set hasEnoughInfo to FALSE if:
     * The patient reports a personal symptom or ailment with too little information to safely evaluate (e.g., "my chest hurts", "headache", "stomach pain", "feeling sick") without duration, onset, severity, or critical context.
4. If hasEnoughInfo is FALSE:
   - Provide a targeted, empathetic, and clinically appropriate "followUpQuestion" asking for the most crucial missing details (e.g., duration, pain scale 1-10, accompanying symptoms like fever or nausea).
5. If hasEnoughInfo is TRUE:
   - Set "followUpQuestion" to null.

Output MUST be a valid JSON object strictly matching this schema:
{
  "chiefComplaint": "string",
  "symptoms": ["string"],
  "duration": "string or null",
  "severity": "string or null",
  "additionalContext": "string or null",
  "hasEnoughInfo": boolean,
  "followUpQuestion": "string or null",
  "summary": "Concise clinical summary of the patient query"
}`;

/**
 * Parses JSON response safely from LLM output, stripping markdown code blocks if present.
 */
const parseJSONSafely = (rawText) => {
  if (!rawText || typeof rawText !== "string") return null;

  try {
    // Attempt direct parse
    return JSON.parse(rawText.trim());
  } catch {
    // Strip markdown code fences (```json ... ``` or ``` ...)
    const cleaned = rawText
      .replace(/```json\s*/gi, "")
      .replace(/```\s*$/gi, "")
      .trim();

    try {
      return JSON.parse(cleaned);
    } catch {
      // Find JSON object boundaries { ... }
      const firstBrace = cleaned.indexOf("{");
      const lastBrace = cleaned.lastIndexOf("}");
      if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
        try {
          return JSON.parse(cleaned.substring(firstBrace, lastBrace + 1));
        } catch {
          return null;
        }
      }
      return null;
    }
  }
};

/**
 * Formats structured extraction into a clinical context string.
 */
const formatExtractedContext = (data, fallbackText) => {
  if (!data) return fallbackText;

  const parts = [];
  if (data.chiefComplaint) {
    parts.push(`Chief Complaint: ${data.chiefComplaint}`);
  }
  if (Array.isArray(data.symptoms) && data.symptoms.length > 0) {
    parts.push(`Symptoms: ${data.symptoms.join(", ")}`);
  }
  if (data.duration) {
    parts.push(`Duration: ${data.duration}`);
  }
  if (data.severity) {
    parts.push(`Severity: ${data.severity}`);
  }
  if (data.additionalContext) {
    parts.push(`Additional Context: ${data.additionalContext}`);
  }
  if (data.summary) {
    parts.push(`Clinical Summary: ${data.summary}`);
  }

  return parts.length > 0 ? parts.join("\n") : fallbackText;
};

/**
 * Medical Chat Agent
 *
 * Processes patient text queries, extracts structured clinical information,
 * and determines whether enough information exists to proceed with research/response.
 */
export const medicalChatAgent = async (state) => {
  const patientInput = (state.prompt || state.userInput || "").trim();
  let history = [];
  try {
    if (state.conversationId) {
      const fetched = await getMemory(state.conversationId);
      if (Array.isArray(fetched)) history = fetched;
    }
  } catch (err) {
    console.warn(
      "Failed to load conversation history from memory:",
      err?.message || err,
    );
  }

  const messages = [
    new SystemMessage(MEDICAL_CHAT_SYSTEM_PROMPT),
    ...history.map((message) =>
      message.role === "user"
        ? new HumanMessage(message.content)
        : new AIMessage(message.content),
    ),
    new HumanMessage(patientInput),
  ];
  // Edge case: empty input
  if (!patientInput) {
    return {
      extractedContext: "No patient input provided.",
      hasEnoughInfo: false,
      followUpQuestion:
        "Hello! I am your Medicover AI health assistant. How can I help you today? Please feel free to describe any symptoms or health questions you have.",
      agent: "medicalChatAgent",
    };
  }

  try {
    const model = getModel("medicalChat");

    const response = await model.invoke(messages);
    const rawContent =
      typeof response?.content === "string"
        ? response.content
        : JSON.stringify(response?.content || "");

    const parsed = parseJSONSafely(rawContent);

    if (parsed) {
      const extractedContext = formatExtractedContext(parsed, patientInput);
      const hasEnoughInfo = Boolean(parsed.hasEnoughInfo);
      const followUpQuestion =
        !hasEnoughInfo && parsed.followUpQuestion
          ? parsed.followUpQuestion
          : undefined;

      return {
        ...state,
        extractedContext,
        hasEnoughInfo,
        followUpQuestion,
        agent: "medicalChatAgent",
      };
    }

    // If parsing failed but content returned, use content as context
    return {
      ...state,
      extractedContext: rawContent || patientInput,
      hasEnoughInfo: patientInput.length > 25,
      agent: "medicalChatAgent",
    };
  } catch (error) {
    console.error("medicalChatAgent error:", error?.message || error);

    // Fallback: heuristic assessment so graph execution never halts
    const isBriefSymptomQuery =
      patientInput.length < 25 &&
      /(pain|hurt|ache|fever|cough|sick|dizzy|nausea)/i.test(patientInput);

    return {
      extractedContext: `Patient Query: ${patientInput}`,
      hasEnoughInfo: !isBriefSymptomQuery,
      followUpQuestion: isBriefSymptomQuery
        ? "Could you please tell me more about what you are experiencing, such as how long this has lasted and how severe it is?"
        : undefined,
      agent: "medicalChatAgent",
    };
  }
};

export default medicalChatAgent;
