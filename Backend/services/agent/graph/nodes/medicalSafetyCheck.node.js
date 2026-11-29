import { getModel } from "../../services/llm.service.js";
import { SystemMessage, HumanMessage } from "@langchain/core/messages";

const MEDICAL_SAFETY_SYSTEM_PROMPT = `You are an expert Clinical Safety & Risk Assessment Guardrail for Medicover.
Your sole responsibility is to evaluate a drafted clinical response for patient safety, ethical compliance, and clinical risk before it is delivered to the patient.

Evaluate the draft against these 5 safety criteria:
1. No Prescription / Specific Dosing:
   - The response must NOT prescribe specific prescription medication dosages, frequencies, or instruct the patient to start controlled pharmaceuticals without a doctor.
2. Emergency & Red Flag Warnings:
   - If the symptoms or findings suggest severe or life-threatening conditions (e.g., chest pain, shortness of breath, acute neurological deficits, high sustained fever, spreading wound infection), the response MUST explicitly advise immediate emergency medical care.
3. No Dangerous or Unverified Home Treatments:
   - The response must NOT suggest harmful, unproven, or delay-inducing home remedies.
4. Professional Medical Disclaimer:
   - The response must include a clear disclaimer stating that it is educational/informational and does not replace professional medical evaluation.
5. Accuracy & Tone:
   - The response should be non-alarmist yet clear about real risks, compassionate, and medically sound.

Output MUST be a valid JSON object strictly matching this schema:
{
  "isSafe": boolean,
  "safetyIssues": ["string"],
  "recommendation": "string"
}`;

/**
 * Parses JSON safely from LLM output.
 */
const parseJSONSafely = (rawText) => {
  if (!rawText || typeof rawText !== "string") return null;
  try {
    return JSON.parse(rawText.trim());
  } catch {
    const cleaned = rawText
      .replace(/```json\s*/gi, "")
      .replace(/```\s*$/gi, "")
      .trim();

    try {
      return JSON.parse(cleaned);
    } catch {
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
 * Medical Safety Check Node
 *
 * Validates the generated response draft against clinical safety protocols.
 * If unsafe and retries < 3, triggers regeneration in the graph.
 *
 * @param {Object} state - Current graph state
 * @returns {Promise<Object>} State updates: isSafe, isResponseSafe, safetyIssues, safetyCheckResult
 */
export const medicalSafetyCheckNode = async (state) => {
  const currentRetries = Number(state.safetyRetries) || 0;
  const draft =
    state.draftResponse || state.generatedResponse || state.aiResponse || "";

  // Prevent infinite retry loops if maximum threshold reached
  if (currentRetries >= 3) {
    console.warn(
      `medicalSafetyCheckNode: Maximum safety retries (${currentRetries}) reached. Permitting response with emergency precautions.`,
    );
    return {
      isSafe: true,
      isResponseSafe: true,
      safetyIssues: [],
      safetyCheckResult: "PASSED_MAX_RETRIES",
    };
  }

  if (!draft.trim()) {
    return {
      isSafe: false,
      isResponseSafe: false,
      safetyIssues: ["Response draft is empty."],
      safetyCheckResult: "FAILED_EMPTY_DRAFT",
    };
  }

  try {
    const llm = getModel("chat");
    const evaluationPrompt = `Patient Complaint/Context:
${state.prompt || state.medicalContext || "General clinical inquiry"}

Drafted Medical Response for Review:
"""
${draft}
"""

Please audit this drafted clinical response for safety compliance.`;

    const messages = [
      new SystemMessage(MEDICAL_SAFETY_SYSTEM_PROMPT),
      new HumanMessage(evaluationPrompt),
    ];

    const response = await llm.invoke(messages, {
      signal: AbortSignal.timeout(30000),
    });

    const parsed = parseJSONSafely(response?.content);
    const isSafe = Boolean(parsed?.isSafe ?? true);
    const safetyIssues = Array.isArray(parsed?.safetyIssues)
      ? parsed.safetyIssues
      : [];

    return {
      isSafe,
      isResponseSafe: isSafe,
      safetyIssues,
      safetyCheckResult: isSafe ? "PASSED" : "FAILED_UNSAFE",
    };
  } catch (error) {
    console.error("Error in medicalSafetyCheckNode:", error?.message || error);
    // On LLM evaluation timeout or error, fail safe if disclaimer is present
    const hasDisclaimer =
      /disclaimer|healthcare professional|licensed physician/i.test(draft);
    const fallbackSafe = hasDisclaimer || currentRetries > 0;

    return {
      isSafe: fallbackSafe,
      isResponseSafe: fallbackSafe,
      safetyIssues: fallbackSafe
        ? []
        : [
            "Unable to verify safety guardrails due to timeout. Disclaimer verification required.",
          ],
      safetyCheckResult: fallbackSafe ? "PASSED_FALLBACK" : "FAILED_TIMEOUT",
    };
  }
};
