import api from '@/plugins/axios';

/**
 * Service for handling Approval Process CRUD operations.
 */
export const approvalProcessService = {
  getApprovalProcesses(params) {
    return api.get('setup/approval-setup/approval-processes', { params });
  },

  getApprovalProcessById(id) {
    return api.get(`setup/approval-setup/approval-processes/${id}`);
  },

  createApprovalProcess(payload) {
    return api.post('setup/approval-setup/approval-processes', payload);
  },

  updateApprovalProcess(id, payload) {
    return api.put(`setup/approval-setup/approval-processes/${id}`, payload);
  },

  deleteApprovalProcess(id) {
    return api.delete(`setup/approval-setup/approval-processes/${id}`);
  }
};

export default approvalProcessService;
