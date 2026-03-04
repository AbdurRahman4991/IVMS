import { defineStore } from "pinia";
import api from "../../../plugins/axios"; // তোমার axios instance (baseURL, headers সহ)
import toastr from "toastr";

export const usePoTermsStore = defineStore("poTerms", {
    state: () => ({
        poTerms: [],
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
        async fetchPoTerms(page = 1) {

            this.loading = true
            const params = {
                current_page: page,
                per_page: this.pagination.per_page,
            };
            try {
                const res = await api.get('/market/terms-Lists', { params })

                // console.log('fetch data companies', res)
                this.poTerms = res.data.poTerms?.data
                this.pagination = {
                    current_page: res.data.poTerms?.current_page || 1,
                    last_page: res.data.poTerms?.last_page || 1,
                    per_page: res.data.poTerms?.per_page || 10,
                    total: res.data.poTerms?.total || 0,
                };
                // console.log('fetch companyslist', res.data.companies?.data);
            } finally {
                this.loading = false
            }
        },
        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                this.fetchPoTerms(page);
            }
        },
       

        async addPoTerms(payload) {
            try {
                const res = await api.post("/market/terms-list", payload);

                const newPoTerm = res.data.poTerms || res.data.data; // depends on your API response

                // Add new poTerms at the beginning of the array reactively
                this.poTerms.unshift(newPoTerm);

                toastr.success('Po terms Lists created successfully');

                // Optional: refetch first page only if needed for pagination consistency
                // await this.fetchCompanies(1);
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create poTerms");
            }
        },


        async updatePoTerms(payload) {
            // console.log('Payload data:', payload);

            try {
                const res = await api.patch(`/market/terms-list/${payload.id}`, payload);

                const updatedPoTerms = res.data.poTerms || res.data.data; // depends on your API response

                // Update the company in the local array
                const index = this.poTerms.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.poTerms.splice(index, 1, updatedPoTerms); // reactive replacement
                }

                // Optional: refetch first page if needed
                await this.fetchPoTerms(1);

                toastr.success('Po terms Condition updated successfully');
            } catch (err) {
                console.error('Update failed:', err);

                // Optional: show toast for error
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deletePoTerms(id) {
            try {
                await api.delete(`/market/terms-list/${id}`);
                this.poTerms = this.poTerms.filter(t => t.id !== id);
                toastr.success('po terms  deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
            }
        },
    },
});
