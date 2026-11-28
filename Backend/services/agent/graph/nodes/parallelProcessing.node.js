import { imageAnalysisNode } from "../../processors/image.processor.js";
import { videoAnalysisNode } from "../../processors/video.processor.js";
import { pdfAnalysisNode } from "../../processors/pdf.processor.js";

export const parallelProcessingNode = async (state) => {
  const [imgResult, vidResult, pdfResult] = await Promise.all([
    imageAnalysisNode(state),
    videoAnalysisNode(state),
    pdfAnalysisNode(state),
  ]);

  return {
    imageAnalysis: imgResult.imageAnalysis,
    videoAnalysis: vidResult.videoAnalysis,
    pdfAnalysis: pdfResult.pdfAnalysis,
    extractedContext: `Multiple Inputs: ${[
      imgResult.imageAnalysis,
      vidResult.videoAnalysis,
      pdfResult.pdfAnalysis,
    ]
      .filter(Boolean)
      .join("; ")}`,
  };
};
