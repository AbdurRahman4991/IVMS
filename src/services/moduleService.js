import api from '@/plugins/axios';

/**
 * Module Service for handling /api/v1/smodules endpoints.
 */
export const moduleService = {
  /**
   * Fetch paginated modules.
   * @param {Object} params - Query params (PageNumber, PageSize, etc.).
   */
  getModules(params = {}, config = {}) {
    return api.get('smodules', { params, ...config });
  },

  /**
   * Get a single module by ID.
   * @param {number|string} id 
   */
  getModuleById(id) {
    return api.get(`smodules/${id}`);
  },

  /**
   * Create a new module.
   * @param {Object} data 
   */
  createModule(data) {
    return api.post('smodules', data);
  },

  /**
   * Update an existing module.
   * @param {number|string} id 
   * @param {Object} data 
   */
  updateModule(id, data) {
    return api.patch(`smodules/${id}`, data);
  },

  /**
   * Delete a module.
   * @param {number|string} id 
   */
  deleteModule(id) {
    return api.delete(`smodules/${id}`);
  }
};

export default moduleService;
