import { api } from "./apiClient";

export const questionService = {
  async generateQuestions(params) {
    return api.post("/ai/generate", params);
  },

  async getSavedQuestions() {
    return api.get("/questions/saved");
  },

  async saveQuestions(questions) {
    return api.post("/questions/saved", { questions });
  },

  async removeSavedQuestion(id) {
    return api.delete(`/questions/saved/${id}`);
  },
};
