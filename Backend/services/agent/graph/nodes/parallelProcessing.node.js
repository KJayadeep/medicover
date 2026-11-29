import { imageAnalysisNode } from "../../processors/image.processor.js";
import { videoAnalysisNode } from "../../processors/video.processor.js";
import { pdfAnalysisNode } from "../../processors/pdf.processor.js";

/**
 * Determines file modality based on MIME type or filename extension.
 *
 * @param {Object|string} file
 * @returns {"image" | "pdf" | "video" | null}
 */
const getModality = (file) => {
  if (!file) return null;
  const mime = (file.mimetype || file.type || file.mimeType || "").toLowerCase();
  const name = (file.originalname || file.filename || file.name || file.path || "").toLowerCase();

  if (mime.includes("image") || /\.(jpg|jpeg|png|webp|gif|bmp|tiff|heic|svg)$/i.test(name)) {
    return "image";
  }
  if (mime.includes("pdf") || /\.pdf$/i.test(name)) {
    return "pdf";
  }
  if (mime.includes("video") || /\.(mp4|mov|avi|mkv|webm|m4v|3gp|wmv)$/i.test(name)) {
    return "video";
  }
  return null;
};

/**
 * Parallel Processing Node
 *
 * Dynamically runs multimodal analysis in parallel for attached files,
 * supporting multiple files per modality (e.g. multiple images or multiple PDFs)
 * and avoiding unnecessary execution of absent modalities.
 *
 * @param {Object} state - Current graph state
 * @returns {Promise<Object>} Aggregated multimodal analyses matching state channels
 */
export const parallelProcessingNode = async (state) => {
  const files = Array.isArray(state.files)
    ? state.files
    : state.file
      ? [state.file]
      : [];

  const imageFiles = files.filter((f) => getModality(f) === "image");
  const pdfFiles = files.filter((f) => getModality(f) === "pdf");
  const videoFiles = files.filter((f) => getModality(f) === "video");

  const tasks = [];

  // 1. Process all Images
  if (imageFiles.length > 0) {
    tasks.push(
      (async () => {
        const results = await Promise.allSettled(
          imageFiles.map((file) =>
            imageAnalysisNode({ ...state, file, files: [file] })
          )
        );
        const successfulAnalyses = results
          .filter((r) => r.status === "fulfilled" && r.value?.imageAnalysis)
          .map((r) => r.value.imageAnalysis);

        return {
          type: "image",
          data: successfulAnalyses.join("\n\n---\n\n"),
        };
      })()
    );
  }

  // 2. Process all PDFs
  if (pdfFiles.length > 0) {
    tasks.push(
      (async () => {
        const results = await Promise.allSettled(
          pdfFiles.map((file) =>
            pdfAnalysisNode({ ...state, file, files: [file] })
          )
        );
        const successfulAnalyses = results
          .filter((r) => r.status === "fulfilled" && r.value?.pdfAnalysis)
          .map((r) => r.value.pdfAnalysis);

        return {
          type: "pdf",
          data: successfulAnalyses.join("\n\n---\n\n"),
        };
      })()
    );
  }

  // 3. Process all Videos
  if (videoFiles.length > 0) {
    tasks.push(
      (async () => {
        const results = await Promise.allSettled(
          videoFiles.map((file) =>
            videoAnalysisNode({ ...state, file, files: [file] })
          )
        );
        const successfulAnalyses = results
          .filter((r) => r.status === "fulfilled" && r.value?.videoAnalysis)
          .map((r) => r.value.videoAnalysis);

        return {
          type: "video",
          data: successfulAnalyses.join("\n\n---\n\n"),
        };
      })()
    );
  }

  const settledTasks = await Promise.all(tasks);

  let imageAnalysis = "";
  let pdfAnalysis = "";
  let videoAnalysis = "";

  for (const item of settledTasks) {
    if (item.type === "image") imageAnalysis = item.data;
    if (item.type === "pdf") pdfAnalysis = item.data;
    if (item.type === "video") videoAnalysis = item.data;
  }

  const aggregatedParts = [
    imageAnalysis && `Image Findings:\n${imageAnalysis}`,
    pdfAnalysis && `PDF Findings:\n${pdfAnalysis}`,
    videoAnalysis && `Video Findings:\n${videoAnalysis}`,
  ].filter(Boolean);

  return {
    imageAnalysis: imageAnalysis || undefined,
    pdfAnalysis: pdfAnalysis || undefined,
    videoAnalysis: videoAnalysis || undefined,
    aggregatedContext:
      aggregatedParts.join("\n\n") || "No multimodal findings extracted.",
  };
};
