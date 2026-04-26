import api from '@/plugins/axios';

/**
 * Service for handling Approval Management endpoints.
 */
export const approvalService = {
  getApprovalModules() {
    return api.get('approvals/modules');
  },

  getPendingApprovals(params) {
    return api.get('approvals/pending', { params });
  },

  getApprovalDetails(id) {
    return api.get(`approvals/details/${id}`);
  },

  getApprovalDashboard() {
    return api.get('approvals/dashboard');
  },

  approveApproval(payload) {
    return api.post('approvals/approve', payload);
  },

  rejectApproval(payload) {
    return api.post('approvals/reject', payload);
  },

  getApprovalHistory(params) {
    return api.get('approvals/history', { params });
  },

  submitApproval(payload) {
    return api.post('approvals/submit', payload);
  },

  getApprovalItems(params) {
    return api.get('approvals/items', { params });
  },

  sendBackApproval(payload) {
    return api.post('approvals/send-back', payload);
  },

  resubmitApproval(payload) {
    return api.post('approvals/resubmit', payload);
  }
};

export default approvalService;
