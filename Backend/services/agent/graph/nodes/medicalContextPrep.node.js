export const medicalContextPreparationNode = async (state) => {
  const combinedContext = [
    state.extractedContext && `Patient Chat Context: ${state.extractedContext}`,
    state.aggregatedContext && `Aggregated Multimodal Context: ${state.aggregatedContext}`,
  ]
    .filter(Boolean)
    .join("\n\n");

  return {
    medicalContext: combinedContext || "Standard clinical query",
  };
};
