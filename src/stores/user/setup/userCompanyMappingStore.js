import { defineStore } from "pinia";
import api from "../../../plugins/axios";
import toastr from "toastr";

export const useUserCompanyMappingStore = defineStore("userCompanyMapping", {
    state: () => ({
        users: [],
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
        async fetchUsersWithMappingCount(page = 1) {
            this.loading = true;
            try {
                // Assuming the API returns users with a 'companies_count' or similar
                const res = await api.get('/market/user-company-mappings', {
                    params: { page, per_page: this.pagination.per_page }
                });
                this.users = res.data.users?.data || [];
                this.pagination = {
                    current_page: res.data.users?.current_page || 1,
                    last_page: res.data.users?.last_page || 1,
                    per_page: res.data.users?.per_page || 10,
                    total: res.data.users?.total || 0,
                };
            } catch (err) {
                console.error("Fetch users failed:", err);
            } finally {
                this.loading = false;
            }
        },

        async fetchAssignedCompanies(userId) {
            this.loading = true;
            try {
                const res = await api.get(`/market/user-company-mappings/${userId}`);
                this.assignedCompanyIds = res.data.assignedCompanyIds || [];
                this.allCompanies = res.data.allCompanies || [];
            } catch (err) {
                console.error("Fetch assigned companies failed:", err);
            } finally {
                this.loading = false;
            }
        },

        async updateUserCompanies(userId, companyIds) {
            try {
                await api.post(`/market/user-company-mappings/${userId}`, { company_ids: companyIds });
                toastr.success('User-Company mapping updated successfully');
                await this.fetchUsersWithMappingCount(this.pagination.current_page);
            } catch (err) {
                toastr.error(err.response?.data?.message || 'Update failed');
                throw err;
            }
        }
    }
});
