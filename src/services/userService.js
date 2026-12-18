import { api } from "./apiClient";

export const userService = {
  async getProfile() {
    return api.get("/profile");
  },

  async updateProfile(roleOrPatch, maybePatch) {
    const patch = maybePatch ?? roleOrPatch;
    return api.put("/profile", patch);
  },

  async uploadAvatar(file) {
    const formData = new FormData();
    formData.append("file", file);
    return api.upload("/profile/avatar", formData);
  },

  async changePassword(payload) {
    return api.post("/users/me/password", payload);
  },

  async getPreferences() {
    return api.get("/users/me/preferences");
  },

  async updatePreferences(preferences) {
    return api.put("/users/me/preferences", preferences);
  },

  async sendContactMessage(message) {
    return api.post("/contact", message);
  },

  async getJobRoles() {
    return api.get("/jobs");
  },
};
