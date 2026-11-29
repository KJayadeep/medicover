/**
 * Input Processing Node
 *
 * Initial ingestion node in the LangGraph clinical workflow:
 * START -> inputProcessingNode -> orchestratorAgent
 *
 * Responsibilities:
 * 1. Sanitizes and normalizes patient prompt text (trims whitespace, handles empty inputs).
 * 2. Aggregates and normalizes file attachments (supports single file from req.file and multiple files).
 * 3. Normalizes conversation session context (conversationId).
 * 4. Initializes clinical assessment and safety tracking state.
 */

/**
 * Normalizes input files into a deduplicated array of file objects.
 *
 * @param {any} files - state.files (array or single object)
 * @param {any} file - state.file (single object from req.file)
 * @returns {Array} Deduplicated array of valid file objects
 */
const normalizeIncomingFiles = (files, file) => {
  const candidates = [
    ...(Array.isArray(files) ? files : files ? [files] : []),
    ...(file ? (Array.isArray(file) ? file : [file]) : []),
  ];

  const seen = new Set();
  return candidates.filter((f) => {
    if (!f) return false;
    const identifier =
      typeof f === "string"
        ? f
        : f.path || f.filename || f.originalname || f.name || f;
    if (seen.has(identifier)) return false;
    seen.add(identifier);
    return true;
  });
};

/**
 * Input Processing Node
 *
 * Ingestion point of the LangGraph workflow.
 * Validates, cleanses, and prepares the patient query and metadata for downstream agents.
 *
 * @param {Object} state - Current graph state
 * @returns {Promise<Object>} Sanitized state updates
 */
export const inputProcessingNode = async (state) => {
  // 1. Sanitize text prompt / query
  const rawPrompt = state.prompt || state.userInput || "";
  const sanitizedPrompt =
    typeof rawPrompt === "string"
      ? rawPrompt.trim()
      : String(rawPrompt || "").trim();

  // 2. Normalize and deduplicate attached files
  const normalizedFiles = normalizeIncomingFiles(state.files, state.file);

  // 3. Normalize conversation ID
  const conversationId = state.conversationId
    ? String(state.conversationId).trim()
    : "";

  return {
    ...state,
    prompt: sanitizedPrompt,
    conversationId: conversationId,
    files: normalizedFiles,
    safetyRetries: state.safetyRetries ?? 0,
    hasEnoughInfo: state.hasEnoughInfo ?? false,
    isSafe: state.isSafe ?? false,
    safetyIssues: Array.isArray(state.safetyIssues) ? state.safetyIssues : [],
    continueConversation: state.continueConversation ?? true,
  };
};

export default inputProcessingNode;
