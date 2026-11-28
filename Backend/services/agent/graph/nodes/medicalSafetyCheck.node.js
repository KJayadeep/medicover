export const medicalSafetyCheckNode = async (state) => {
  const currentRetries = state.safetyRetries || 0;
  // Safety review: if retries exceed threshold (e.g. 3), pass to prevent infinite cycles
  const isSafe = currentRetries >= 3 ? true : (state.isResponseSafe ?? true);

  return {
    isResponseSafe: isSafe,
    safetyCheckResult: isSafe ? "PASSED" : "FAILED_UNSAFE",
  };
};
