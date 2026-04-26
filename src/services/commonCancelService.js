import api from '@/plugins/axios';

/**
 * Service for handling Common Cancel endpoints.
 */
export const commonCancelService = {
  searchDocuments(params) {
    return api.get('common-cancel/search', { params });
  },

  getDocumentDetails(module, id) {
    return api.get(`common-cancel/details/${module}/${id}`);
  },

  getDocumentItems(module, id) {
    return api.get(`common-cancel/items/${module}/${id}`);
  },

  getDependencies(module, id) {
    return api.get(`common-cancel/dependencies/${module}/${id}`);
  },

  validateCancel(payload) {
    return api.post('common-cancel/validate', payload);
  },

  cancelDocument(payload) {
    return api.post('common-cancel/cancel-document', payload);
  },

  cancelItems(payload) {
    return api.post('common-cancel/cancel-items', payload);
  },

  getCancelHistory(module, id) {
    return api.get(`common-cancel/history/${module}/${id}`);
  }
};

export default commonCancelService;
