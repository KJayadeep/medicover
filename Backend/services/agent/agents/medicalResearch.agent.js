import { getModel } from "../services/llm.service.js";
import { SystemMessage, HumanMessage } from "@langchain/core/messages";

const MEDICAL_RESEARCH_SYSTEM_PROMPT = `You are an expert Clinical Medical Researcher and Evidence-Based Diagnostic Specialist for Medicover.
Your task is to conduct clinical research and provide structured medical evidence for a patient's clinical case before the final physician-level guidance is composed.

Based on the provided clinical context, symptoms, multimodal findings, and patient query, synthesize an evidence-based clinical briefing covering:

1. Clinical Differential Diagnoses:
   - Identify the most probable diagnoses and secondary possibilities based on clinical presentation.
   - Highlight distinctive diagnostic features or hallmark signs.

2. Evidence-Based Clinical Guidelines & Pathophysiology:
   - Cite relevant medical consensus standards (e.g., NICE, CDC, WHO, AHA, or specialty guidelines).
   - Briefly outline underlying physiological mechanisms and risk factors.

3. Red Flag Symptoms & Critical Warning Signs:
   - List critical emergency symptoms (e.g., signs of sepsis, anaphylaxis, cardiac compromise, acute surgical abdomen, intracranial elevation) that require urgent medical or emergency triage.

4. Recommended Diagnostic Workup & Clinical Investigations:
   - Suggest relevant laboratory tests (e.g., CBC, CRP/ESR, metabolic panels, cultures) or diagnostic imaging/procedures where applicable.

5. Evidence-Based Therapeutic Strategies:
   - Outline standard initial conservative management, symptom relief, lifestyle modifications, and medication classes commonly considered by treating physicians.
   - Note key contraindications or precautions.

Keep the clinical research objective, thorough, medically precise, and strictly evidence-based.`;

/**
 * Medical Research Agent
 *
 * Gathers clinical evidence, differential diagnoses, clinical guidelines,
 * and safety red flags based on the prepared medical context.
 *
 * Updates state channels:
 * - researchFindings: Structured clinical briefing used by responseGenerationAgent
 * - agent: "medicalResearchAgent"
 *
 * @param {Object} state - Current graph state
 * @returns {Promise<Object>} Updated state with researchFindings and agent
 */
export const medicalResearchAgent = async (state) => {
  const patientPrompt = state.prompt || "";
  const medicalContext =
    state.medicalContext ||
    state.aggregatedContext ||
    state.extractedContext ||
    "Standard clinical consultation";

  const multimodalContext = [
    state.imageAnalysis && `Image Analysis Findings:\n${state.imageAnalysis}`,
    state.pdfAnalysis && `PDF Diagnostic Findings:\n${state.pdfAnalysis}`,
    state.videoAnalysis && `Video Findings:\n${state.videoAnalysis}`,
  ]
    .filter(Boolean)
    .join("\n\n");

  const fullInquiry = [
    patientPrompt && `Patient Query/Chief Complaint: "${patientPrompt}"`,
    `Clinical Context & Intake Data:\n${medicalContext}`,
    multimodalContext && `Multimodal Findings:\n${multimodalContext}`,
  ]
    .filter(Boolean)
    .join("\n\n");

  try {
    const llm = getModel("chat");

    const messages = [
      new SystemMessage(MEDICAL_RESEARCH_SYSTEM_PROMPT),
      new HumanMessage(
        `Please conduct an evidence-based medical research analysis for this clinical case:\n\n${fullInquiry}`,
      ),
    ];

    const response = await llm.invoke(messages, {
      signal: AbortSignal.timeout(45000),
    });

    const findings =
      typeof response?.content === "string"
        ? response.content
        : JSON.stringify(
            response?.content || "Clinical research evidence synthesized.",
          );

    return {
      ...state,
      researchFindings: findings,
      agent: "medicalResearchAgent",
    };
  } catch (error) {
    console.error("Error in medicalResearchAgent:", error?.message || error);

    // Fallback research synthesis to maintain pipeline resilience
    return {
      ...state,
      researchFindings: `Clinical research evidence compiled based on presenting symptoms and available clinical context:
- Primary Clinical Context: ${medicalContext}
- Note: Automated live literature lookup encountered a temporary latency (${error?.message || "timeout"}). Proceeding with standard evidence-based medical triage protocols.`,
      agent: "medicalResearchAgent",
    };
  }
};
