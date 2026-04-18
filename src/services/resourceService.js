import api from '@/plugins/axios';

/**
 * Resource Service for handling /api/v1/resources endpoints.
 */
export const resourceService = {
  /**
   * Fetch paginated resources.
   * @param {Object} params - Query params (PageNumber, PageSize, etc.).
   */
  getResources(params) {
    return api.get('resources', { params });
  },

  /**
   * Get a single resource by ID.
   * @param {number|string} id 
   */
  getResourceById(id) {
    return api.get(`resources/${id}`);
  },

  /**
   * Create a new resource.
   * @param {Object} data 
   */
  // createResource(data) {
  //   return api.post('resources', data);
  // },
  createResource(data) {
  return api.post('resources', {
    createDto: data
  });
},

  /**
   * Update an existing resource.
   * @param {number|string} id 
   * @param {Object} data 
   */
  // updateResource(id, data) {
  //   return api.patch(`resources/${id}`, data);
  // },
  updateResource(id, data) {
    return api.patch(`resources/${id}`, {
      updateDto: data
    });
  },

  /**
   * Delete a resource.
   * @param {number|string} id 
   */
  deleteResource(id) {
    return api.delete(`resources/${id}`);
  }
};

export default resourceService;
