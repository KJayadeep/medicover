export const responseGenerationAgent = async (state) => {
  const retries = (state.safetyRetries || 0) + (state.isResponseSafe === false ? 1 : 0);
  return {
    generatedResponse: "Drafted medical response based on context and research",
    aiResponse: "Drafted medical response based on context and research",
    safetyRetries: retries,
    agent: "responseAgent",
  };
};

export const responseAgent = responseGenerationAgent;
