import api from '@/plugins/axios';

const ENDPOINT = 'hrm-departments';

export const departmentService = {
  getDepartments(params) {
    return api.get(ENDPOINT, { params });
  },

  createDepartment(payload) {
    return api.post(ENDPOINT, payload);
  },

  getDepartmentById(id) {
    return api.get(`${ENDPOINT}/${id}`);
  },

  updateDepartment(id, payload) {
    return api.patch(`${ENDPOINT}/${id}`, payload);
  }
};

export default departmentService;
