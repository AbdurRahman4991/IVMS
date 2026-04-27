import api from "@/plugins/axios";

const ENDPOINT = "hrm-company-departments";

const hrmCompanyDepartmentService = {
  syncDepartmentCompanies(payload) {
    return api.post(`${ENDPOINT}/sync-by-department`, payload);
  },
  
  getAssignedCompanies(departmentId) {
    return api.get(`${ENDPOINT}/department/${departmentId}`);
  }
};

export default hrmCompanyDepartmentService;
