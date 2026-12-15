import api from "./api";
import { encryptPasswordForTransport } from "@/utils/passwordCipher";

export const userService = {
  getAll: async () => {
    const response = await api.get("/users");
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },
  create: async (userData) => {
    const safeData = { ...userData };
    if (safeData.password) {
      safeData.password = await encryptPasswordForTransport(safeData.password);
    }
    const response = await api.post("/users", safeData);
    return response.data;
  },
  update: async (id, userData) => {
    const safeData = { ...userData };
    if (safeData.password) {
      safeData.password = await encryptPasswordForTransport(safeData.password);
    }
    const response = await api.put(`/users/${id}`, safeData);
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/users/${id}`);
    return response.data;
  },
};
