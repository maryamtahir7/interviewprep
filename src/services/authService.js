import { api } from "./apiClient";

export const authService = {
  async login({ email, password, role, remember = true }) {
    return api.post("/auth/login", { email, password, ...(role ? { role } : {}), remember });
  },

  async register(form) {
    return api.post("/auth/register", form);
  },

  async logout() {
    return api.post("/auth/logout");
  },

  async getSession() {
    return api.get("/auth/session");
  },

  async requestPasswordReset(email) {
    return api.post("/auth/forgot-password", { email });
  },

  async resetPassword(payload) {
    return api.post("/auth/reset-password", payload);
  },
};
