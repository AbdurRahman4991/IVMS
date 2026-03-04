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
                current_page: page,
                per_page: this.pagination.per_page,
            };
            try {
                const res = await api.get('/market/financial-years', { params })

                // console.log('fetch data companies', res)
                this.financialYears = res.data.financialYears?.data
                this.pagination = {
                    current_page: res.data.financialYears?.current_page || 1,
                    last_page: res.data.financialYears?.last_page || 1,
                    per_page: res.data.financialYears?.per_page || 10,
                    total: res.data.financialYears?.total || 0,
                };
                // console.log('fetch companyslist', res.data.companies?.data);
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
                const res = await api.post("/market/financial-years", payload);

                const newFinancialYear = res.data.financialYear || res.data.data; // depends on your API response

                // Add new financialYears at the beginning of the array reactively
                this.financialYears.unshift(newFinancialYear);

                toastr.success('FinancialYears created successfully');

                // Optional: refetch first page only if needed for pagination consistency
                // await this.fetchCompanies(1);
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create financialYears");
            }
        },


        async updateFinancialYear(payload) {
            // console.log('Payload data:', payload);

            try {
                const res = await api.patch(`/market/financial-years/${payload.id}`, payload);

                const updatedFinancialYear = res.data.financial_year || res.data.data; // depends on your API response

                // Update the company in the local array
                const index = this.financialYears.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.financialYears.splice(index, 1, updatedFinancialYear); // reactive replacement
                }

                // Optional: refetch first page if needed
                await this.fetchFinancialYears(1);

                toastr.success('FinancialYears updated successfully');
            } catch (err) {
                console.error('Update failed:', err);

                // Optional: show toast for error
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deleteFinancialYear(id) {
            try {
                await api.delete(`/market/financial-years/${id}`);
                this.financialYears = this.financialYears.filter(t => t.id !== id);
                toastr.success('Financial year deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
            }
        },
    },
});
