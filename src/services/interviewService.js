import { api } from "./apiClient";

export const interviewService = {
  async createInterview(config) {
    return api.post("/interviews", config);
  },

  async getInterview(id) {
    return api.get(`/interviews/${id}`);
  },

  async submitAnswer(id, index, answer) {
    return api.post(`/interviews/${id}/answers`, { questionOrder: index, answer });
  },

  async finishInterview(id) {
    return api.post(`/interviews/${id}/complete`);
  },

  async retryEvaluation(sessionId, answerId) {
    return api.post("/ai/evaluate", { sessionId, ...(answerId ? { answerId } : {}) });
  },

  async getResults(id) {
    return api.get(`/interviews/${id}/results`);
  },

  async getHistory() {
    return api.get("/interviews");
  },

  async cancelInterview(id) {
    return api.put(`/interviews/${id}`, { status: "CANCELLED" });
  },
};
