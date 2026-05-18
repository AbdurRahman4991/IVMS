import api from '@/plugins/axios';

/**
 * Service for handling Common Approval endpoints.
 */
export const commonApprovalService = {
  getApprovalTypes() {
    return api.get('common-approval/types');
  },

  getPendingApprovals(params) {
    return api.get('common-approval/pending', { params });
  },

  getApprovalDetails(type, id) {
    return api.get(`common-approval/details/${type}/${id}`);
  },

  getApprovalHistory(type, id) {
    return api.get(`common-approval/history/${type}/${id}`);
  },

  submitApprovalAction(payload) {
    return api.post('common-approval/action', payload);
  },

  resetEditedRejectedItem(payload) {
    return api.post('common-approval/reset-edited-rejected-item', payload);
  },

  getApprovalConfiguration(type = null) {
    return api.get('common-approval/configuration', {
      params: type ? { type } : {}
    });
  },

  getApprovalSummary() {
    return api.get('common-approval/summary');
  },

  getDashboardSummary() {
    return api.get('document-approval/dashboard-summary');
  }
};

export default commonApprovalService;
