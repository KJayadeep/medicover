/**
 * Follow-Up Question Node
 *
 * Formats and sets a targeted clinical follow-up question when the patient's
 * inquiry lacks sufficient clinical detail (hasEnoughInfo = false).
 *
 * State channels updated:
 * - followUpQuestion: The clarifying question
 * - aiResponse: Initialized so returnResponse node and controller receive it cleanly
 *
 * @param {Object} state - Current graph state
 * @returns {Promise<Object>} Updated state with followUpQuestion and aiResponse
 */
export const followUpQuestionNode = async (state) => {
  const question =
    state.followUpQuestion ||
    "To help me provide an accurate and safe medical assessment, could you share more details regarding the duration, severity, and any other symptoms or medications you are taking?";

  return {
    followUpQuestion: question,
    aiResponse: question,
  };
};

export default followUpQuestionNode;
