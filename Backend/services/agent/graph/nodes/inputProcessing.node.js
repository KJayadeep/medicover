export const inputProcessingNode = async (state) => {
  return {
    userInput: state.prompt || state.userInput || "",
  };
};
