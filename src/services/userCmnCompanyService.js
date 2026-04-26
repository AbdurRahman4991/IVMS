import api from "@/plugins/axios";

const ENDPOINT = "user-cmn-companies";

const userCmnCompanyService = {
  getUserCompanyMappings(params) {
    return api.get(ENDPOINT, { params });
  },

  getCompaniesByUser(userId) {
    return api.get(`${ENDPOINT}/user/${userId}`);
  },

  assignCompanies(payload) {
    return api.post(`${ENDPOINT}/assign`, payload);
  },

  getAllCompanies() {
    return api.get("cmn-companies", {
      params: { PageNumber: 1, PageSize: 1000 }
    });
  }
};

export default userCmnCompanyService;
