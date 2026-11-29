import fs from "fs";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { getModel } from "../services/llm.service.js";

const MEDICAL_IMAGE_SYSTEM_PROMPT = `You are an expert Clinical Diagnostic & Medical Imaging Specialist for Medicover.
Your task is to analyze patient-submitted medical images (e.g., dermatological conditions, skin lesions/rashes, surgical wounds, burns, visible swelling or trauma, radiological scans like X-rays/MRIs/CTs, or diagnostic test cassettes).

Perform a structured, systematic clinical evaluation:
1. Image Modality & Anatomical Region:
   - Identify the type of image (clinical photograph, radiological X-ray/CT/MRI, endoscopy, gross pathology, or diagnostic test strip).
   - Identify the anatomical location or body part shown.
2. Visual Observations & Morphological Features:
   - Lesion / Abnormality Characteristics: describe location, distribution, color (erythema, pallor, hyperpigmentation), morphology (macule, papule, plaque, ulcer, nodule), borders, and elevation.
   - For radiological or skeletal images: describe bone continuity, joint spacing, soft tissue swelling, opacities, or noticeable structural asymmetries.
3. Clinical Differential Assessment:
   - Provide the most likely differential impressions based strictly on visible features.
   - Correlate with any symptoms or inquiries mentioned by the patient.
4. Urgent Indicators & Triage Level:
   - Explicitly highlight any visual red flags (e.g., signs of spreading infection, cellulitis, tissue necrosis, suspicious pigmented lesions with ABCDE melanoma signs, acute fracture, or deep structural trauma).
   - Advise on urgency: immediate emergency care, prompt clinical outpatient consultation, or routine monitoring.

Keep your evaluation clinically precise, empathetic, objective, and well-organized with clear headings.`;

/**
 * Image Analysis Node
 *
 * Analyzes clinical imagery using multimodal LLM capabilities and extracts
 * diagnostic visual findings.
 *
 * @param {Object} state - Current graph state
 * @returns {Promise<Object>} Updated state with imageAnalysis and extractedContext
 */
export const imageAnalysisNode = async (state) => {
  const file =
    state.file || (Array.isArray(state.files) && state.files[0]) || null;

  if (!file || !file.path) {
    return {
      imageAnalysis: "No image file provided for analysis.",
      extractedContext: "No medical image attached.",
    };
  }

  try {
    const llm = await getModel("image");
    const imageBuffer = await fs.promises.readFile(file.path);
    const base64Image = imageBuffer.toString("base64");
    const mimeType = file.mimetype || file.type || "image/jpeg";

    const patientPrompt = state.prompt || state.userInput || "";
    const userPromptText = patientPrompt.trim()
      ? `Patient inquiry/symptoms: "${patientPrompt}"\n\nPlease evaluate this medical image in detail, addressing the patient's concerns, describing visible clinical findings, possible differential diagnoses, and any red flags.`
      : "Please perform a structured clinical analysis of this medical image, identifying the anatomical region, visible abnormalities, possible differential impressions, and any clinical red flags.";

    const messages = [
      new SystemMessage(MEDICAL_IMAGE_SYSTEM_PROMPT),
      new HumanMessage({
        content: [
          {
            type: "text",
            text: userPromptText,
          },
          {
            type: "image_url",
            image_url: {
              url: `data:${mimeType};base64,${base64Image}`,
            },
          },
        ],
      }),
    ];

    const response = await llm.invoke(messages, {
      signal: AbortSignal.timeout(45000),
    });

    const analysisContent =
      typeof response?.content === "string"
        ? response.content
        : JSON.stringify(response?.content || "Visual findings extracted");

    return {
      imageAnalysis: analysisContent,
      extractedContext: `Image Clinical Findings:\n${analysisContent}`,
    };
  } catch (error) {
    console.error("Error in imageAnalysisNode:", error?.message || error);
    return {
      imageAnalysis: `Image received. Automated visual analysis encountered an error: ${error?.message || "Processing failed"}. Clinical review required.`,
      extractedContext: "Medical image submitted for clinical review.",
    };
  } finally {
    if (file?.path) {
      fs.unlink(file.path, (err) => {
        if (err && err.code !== "ENOENT") {
          console.error("Error deleting temp image file:", err.message);
        }
      });
    }
  }
};

export default imageAnalysisNode;
