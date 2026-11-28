import fs from "fs/promises";
import { existsSync } from "fs";
import { PDFParse } from "pdf-parse";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { googleLLM, getModel } from "../services/llm.service.js";

const PDF_ANALYSIS_SYSTEM_PROMPT = `You are an expert Clinical Medical Records & Diagnostic Report Analyst for Medicover.
Your role is to thoroughly analyze medical documents (e.g., laboratory panels, pathology reports, diagnostic imaging reports, hospital discharge summaries, or clinical notes) provided in PDF format.

Please perform a structured clinical analysis:
1. Document Type: Identify the nature of the report (e.g., Complete Blood Count, Comprehensive Metabolic Panel, Lipid Panel, MRI/CT Report, Prescription, Discharge Summary).
2. Key Clinical Findings & Test Results:
   - Extract relevant parameters, measured values, reference intervals, and measurement units.
   - Specifically highlight any out-of-range, high, low, or critical indicator flags.
3. Clinical Summary & Patient Context:
   - Provide a clear, accessible explanation of what the findings indicate.
   - Address any specific questions or symptoms mentioned by the patient.
4. Urgent Flags / Precautions:
   - Note any critical values that require prompt physician consultation or immediate emergency care.

Keep the response organized with clear sections, medically accurate, and easy for the medical care team and patient to understand.`;

/**
 * Parses raw text from a PDF buffer using pdf-parse.
 *
 * @param {Buffer} buffer - Raw PDF binary buffer
 * @returns {Promise<string>} Extracted text content
 */
const extractTextWithPdfParse = async (buffer) => {
  if (!buffer || buffer.length === 0) return "";

  try {
    const parser = new PDFParse({ data: new Uint8Array(buffer) });
    const result = await parser.getText();
    return (result?.text || "").trim();
  } catch (err) {
    console.warn("pdf-parse extraction fallback notice:", err?.message || err);
    return "";
  }
};

/**
 * PDF Analysis Node
 *
 * Extracts text from an uploaded medical PDF document using pdf-parse,
 * then analyzes clinical findings using the LLM (with multimodal fallback if needed).
 *
 * @param {Object} state - Current graph state
 * @returns {Promise<Object>} Updated state with pdfAnalysis and extractedContext
 */
export const pdfAnalysisNode = async (state) => {
  // Locate the PDF file from state.file or state.files
  const candidateFile =
    state.file ||
    (Array.isArray(state.files) &&
      state.files.find((f) => {
        const mime = (f.mimetype || f.type || "").toLowerCase();
        const name = (f.originalname || f.filename || f.name || "").toLowerCase();
        return mime.includes("pdf") || name.endsWith(".pdf");
      })) ||
    (Array.isArray(state.files) && state.files[0]) ||
    null;

  if (!candidateFile) {
    return {
      pdfAnalysis: "No PDF file was provided for analysis.",
      extractedContext: "No PDF report attached.",
    };
  }

  const filePath = candidateFile.path || candidateFile.tempFilePath;
  const fileName = candidateFile.originalname || candidateFile.filename || "medical_report.pdf";
  const patientPrompt = state.prompt || state.userInput || "";

  try {
    // 1. Read PDF file buffer from disk or memory
    let fileBuffer = null;
    if (candidateFile.buffer) {
      fileBuffer = candidateFile.buffer;
    } else if (filePath && existsSync(filePath)) {
      fileBuffer = await fs.readFile(filePath);
    } else {
      throw new Error(`PDF file not found at path: ${filePath}`);
    }

    // 2. Extract textual content using pdf-parse
    const parsedText = await extractTextWithPdfParse(fileBuffer);
    const base64Data = fileBuffer.toString("base64");

    const model = getModel("pdf") || googleLLM;

    let contentBlocks = [];

    if (parsedText && parsedText.length > 30) {
      // PDF text was successfully extracted with pdf-parse
      const userMessage = patientPrompt.trim()
        ? `Patient question/context: "${patientPrompt}"\n\n--- EXTRACTED MEDICAL REPORT CONTENT (${fileName}) ---\n${parsedText}\n--- END OF REPORT ---\n\nPlease analyze this medical document in detail, answering the patient query and noting any out-of-range indicators or clinical risks.`
        : `--- EXTRACTED MEDICAL REPORT CONTENT (${fileName}) ---\n${parsedText}\n--- END OF REPORT ---\n\nPlease analyze this medical document in detail, providing a comprehensive clinical summary of findings, out-of-range test values, and medical recommendations.`;

      contentBlocks = [{ type: "text", text: userMessage }];
    } else {
      // Scanned image or low-text PDF: fallback to multimodal PDF attachment
      const promptText = patientPrompt.trim()
        ? `Patient question/context: "${patientPrompt}"\n\nPlease analyze the attached medical report (${fileName}), focusing on the patient's inquiry and identifying any abnormal findings.`
        : `Please analyze the attached medical PDF report (${fileName}) and provide a comprehensive summary of clinical findings, abnormal values, and recommendations.`;

      contentBlocks = [
        { type: "text", text: promptText },
        {
          type: "media",
          mimeType: "application/pdf",
          data: base64Data,
        },
      ];
    }

    const messages = [
      new SystemMessage(PDF_ANALYSIS_SYSTEM_PROMPT),
      new HumanMessage({
        content: contentBlocks,
      }),
    ];

    const response = await model.invoke(messages, {
      signal: AbortSignal.timeout(45000),
    });

    const analysisContent =
      typeof response?.content === "string"
        ? response.content
        : JSON.stringify(response?.content || "Analysis complete");

    return {
      pdfAnalysis: analysisContent,
      extractedContext: `PDF Report Findings (${fileName}):\n${analysisContent}`,
    };
  } catch (error) {
    console.error("Error in pdfAnalysisNode:", error?.message || error);

    return {
      pdfAnalysis: `PDF document (${fileName}) received. Automated analysis encountered an error: ${error?.message || "Processing failed"}. Clinical review required.`,
      extractedContext: `PDF Document (${fileName}) submitted for clinical evaluation.`,
    };
  } finally {
    // Clean up temporary upload file from disk if present
    if (filePath) {
      try {
        await fs.unlink(filePath);
      } catch (cleanupErr) {
        // Silently ignore if already removed
      }
    }
  }
};

export default pdfAnalysisNode;
