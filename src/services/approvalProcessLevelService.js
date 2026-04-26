import api from '@/plugins/axios';

/**
 * Service for handling Approval Process Levels endpoints.
 */
export const approvalProcessLevelService = {
  /**
   * Fetch paginated process levels.
   * @param {Object} params - Query params (PageNumber, PageSize, SearchTerm, SortColumn, SortDirection).
   */
  getProcessLevels(params) {
    return api.get('setup/approval-setup/process-levels', { params });
  },

  /**
   * Get a single process level by ID.
   * @param {number|string} id 
   */
  getProcessLevelById(id) {
    return api.get(`setup/approval-setup/process-levels/${id}`);
  },

  /**
   * Create a new process level.
   * @param {Object} data 
   */
  createProcessLevel(data) {
    return api.post('setup/approval-setup/process-levels', data);
  },

  /**
   * Update an existing process level.
   * @param {number|string} id 
   * @param {Object} data 
   */
  updateProcessLevel(id, data) {
    return api.put(`setup/approval-setup/process-levels/${id}`, data);
  },

  /**
   * Delete a process level.
   * @param {number|string} id 
   */
  deleteProcessLevel(id) {
    return api.delete(`setup/approval-setup/process-levels/${id}`);
  }
};

export default approvalProcessLevelService;
