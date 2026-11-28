export const followUpQuestionNode = async (state) => {
  const question =
    state.followUpQuestion ||
    "To help me provide an accurate medical assessment, could you share more details regarding the duration, severity, and any existing conditions or medications?";

  return {
    followUpQuestion: question,
    finalResponse: question,
  };
};
