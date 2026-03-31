import { defineStore } from "pinia";
import api from "../../../plugins/axios"; // তোমার axios instance (baseURL, headers সহ)
import toastr from "toastr";

export const useSizeStore = defineStore("size", {
    state: () => ({
        sizes: [],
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
        async fetchSizes(page = 1) {

            this.loading = true
            const params = {
                PageNumber: page,
                PageSize: this.pagination.per_page,
            };
            try {
                const res = await api.get('invitemsizes', { params })

                this.sizes = res.data.data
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
                this.fetchSizes(page);
            }
        },
       

        async addSize(payload) {
            try {
                const res = await api.post("invitemsizes", payload);

                const newSize = res.data.data;

                this.sizes.unshift(newSize);

                toastr.success('Size created successfully');

                return newSize;
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create Size");
                throw err;
            }
        },


        async updateSize(payload) {
            try {
                const res = await api.patch(`invitemsizes/${payload.id}`, payload);

                const updatedSize = res.data.data;

                const index = this.sizes.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.sizes.splice(index, 1, updatedSize);
                }

                toastr.success('Size updated successfully');
            } catch (err) {
                console.error('Update failed:', err);
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deleteSize(id) {
            try {
                await api.delete(`invitemsizes/${id}`);
                this.sizes = this.sizes.filter(t => t.id !== id);
                toastr.success('Size deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
                toastr.error(err.response?.data?.message || 'Delete failed');
            }
        },
    },
});
