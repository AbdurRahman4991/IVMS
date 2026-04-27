import api from '@/plugins/axios';

/**
 * Service for handling Approval Setup endpoints.
 */
export const approvalSetupService = {
  // Approval Stages
  getStages(params) {
    return api.get('setup/approval-setup/stages', { params });
  },
  getStageById(id) {
    return api.get(`setup/approval-setup/stages/${id}`);
  },
  createStage(data) {
    return api.post('setup/approval-setup/stages', data);
  },
  updateStage(id, data) {
    return api.put(`setup/approval-setup/stages/${id}`, data);
  },
  deleteStage(id) {
    return api.delete(`setup/approval-setup/stages/${id}`);
  },

  // Process Levels (used in dropdowns)
  getProcessLevels(params) {
    return api.get('setup/approval-setup/process-levels', { params });
  },

  // Approval Settings (Transaction Types)
  getApprovalSettings() {
    return api.get('setup/approval-setup/settings');
  },

  // Unified Setup
  getUnifiedSetup(transactionTypeId) {
    return api.get(`setup/approval-setup/unified-setup/${transactionTypeId}`);
  },
  saveUnifiedSetup(data) {
    return api.post('setup/approval-setup/unified-setup', data);
  }
};

export default approvalSetupService;
