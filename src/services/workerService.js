import { api } from "./apiClient";

export const workerService = {
  async getOverview() {
    return api.get("/worker/overview");
  },

  async getAssignedSessions() {
    return api.get("/worker/sessions");
  },

  async updateAssignmentStatus(id, status) {
    return api.put(`/worker/assignments/${id}`, { status });
  },

  async getQuestionSets() {
    return api.get("/worker/questions");
  },

  async setQuestionFlag(_setId, questionId, flagged, flagReason) {
    return api.post("/worker/questions", { questionId, flagged, flagReason });
  },

  async suggestImprovement(_setId, questionId, suggestion) {
    return api.post("/worker/questions", { questionId, suggestion });
  },

  async getEvaluations() {
    return api.get("/worker/evaluations");
  },

  async submitReview(idOrItem, { feedback, score }) {
    const body =
      typeof idOrItem === "string"
        ? { id: idOrItem, feedback, score }
        : { assignmentId: idOrItem.assignmentId, answerId: idOrItem.answerId, feedback, score };
    return api.post("/worker/evaluations", body);
  },

  async getReviewHistory() {
    return api.get("/worker/reviews");
  },
};
