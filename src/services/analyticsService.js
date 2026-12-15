import api from "./api";

export const analyticsService = {
  getOverview: async (startDate, endDate, storeFilter = null) => {
    const params = { startDate, endDate };
    if (storeFilter === "all") {
      params.scope = "all";
    } else if (typeof storeFilter === "string" && storeFilter.trim()) {
      params.scope = "single";
      params.storeId = storeFilter.trim();
    }
    return (await api.get("/analytics/overview", { params })).data;
  },
};
