export const contextAggregationNode = async (state) => {
  const mediaFindings = [
    state.imageAnalysis && `Image Findings: ${state.imageAnalysis}`,
    state.videoAnalysis && `Video Findings: ${state.videoAnalysis}`,
    state.pdfAnalysis && `PDF Findings: ${state.pdfAnalysis}`,
  ]
    .filter(Boolean)
    .join("\n");

  return {
    aggregatedContext: mediaFindings || state.extractedContext || "No media context",
  };
};
