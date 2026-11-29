/**
 * Orchestrator Agent
 *
 * Aligned with agentState channels in state.js:
 * - Reads: state.prompt, state.files (or state.file), state.inputType
 * - Updates: state.inputType, state.agent, state.files
 *
 * Evaluates incoming patient input, determines the required modality,
 * and assigns the appropriate downstream processing node.
 */

/**
 * Determines file modality based on MIME type or filename extension.
 *
 * @param {Object|string} file - File object (from Multer) or file path
 * @returns {"image" | "pdf" | "video" | null}
 */
const getFileModality = (file) => {
  if (!file) return null;

  // 1. Check MIME type
  const mime = (
    file.mimetype ||
    file.type ||
    file.mimeType ||
    ""
  ).toLowerCase();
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
 * Normalizes input files from state into an array of file objects.
 *
 * @param {any} rawFiles - state.files or state.file
 * @returns {Array} Normalized array of file objects
 */
const normalizeFiles = (rawFiles) => {
  if (!rawFiles) return [];
  if (Array.isArray(rawFiles)) return rawFiles.filter(Boolean);
  return [rawFiles];
};

/**
 * Orchestrator Agent
 *
 * Determines the input modality and routes to the appropriate downstream agent.
 *
 * @param {Object} state - State matching agentState in state.js
 * @returns {Promise<Object>} State updates: { inputType, agent, files }
 */
export const orchestratorAgent = async (state) => {
  // Extract and normalize files from state.files (with fallback to state.file)
  const files = normalizeFiles(state.files || state.file);

  let detectedType = state.inputType || "text";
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
  } else if (state.inputType && state.inputType !== "text") {
    // If inputType was explicitly preset by caller
    detectedType = state.inputType.toLowerCase();
    switch (detectedType) {
      case "image":
        targetAgent = "imageAnalysisNode";
        break;
      case "pdf":
        targetAgent = "pdfAnalysisNode";
        break;
      case "video":
        targetAgent = "videoAnalysisNode";
        break;
      case "multiple":
        targetAgent = "parallelProcessingNode";
        break;
      case "text":
      default:
        targetAgent = "medicalChatAgent";
        break;
    }
  } else {
    // Pure text query, but inspect prompt for media URL references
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
    ...state,
    inputType: detectedType,
    agent: targetAgent,
    files: files,
  };
};

export const orchestrator = orchestratorAgent;
export default orchestratorAgent;
