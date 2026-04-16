import api from '@/plugins/axios';

/**
 * User Service for handling all User-related API calls.
 * Strictly follows the project's API integration pattern.
 */
export const userService = {
  /**
   * Fetch paginated list of users.
   * @param {Object} params - Query parameters (PageNumber, PageSize, etc.).
   */
  getUsers(params) {
    return api.get('users', { params });
  },

  /**
   * Create a new user.
   * @param {Object} data - User data.
   */
  createUser(data) {
    return api.post('users', data);
  },

  /**
   * Update an existing user.
   * @param {number|string} id - User ID.
   * @param {Object} data - Updated user data.
   */
  updateUser(id, data) {
    return api.patch(`users/${id}`, data);
  },

  /**
   * Delete a user by ID.
   * @param {number|string} id - User ID.
   */
  deleteUser(id) {
    return api.delete(`users/${id}`);
  },

  /**
   * Switch the active company context.
   * @param {number|string} companyId - Target Company ID.
   */
  switchCompany(companyId) {
    return api.post('account/switch-company', { companyId: String(companyId) });
  }
};

export default userService;
