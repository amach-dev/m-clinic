import { settingsRepo } from "../database/repository/settingsRepo";

export const settingsService = {
  async getAll() {
    return settingsRepo.getAll();
  },

  async get(key) {
    return settingsRepo.get(key);
  },

  async set(key, value) {
    return settingsRepo.set(key, value);
  },

  async updateMany(settings) {
    return settingsRepo.updateMany(settings);
  },
};

export default settingsService;
