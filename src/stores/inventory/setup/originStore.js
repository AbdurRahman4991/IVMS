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
                PageNumber: page,
                PageSize: this.pagination.per_page,
            };
            try {
                const res = await api.get('invitemorigins', { params })

                this.origins = res.data.data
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
                this.fetchOrigins(page);
            }
        },
       

        async addOrigin(payload) {
            try {
                const res = await api.post("invitemorigins", payload);

                const newOrigin = res.data.data;

                this.origins.unshift(newOrigin);

                toastr.success('Origin created successfully');

                return newOrigin;
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create Origin");
                throw err;
            }
        },


        async updateOrigin(payload) {
            try {
                const res = await api.patch(`invitemorigins/${payload.id}`, payload);

                const updatedOrigin = res.data.data;

                const index = this.origins.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.origins.splice(index, 1, updatedOrigin);
                }

                toastr.success('Origin updated successfully');
            } catch (err) {
                console.error('Update failed:', err);
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deleteOrigin(id) {
            try {
                await api.delete(`invitemorigins/${id}`);
                this.origins = this.origins.filter(t => t.id !== id);
                toastr.success('Origin deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
                toastr.error(err.response?.data?.message || 'Delete failed');
            }
        },
    },
});
