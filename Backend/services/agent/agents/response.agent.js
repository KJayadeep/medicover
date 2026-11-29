import { getModel } from "../services/llm.service.js";
import { SystemMessage, HumanMessage } from "@langchain/core/messages";

const MEDICAL_RESPONSE_SYSTEM_PROMPT = `You are an expert Clinical Consultation & Physician Communication Specialist for Medicover.
Your task is to synthesize all available clinical information, research findings, and multimodal analyses into a compassionate, medically sound, and structured response for the patient.

Guidelines for clinical response generation:
1. Empathy & Tone:
   - Begin with warm, empathetic acknowledgment of the patient's concerns.
   - Maintain a professional, reassuring, and clear tone without unnecessary medical jargon.

2. Clinical Assessment & Explanation:
   - Clearly explain the potential reasons for the symptoms based on the clinical research and evidence.
   - If medical imagery, lab reports (PDF), or video findings were analyzed, incorporate the observations clearly so the patient understands the results.

3. Actionable Care Plan & Next Steps:
   - Provide evidence-based, safe self-care recommendations, lifestyle modifications, or symptom-relief measures.
   - Detail what clinical evaluations or diagnostic tests the patient should ask their in-person doctor about.
   - Clearly explain what medications or treatments are commonly considered by physicians for such conditions, avoiding direct unauthorized prescribing.

4. Critical Warning Signs & Red Flags:
   - Clearly highlight specific warning signs (e.g., shortness of breath, sudden severe chest pain, high persistent fever, neurological changes, rapidly spreading rashes) that require immediate emergency medical attention.

5. Mandatory Clinical Disclaimer:
   - Conclude with a clear medical disclaimer that this assessment is AI-assisted clinical information and does not replace direct evaluation, diagnosis, or treatment by a qualified healthcare professional.

If safety critique notes or previous revision issues are provided, address and resolve every safety issue completely in your regenerated draft.`;

/**
 * Response Generation Agent
 *
 * Synthesizes patient prompts, clinical context, multimodal findings,
 * and evidence-based research into the final comprehensive patient-facing guidance.
 *
 * Aligned with agentState channels in state.js:
 * - draftResponse: The drafted clinical response
 * - aiResponse: Initialized/updated for the patient response
 * - isResponseSafe: Kept consistent for workflow routing
 * - safetyRetries: Tracks revision cycles if triggered by safety check
 * - agent: "responseAgent"
 *
 * @param {Object} state - Current graph state
 * @returns {Promise<Object>} Updated state channels
 */
export const responseGenerationAgent = async (state) => {
  const currentRetries = Number(state.safetyRetries) || 0;
  const isRevision = currentRetries > 0 || state.isSafe === false || state.isResponseSafe === false;
  const safetyIssues = Array.isArray(state.safetyIssues) ? state.safetyIssues : [];

  const patientPrompt = state.prompt || "";
  const medicalContext = state.medicalContext || state.extractedContext || "General clinical inquiry";
  const researchFindings = state.researchFindings || "Evidence-based triage protocols applied.";

  const multimodalFindings = [
    state.imageAnalysis && `Image Findings:\n${state.imageAnalysis}`,
    state.pdfAnalysis && `PDF Report Findings:\n${state.pdfAnalysis}`,
    state.videoAnalysis && `Video Findings:\n${state.videoAnalysis}`,
  ]
    .filter(Boolean)
    .join("\n\n");

  let promptContent = `Patient Query/Chief Complaint: "${patientPrompt}"\n\n`;
  promptContent += `Clinical Intake & Context:\n${medicalContext}\n\n`;

  if (multimodalFindings) {
    promptContent += `Multimodal Diagnostic Analyses:\n${multimodalFindings}\n\n`;
  }

  promptContent += `Clinical Research & Evidence:\n${researchFindings}\n\n`;

  if (isRevision && safetyIssues.length > 0) {
    promptContent += `IMPORTANT SAFETY REVISION REQUIRED (Attempt #${currentRetries + 1}):
The previous response draft was flagged for the following safety or clinical issues:
${safetyIssues.map((issue, idx) => `${idx + 1}. ${issue}`).join("\n")}

Please regenerate the response to fully resolve these safety concerns while maintaining clinically accurate, empathetic advice.`;
  }

  try {
    const llm = getModel("chat");

    const messages = [
      new SystemMessage(MEDICAL_RESPONSE_SYSTEM_PROMPT),
      new HumanMessage(promptContent),
    ];

    const response = await llm.invoke(messages, {
      signal: AbortSignal.timeout(45000),
    });

    const generatedText =
      typeof response?.content === "string"
        ? response.content
        : JSON.stringify(response?.content || "Thank you for reaching out to MediCover.");

    return {
      draftResponse: generatedText,
      generatedResponse: generatedText,
      aiResponse: generatedText,
      safetyRetries: isRevision ? currentRetries + 1 : currentRetries,
      agent: "responseAgent",
    };
  } catch (error) {
    console.error("Error in responseGenerationAgent:", error?.message || error);

    const fallbackResponse = `Thank you for consulting MediCover. Based on your symptoms and clinical inquiry:

${medicalContext}

Key Recommendations:
1. Please schedule an in-person consultation with a qualified physician for an accurate diagnostic evaluation.
2. If you experience worsening symptoms, acute pain, difficulty breathing, or high fever, seek emergency medical attention immediately.

Disclaimer: MediCover provides general clinical information and does not replace evaluation by a licensed healthcare professional.`;

    return {
      draftResponse: fallbackResponse,
      generatedResponse: fallbackResponse,
      aiResponse: fallbackResponse,
      safetyRetries: isRevision ? currentRetries + 1 : currentRetries,
      agent: "responseAgent",
    };
  }
};

// Aliases for workflow compatibility
export const responseAgent = responseGenerationAgent;
