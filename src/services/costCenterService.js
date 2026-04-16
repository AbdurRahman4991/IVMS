import api from "../plugins/axios";

/**
 * AnF Cost Centers Service
 * Handles CRUD operations for Cost Centers.
 */
const costCenterService = {
  /**
   * Get all cost centers with pagination.
   */
  getCostCenters(params) {
    return api.get("an-fcost-centers", { params });
  },

  /**
   * Get single cost center detail.
   */
  getCostCenterById(id) {
    return api.get(`an-fcost-centers/${id}`);
  },

  /**
   * Create a new cost center.
   */
  createCostCenter(payload) {
    return api.post("an-fcost-centers", payload);
  },

  /**
   * Update an existing cost center.
   */
  updateCostCenter(id, payload) {
    return api.patch(`an-fcost-centers/${id}`, payload);
  },

  /**
   * Delete a cost center.
   */
  deleteCostCenter(id) {
    return api.delete(`an-fcost-centers/${id}`);
  },
};

export default costCenterService;
