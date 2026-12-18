import { api } from "./apiClient";

export const analyticsService = {
  async getUserAnalytics() {
    return api.get("/analytics");
  },

  async getUserOverview() {
    return api.get("/analytics");
  },

  async getAdminAnalytics() {
    return api.get("/admin/reports");
  },

  async getWorkerAnalytics() {
    return api.get("/worker/overview");
  },
};
