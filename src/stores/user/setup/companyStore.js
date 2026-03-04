import { defineStore } from "pinia";
import api from "../../../plugins/axios"; // তোমার axios instance (baseURL, headers সহ)
import toastr from "toastr";

export const useCompanyStore = defineStore("company", {
    state: () => ({
        companies: [],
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
        async fetchCompanies(page = 1) {

            this.loading = true
            const params = {
                current_page: page,
                per_page: this.pagination.per_page,
            };
            try {
                const res = await api.get('/market/companies', { params })

                // console.log('fetch data companies', res)
                this.companies = res.data.companies?.data
                this.pagination = {
                    current_page: res.data.companies?.current_page || 1,
                    last_page: res.data.companies?.last_page || 1,
                    per_page: res.data.companies?.per_page || 10,
                    total: res.data.companies?.total || 0,
                };
                // console.log('fetch companyslist', res.data.companies?.data);
            } finally {
                this.loading = false
            }
        },
        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                this.fetchCompanies(page);
            }
        },
       

        async addCompany(payload) {
            try {
                const res = await api.post("/market/companies", payload);

                const newCompany = res.data.company || res.data.data; // depends on your API response

                // Add new company at the beginning of the array reactively
                this.companies.unshift(newCompany);

                toastr.success('Company created successfully');

                // Optional: refetch first page only if needed for pagination consistency
                // await this.fetchCompanies(1);
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create company");
            }
        },


        async updateCompany(payload) {
            // console.log('Payload data:', payload);

            try {
                const res = await api.patch(`/market/companies/${payload.id}`, payload);

                const updatedCompany = res.data.company || res.data.data; // depends on your API response

                // Update the company in the local array
                const index = this.companies.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.companies.splice(index, 1, updatedCompany); // reactive replacement
                }

                // Optional: refetch first page if needed
                await this.fetchCompanies(1);

                toastr.success('Company updated successfully');
            } catch (err) {
                console.error('Update failed:', err);

                // Optional: show toast for error
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deleteCompany(id) {
            try {
                await api.delete(`/market/companies/${id}`);
                this.companies = this.companies.filter(t => t.id !== id);
                toastr.success('Company deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
            }
        },
    },
});
