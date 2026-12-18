import { api } from "./apiClient";

export const adminService = {
  async getOverview() {
    return api.get("/admin/reports");
  },

  async getUsers() {
    return api.get("/admin/users");
  },

  async createUser(user) {
    return api.post("/admin/users", user);
  },

  async updateUser(id, patch) {
    return api.put(`/admin/users/${id}`, patch);
  },

  async deleteUser(id) {
    return api.delete(`/admin/users/${id}`);
  },

  async getWorkers() {
    return api.get("/admin/workers");
  },

  async addWorker(worker) {
    return api.post("/admin/workers", worker);
  },

  async updateWorker(id, patch) {
    return api.patch(`/admin/workers/${id}`, patch);
  },

  async assignWorker(id, payload) {
    return api.post(`/admin/workers/${id}/assignments`, typeof payload === "string" ? { task: payload } : payload);
  },

  async getJobRoles() {
    return api.get("/jobs");
  },

  async addJobRole(role) {
    return api.post("/jobs", role);
  },

  async updateJobRole(id, patch) {
    return api.put(`/jobs/${id}`, patch);
  },

  async deleteJobRole(id) {
    return api.delete(`/jobs/${id}`);
  },

  async getQuestions() {
    return api.get("/questions");
  },

  async addQuestion(question) {
    return api.post("/questions", question);
  },

  async updateQuestion(id, patch) {
    return api.put(`/questions/${id}`, patch);
  },

  async deleteQuestion(id) {
    return api.delete(`/questions/${id}`);
  },

  async getSessions() {
    return api.get("/admin/sessions");
  },

  async getSettings() {
    return api.get("/admin/settings");
  },

  async updateSettings(settings) {
    return api.put("/admin/settings", settings);
  },
};
