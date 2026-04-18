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
                const params = { 
                    PageNumber: page, 
                    PageSize: this.pagination.per_page 
                };
                const res = await api.get('suserxcompanies', { params });
                
                this.users = res.data.data.items || [];
                this.pagination = {
                    current_page: res.data.pageNumber || 1,
                    last_page: res.data.totalPages || 1,
                    per_page: res.data.pageSize || 10,
                    total: res.data.totalCount || 0,
                };
            } catch (err) {
                console.error("Fetch users failed:", err);
                toastr.error("Failed to fetch user-company mappings");
            } finally {
                this.loading = false;
            }
        },

        async fetchAssignedCompanies(userId) {
            this.loading = true;
            try {
                const res = await api.get(`suserxcompanies/${userId}`);
                this.assignedCompanyIds = res.data.data?.assignedCompanyIds || [];
                this.allCompanies = res.data.data?.allCompanies || [];
            } catch (err) {
                console.error("Fetch assigned companies failed:", err);
                toastr.error("Failed to fetch assigned companies");
            } finally {
                this.loading = false;
            }
        },

        async updateUserCompanies(userId, companyIds) {
            this.loading = true;
            try {
                const payload = { 
                    user_id: userId, 
                    company_ids: companyIds 
                };
                await api.post('suserxcompanies/user-wise-multple-cmpany-sync', payload);
                toastr.success('User-Company mapping updated successfully');
                await this.fetchUsersWithMappingCount(this.pagination.current_page);
            } catch (err) {
                console.error("Update mapping failed:", err);
                toastr.error(err.response?.data?.message || 'Update failed');
                throw err;
            } finally {
                this.loading = false;
            }
        }
    }
});
