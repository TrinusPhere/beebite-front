import api from "./api";
import { encryptPasswordForTransport } from "@/utils/passwordCipher";

export const authService = {
  login: async (login, password) => {
    const protectedPassword = await encryptPasswordForTransport(password);
    const response = await api.post("/auth/login", {
      login,
      password: protectedPassword,
    });
    return response.data;
  },
  getCurrentUser: async () => {
    const response = await api.get("/auth/me");
    return response.data;
  },
  updateProfile: async (payload) => {
    const safePayload = { ...payload };
    if (safePayload.currentPassword) {
      safePayload.currentPassword = await encryptPasswordForTransport(
        safePayload.currentPassword,
      );
    }
    if (safePayload.newPassword) {
      safePayload.newPassword = await encryptPasswordForTransport(
        safePayload.newPassword,
      );
    }
    const response = await api.put("/auth/me", safePayload);
    return response.data;
  },
  getAccessibleStores: async () => {
    const response = await api.get("/auth/stores");
    return response.data;
  },
  switchStore: async (storeId) => {
    const response = await api.post(`/auth/switch-store/${storeId}`);
    return response.data;
  },
  grantStoreAccess: async (payload) => {
    const response = await api.post("/auth/store-access", payload);
    return response.data;
  },
  logout: async () => {
    try {
      await api.post("/auth/logout");
    } catch (e) {
      console.warn("Falha no logout da API", e);
    }
  },
};
