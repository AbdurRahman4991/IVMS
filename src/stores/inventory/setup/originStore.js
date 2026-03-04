import { defineStore } from "pinia";
import api from "../../../plugins/axios"; // তোমার axios instance (baseURL, headers সহ)
import toastr from "toastr";

export const useOriginStore = defineStore("origin", {
    state: () => ({
        origins: [],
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
        async fetchOrigins(page = 1) {

            this.loading = true
            const params = {
                current_page: page,
                per_page: this.pagination.per_page,
            };
            try {
                const res = await api.get('/market/origins', { params })

                // console.log('fetch data companies', res)
                this.origins = res.data.origins?.data
                this.pagination = {
                    current_page: res.data.origins?.current_page || 1,
                    last_page: res.data.origins?.last_page || 1,
                    per_page: res.data.origins?.per_page || 10,
                    total: res.data.origins?.total || 0,
                };
                // console.log('fetch companyslist', res.data.companies?.data);
            } finally {
                this.loading = false
            }
        },
        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                this.fetchOrigins(page);
            }
        },
       

        async addOrigin(payload) {
            try {
                const res = await api.post("/market/origin", payload);

                const newOrigin = res.data.origin || res.data.data; // depends on your API response

                // Add new origins at the beginning of the array reactively
                this.origins.unshift(newOrigin);

                toastr.success('Origin created successfully');

                // Optional: refetch first page only if needed for pagination consistency
                // await this.fetchCompanies(1);
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create origins");
            }
        },


        async updateOrigin(payload) {
            // console.log('Payload data:', payload);

            try {
                const res = await api.patch(`/market/origin/${payload.id}`, payload);

                const updatedOrigin = res.data.origin || res.data.data; // depends on your API response

                // Update the company in the local array
                const index = this.origins.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.origins.splice(index, 1, updatedOrigin); // reactive replacement
                }

                // Optional: refetch first page if needed
                await this.fetchOrigins(1);

                toastr.success('Origin updated successfully');
            } catch (err) {
                console.error('Update failed:', err);

                // Optional: show toast for error
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deleteOrigin(id) {
            try {
                await api.delete(`/market/origin/${id}`);
                this.origins = this.origins.filter(t => t.id !== id);
                toastr.success('Origin deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
            }
        },
    },
});
