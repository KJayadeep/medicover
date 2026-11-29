import { Annotation } from "@langchain/langgraph";

const replace = (curr, update) => (update !== undefined ? update : curr);

export const agentState = Annotation.Root({
  prompt: Annotation(),
  agent: Annotation(),
  conversationId: Annotation(),
  inputType: Annotation(),
  files: Annotation(),
  imageAnalysis: Annotation(),
  pdfAnalysis: Annotation(),
  videoAnalysis: Annotation(),
  aggregatedContext: Annotation(),
  medicalContext: Annotation(),
  hasEnoughInfo: Annotation({ reducer: replace, default: () => false }),
  followUpQuestion: Annotation(),
  researchFindings: Annotation(),
  draftResponse: Annotation(),
  isSafe: Annotation({ reducer: replace, default: () => false }),
  safetyIssues: Annotation({ reducer: replace, default: () => [] }),
  safetyRetries: Annotation({ reducer: replace, default: () => 0 }),
  aiResponse: Annotation(),
  continueConversation: Annotation({ reducer: replace, default: () => true }),
});
