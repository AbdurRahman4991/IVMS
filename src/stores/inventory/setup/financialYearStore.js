import { defineStore } from "pinia";
import api from "../../../plugins/axios"; // তোমার axios instance (baseURL, headers সহ)
import toastr from "toastr";

export const useFinancialYearStore = defineStore("financialYear", {
    state: () => ({
        financialYears: [],
        loading: false,
        error: null,
        pagination: {
            current_page: 1,
            last_page: 1,
            per_page: 100,
            total: 0,
        },
    }),

    actions: {
        async fetchFinancialYears(page = 1) {

            this.loading = true
            const params = {
                PageNumber: page,
                PageSize: this.pagination.per_page,
            };
            try {
                const res = await api.get('cmntransactionalyears', { params })

                this.financialYears = res.data.data
                this.pagination = {
                    current_page: res.data.pageNumber || 1,
                    last_page: res.data.totalPages || 1,
                    per_page: res.data.pageSize || 10,
                    total: res.data.totalCount || 0,
                };
            } finally {
                this.loading = false
            }
        },
        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                this.fetchFinancialYears(page);
            }
        },
       

        async addFinancialYear(payload) {
            try {
                const res = await api.post("cmntransactionalyears", payload);

                const newFinancialYear = res.data.data;

                this.financialYears.unshift(newFinancialYear);

                toastr.success('Financial Year created successfully');

                return newFinancialYear;
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create Financial Year");
                throw err;
            }
        },


        async updateFinancialYear(payload) {
            try {
                const res = await api.patch(`cmntransactionalyears/${payload.id}`, payload);

                const updatedFinancialYear = res.data.data;

                const index = this.financialYears.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.financialYears.splice(index, 1, updatedFinancialYear);
                }

                toastr.success('Financial Year updated successfully');
            } catch (err) {
                console.error('Update failed:', err);
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deleteFinancialYear(id) {
            try {
                await api.delete(`cmntransactionalyears/${id}`);
                this.financialYears = this.financialYears.filter(t => t.id !== id);
                toastr.success('Financial Year deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
                toastr.error(err.response?.data?.message || 'Delete failed');
            }
        },
    },
});
