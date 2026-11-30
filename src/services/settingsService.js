import api from "../api/api";

export const settingsService = {
  async getAll() {
    const { data } = await api.get("/settings/");

    return Object.fromEntries(
      data.map(({ key, value }) => [key, value]),
    );
  },

  async get(key) {
    const { data } = await api.get(
      `/settings/${encodeURIComponent(key)}`
    );

    return data.value;
  },

  async set(key, value) {
    const { data } = await api.patch(
      `/settings/${encodeURIComponent(key)}`,
      { value }
    );

    return data.value;
  },

  async updateMany(settings) {
    if (!Array.isArray(settings) || settings.length === 0) {
      return;
    }

    const { data } = await api.patch("/settings/", {
      settings: settings.map(({ key, value }) => ({
        key,
        value,
      })),
    });

    return data;
  },
};

export default settingsService;