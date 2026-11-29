/**
 * Return Response to Patient Node
 *
 * Final node before workflow completion.
 * Coalesces the clinical response from either the normal generation path
 * (draftResponse / aiResponse) or the clarifying path (followUpQuestion)
 * and guarantees that `aiResponse` is populated for the controller and frontend.
 *
 * State channel updated:
 * - aiResponse: The message returned to the patient and saved in conversation history
 *
 * @param {Object} state - Current graph state
 * @returns {Promise<Object>} Updated state with aiResponse
 */
export const returnResponseToPatientNode = async (state) => {
  // If follow-up was asked (not enough info) -> followUpQuestion takes precedence
  // Otherwise -> generated response draft (draftResponse / aiResponse)
  const final =
    (!state.hasEnoughInfo && state.followUpQuestion) ||
    state.draftResponse ||
    state.aiResponse ||
    state.followUpQuestion ||
    state.generatedResponse ||
    "Thank you for consulting MediCover. Please consult a licensed medical professional for formal clinical evaluation.";

  return {
    aiResponse: final,
  };
};

export default returnResponseToPatientNode;
