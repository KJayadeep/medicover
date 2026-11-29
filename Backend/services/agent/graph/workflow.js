import { StateGraph, START, END } from "@langchain/langgraph";
import { agentState } from "./state.js";

// Agents
import { orchestratorAgent } from "../agents/orchestrator.agent.js";
import { medicalChatAgent } from "../agents/medicalChat.agent.js";
import { medicalResearchAgent } from "../agents/medicalResearch.agent.js";
import { responseGenerationAgent } from "../agents/response.agent.js";

// Processors
import { imageAnalysisNode } from "../processors/image.processor.js";
import { videoAnalysisNode } from "../processors/video.processor.js";
import { pdfAnalysisNode } from "../processors/pdf.processor.js";

// Workflow Nodes (from ./nodes)
import {
  inputProcessingNode,
  parallelProcessingNode,
  contextAggregationNode,
  medicalContextPreparationNode,
  followUpQuestionNode,
  medicalSafetyCheckNode,
  returnResponseToPatientNode,
} from "./nodes/index.js";

// --- Routing / Conditional Decision Functions ---

// Router 1: Determine Required Processing
const routeDetermineProcessing = (state) => {
  const type = (state.inputType || "text").toLowerCase();
  switch (type) {
    case "image":
      return "imageAnalysisNode";
    case "video":
      return "videoAnalysisNode";
    case "pdf":
      return "pdfAnalysisNode";
    case "multiple":
      return "parallelProcessingNode";
    case "text":
    default:
      return "medicalChatAgent";
  }
};

// Router 2: Enough Information?
const routeEnoughInformation = (state) => {
  return state.hasEnoughInfo ? "yes" : "no";
};

// Router 3: Response Safe?
const routeResponseSafe = (state) => {
  return state.isResponseSafe ? "yes" : "no";
};

// Router 4: Continue Conversation?
const routeContinueConversation = (state) => {
  return state.continueConversation ? "continue" : "end";
};

// --- StateGraph Assembly ---

const workflow = new StateGraph(agentState);

// Register All Nodes
workflow.addNode("inputProcessingNode", inputProcessingNode);
workflow.addNode("orchestratorAgent", orchestratorAgent);
workflow.addNode("medicalChatAgent", medicalChatAgent);
workflow.addNode("imageAnalysisNode", imageAnalysisNode);
workflow.addNode("videoAnalysisNode", videoAnalysisNode);
workflow.addNode("pdfAnalysisNode", pdfAnalysisNode);
workflow.addNode("parallelProcessingNode", parallelProcessingNode);
workflow.addNode("contextAggregationNode", contextAggregationNode);
workflow.addNode(
  "medicalContextPreparationNode",
  medicalContextPreparationNode,
);
workflow.addNode("followUpQuestionNode", followUpQuestionNode);
workflow.addNode("medicalResearchAgent", medicalResearchAgent);
workflow.addNode("responseGenerationAgent", responseGenerationAgent);
// workflow.addNode("medicalSafetyCheckNode", medicalSafetyCheckNode);
workflow.addNode("returnResponseToPatientNode", returnResponseToPatientNode);

// 1. Ingestion Phase
workflow.addEdge(START, "inputProcessingNode");
workflow.addEdge("inputProcessingNode", "orchestratorAgent");

// 2. Modality Branching (Determine Required Processing)
workflow.addConditionalEdges("orchestratorAgent", routeDetermineProcessing, {
  medicalChatAgent: "medicalChatAgent",
  imageAnalysisNode: "imageAnalysisNode",
  videoAnalysisNode: "videoAnalysisNode",
  pdfAnalysisNode: "pdfAnalysisNode",
  parallelProcessingNode: "parallelProcessingNode",
});

// 3. Media Aggregation Phase
workflow.addEdge("imageAnalysisNode", "contextAggregationNode");
workflow.addEdge("videoAnalysisNode", "contextAggregationNode");
workflow.addEdge("pdfAnalysisNode", "contextAggregationNode");
workflow.addEdge("parallelProcessingNode", "contextAggregationNode");

// 4. Convergence to Medical Context Preparation
workflow.addEdge("medicalChatAgent", "medicalContextPreparationNode");
workflow.addEdge("contextAggregationNode", "medicalContextPreparationNode");

// 5. Clinical Completeness Gate (Enough Information?)
workflow.addConditionalEdges(
  "medicalContextPreparationNode",
  routeEnoughInformation,
  {
    yes: "medicalResearchAgent",
    no: "followUpQuestionNode",
  },
);

// If missing information, route follow-up to patient
workflow.addEdge("followUpQuestionNode", "returnResponseToPatientNode");

// 6. Research & Generation
workflow.addEdge("medicalResearchAgent", "responseGenerationAgent");

// Temporarily bypassed medicalSafetyCheckNode: route responseGenerationAgent directly to returnResponseToPatientNode
workflow.addEdge("responseGenerationAgent", "returnResponseToPatientNode");

// 7. Safety Guardrail Gate (Temporarily disabled)
// workflow.addEdge("responseGenerationAgent", "medicalSafetyCheckNode");
// workflow.addConditionalEdges("medicalSafetyCheckNode", routeResponseSafe, {
//   yes: "returnResponseToPatientNode",
//   no: "responseGenerationAgent", // Regeneration loop if unsafe
// });

// 8. Conversation Lifecycle (Continue Conversation?)
workflow.addConditionalEdges(
  "returnResponseToPatientNode",
  routeContinueConversation,
  {
    continue: END,
    end: END,
  },
);

// Compile the workflow graph
export const graph = workflow.compile();
export default graph;
