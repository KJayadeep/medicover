export const returnResponseToPatientNode = async (state) => {
  const final =
    state.finalResponse ||
    state.generatedResponse ||
    state.followUpQuestion ||
    state.aiResponse ||
    "Thank you for consulting MediCover.";

  return {
    finalResponse: final,
    aiResponse: final,
  };
};
