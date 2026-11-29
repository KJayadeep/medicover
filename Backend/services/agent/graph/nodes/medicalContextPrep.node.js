/**
 * Medical Context Preparation Node
 *
 * Combines clinical interview context (from medicalChatAgent) and
 * multimodal findings (from contextAggregationNode) into a unified medical context.
 *
 * @param {Object} state - Current graph state
 * @returns {Promise<Object>} Updated medicalContext channel
 */
export const medicalContextPreparationNode = async (state) => {
  const combinedContext = [
    state.extractedContext && `Patient Chat Context:\n${state.extractedContext}`,
    state.aggregatedContext && `Multimodal Findings:\n${state.aggregatedContext}`,
  ]
    .filter(Boolean)
    .join("\n\n");

  return {
    medicalContext: combinedContext || "Standard clinical query",
  };
};
