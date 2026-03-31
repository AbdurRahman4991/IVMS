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
                PageNumber: page,
                PageSize: this.pagination.per_page,
            };
            try {
                const res = await api.get('invpotermsandconditions', { params })

                this.poTerms = res.data.data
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
                this.fetchPoTerms(page);
            }
        },
       

        async addPoTerms(payload) {
            try {
                const res = await api.post("invpotermsandconditions", payload);

                const newPoTerm = res.data.data;

                this.poTerms.unshift(newPoTerm);

                toastr.success('PO Terms created successfully');

                return newPoTerm;
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create PO Terms");
                throw err;
            }
        },


        async updatePoTerms(payload) {
            try {
                const res = await api.patch(`invpotermsandconditions/${payload.id}`, payload);

                const updatedPoTerms = res.data.data;

                const index = this.poTerms.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.poTerms.splice(index, 1, updatedPoTerms);
                }

                toastr.success('PO Terms updated successfully');
            } catch (err) {
                console.error('Update failed:', err);
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deletePoTerms(id) {
            try {
                await api.delete(`invpotermsandconditions/${id}`);
                this.poTerms = this.poTerms.filter(t => t.id !== id);
                toastr.success('PO Terms deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
                toastr.error(err.response?.data?.message || 'Delete failed');
            }
        },
    },
});
