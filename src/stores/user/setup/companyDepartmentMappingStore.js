import { defineStore } from "pinia";
import api from "../../../plugins/axios";
import toastr from "toastr";

export const useCompanyDepartmentMappingStore = defineStore("companyDepartmentMapping", {
    state: () => ({
        departments: [],
        assignedCompanyIds: [],
        allCompanies: [],
        loading: false,
        pagination: {
            current_page: 1,
            last_page: 1,
            per_page: 10,
            total: 0,
        },
    }),

    actions: {
        async fetchDepartmentsWithMappingCount(page = 1) {
            this.loading = true;
            try {
                const res = await api.get('/market/department-company-mappings', {
                    params: { page, per_page: this.pagination.per_page }
                });
                this.departments = res.data.departments?.data || [];
                this.pagination = {
                    current_page: res.data.departments?.current_page || 1,
                    last_page: res.data.departments?.last_page || 1,
                    per_page: res.data.departments?.per_page || 10,
                    total: res.data.departments?.total || 0,
                };
            } catch (err) {
                console.error("Fetch departments failed:", err);
            } finally {
                this.loading = false;
            }
        },

        async fetchAssignedCompanies(deptId) {
            this.loading = true;
            try {
                const res = await api.get(`/market/department-company-mappings/${deptId}`);
                this.assignedCompanyIds = res.data.assignedCompanyIds || [];
                this.allCompanies = res.data.allCompanies || [];
            } catch (err) {
                console.error("Fetch assigned companies failed:", err);
            } finally {
                this.loading = false;
            }
        },

        async updateDepartmentCompanies(deptId, companyIds) {
            try {
                await api.post(`/market/department-company-mappings/${deptId}`, { company_ids: companyIds });
                toastr.success('Department-Company mapping updated successfully');
                await this.fetchDepartmentsWithMappingCount(this.pagination.current_page);
            } catch (err) {
                toastr.error(err.response?.data?.message || 'Update failed');
                throw err;
            }
        }
    }
});
