/**
 * Orchestrator Agent
 *
 * Based on agentState (state.js):
 * - state.prompt: Patient message/query
 * - state.files: Incoming file(s) uploaded by the user
 * - state.agent: Assigned agent for downstream processing
 * - state.conversationId: Conversation ID
 * - state.aiResponse: Generated response
 */

/**
 * Determines file modality based on MIME type or filename extension.
 *
 * @param {Object|string} file - File object (e.g. from Multer) or file path
 * @returns {"image" | "pdf" | "video" | null}
 */
const getFileModality = (file) => {
  if (!file) return null;

  // 1. Check MIME type
  const mime = (file.mimetype || file.type || file.mimeType || "").toLowerCase();
  if (mime) {
    if (mime.includes("image")) return "image";
    if (mime.includes("pdf")) return "pdf";
    if (mime.includes("video")) return "video";
  }

  // 2. Check filename / extension
  const filename = (
    typeof file === "string"
      ? file
      : file.originalname || file.filename || file.name || file.path || ""
  ).toLowerCase();

  if (filename) {
    if (/\.(jpg|jpeg|png|webp|gif|bmp|tiff|heic|svg)$/i.test(filename)) {
      return "image";
    }
    if (/\.(pdf)$/i.test(filename)) {
      return "pdf";
    }
    if (/\.(mp4|mov|avi|mkv|webm|m4v|3gp|wmv)$/i.test(filename)) {
      return "video";
    }
  }

  return null;
};

/**
 * Normalizes state.files into an array of file objects.
 *
 * @param {any} rawFiles - state.files (array, single object, or undefined)
 * @returns {Array} Array of file objects
 */
const normalizeFiles = (rawFiles) => {
  if (!rawFiles) return [];
  if (Array.isArray(rawFiles)) return rawFiles.filter(Boolean);
  return [rawFiles];
};

/**
 * Orchestrator Agent
 *
 * Inspects state.files and state.prompt to determine required processing
 * and assign the target agent.
 *
 * @param {Object} state - Current agentState from state.js
 * @returns {Promise<Object>} State updates with assigned agent, inputType, and normalized files
 */
export const orchestratorAgent = async (state) => {
  // Normalize files from state.files (also check state.file if passed from controller)
  const files = normalizeFiles(state.files || state.file);

  let detectedType = "text";
  let targetAgent = "medicalChatAgent";

  if (files.length > 1) {
    detectedType = "multiple";
    targetAgent = "parallelProcessingNode";
  } else if (files.length === 1) {
    const modality = getFileModality(files[0]);
    if (modality === "image") {
      detectedType = "image";
      targetAgent = "imageAnalysisNode";
    } else if (modality === "pdf") {
      detectedType = "pdf";
      targetAgent = "pdfAnalysisNode";
    } else if (modality === "video") {
      detectedType = "video";
      targetAgent = "videoAnalysisNode";
    } else {
      detectedType = "text";
      targetAgent = "medicalChatAgent";
    }
  } else {
    // No files attached: check if prompt contains media URL references
    const promptText = (state.prompt || "").toLowerCase();
    if (/\.(jpg|jpeg|png|webp|heic)(\?|$)/i.test(promptText)) {
      detectedType = "image";
      targetAgent = "imageAnalysisNode";
    } else if (/\.(pdf)(\?|$)/i.test(promptText)) {
      detectedType = "pdf";
      targetAgent = "pdfAnalysisNode";
    } else if (/\.(mp4|mov|webm)(\?|$)/i.test(promptText)) {
      detectedType = "video";
      targetAgent = "videoAnalysisNode";
    } else {
      detectedType = "text";
      targetAgent = "medicalChatAgent";
    }
  }

  return {
    agent: targetAgent,
    inputType: detectedType,
    files: files,
  };
};

export const orchestrator = orchestratorAgent;
export default orchestratorAgent;
