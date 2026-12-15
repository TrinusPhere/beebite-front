import api from "./api";

const applyStoreFilter = (params, storeFilter = null) => {
  if (!storeFilter) return params;
  if (storeFilter === "all") {
    params.scope = "all";
  } else if (typeof storeFilter === "string" && storeFilter.trim()) {
    params.scope = "single";
    params.storeId = storeFilter.trim();
  }
  return params;
};

export const financialService = {
  getSalesSummary: async (startDate, endDate, storeFilter = null) => {
    const params = applyStoreFilter({ startDate, endDate }, storeFilter);
    const response = await api.get("/financial/summary", { params });
    return response.data;
  },

  getSalesByProduct: async (startDate, endDate, storeFilter = null) => {
    const params = applyStoreFilter({ startDate, endDate }, storeFilter);
    const response = await api.get("/financial/sales-by-product", { params });
    return response.data;
  },

  getPaymentMethods: async (startDate, endDate, storeFilter = null) => {
    const params = applyStoreFilter({ startDate, endDate }, storeFilter);
    const response = await api.get("/financial/payment-methods", { params });
    return response.data;
  },

  getDashboard: async (
    period = "daily",
    startDate = null,
    endDate = null,
    storeFilter = null,
  ) => {
    const params = applyStoreFilter({ period }, storeFilter);
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;
    const response = await api.get("/dashboard", { params });
    return response.data;
  },
};

export const cmvService = {
  getGeneralCmv: async (data) => {
    // data: { startDate, endDate, initialStock, purchasesInPeriod, finalStock }
    const response = await api.post("/cmv/general", data);
    return response.data;
  },

  getProductCmv: async (productId) => {
    const response = await api.get(`/cmv/product/${productId}`);
    return response.data;
  },
};
