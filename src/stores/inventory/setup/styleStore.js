import { defineStore } from "pinia";
import api from "../../../plugins/axios"; // তোমার axios instance (baseURL, headers সহ)
import toastr from "toastr";

export const useStyleStore = defineStore("style", {
    state: () => ({
        styles: [],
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
        async fetchStyles(page = 1) {

            this.loading = true
            const params = {
                PageNumber: page,
                PageSize: this.pagination.per_page,
            };
            try {
                const res = await api.get('invitemstyles', { params })

                this.styles = res.data.data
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
                this.fetchStyles(page);
            }
        },
       

        async addStyle(payload) {
            try {
                const res = await api.post("invitemstyles", payload);

                const newStyle = res.data.data;

                this.styles.unshift(newStyle);

                toastr.success('Style created successfully');

                return newStyle;
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create Style");
                throw err;
            }
        },


        async updateStyle(payload) {
            try {
                const res = await api.patch(`invitemstyles/${payload.id}`, payload);

                const updatedStyle = res.data.data;

                const index = this.styles.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.styles.splice(index, 1, updatedStyle);
                }

                toastr.success('Style updated successfully');
            } catch (err) {
                console.error('Update failed:', err);
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deleteStyle(id) {
            try {
                await api.delete(`invitemstyles/${id}`);
                this.styles = this.styles.filter(t => t.id !== id);
                toastr.success('Style deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
                toastr.error(err.response?.data?.message || 'Delete failed');
            }
        },
    },
});
