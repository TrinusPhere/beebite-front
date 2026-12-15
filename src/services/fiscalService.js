import api from "./api";

export const fiscalService = {
  getConfig: async () => (await api.get("/fiscal/config")).data,
  saveConfig: async (payload) => (await api.put("/fiscal/config", payload)).data,
};

export default fiscalService;
