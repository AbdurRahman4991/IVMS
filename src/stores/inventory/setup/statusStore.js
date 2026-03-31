import { defineStore } from "pinia";
import api from "../../../plugins/axios";
import toastr from "toastr";

export const useStatusStore = defineStore("status", {
    state: () => ({
        statuses: [],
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
        async fetchStatuses(page = 1) {
            this.loading = true;
            const params = {
                PageNumber: page,
                PageSize: this.pagination.per_page,
            };
            try {
                const res = await api.get('cmnstatuses', { params });
                this.statuses = res.data.data;
                this.pagination = {
                    current_page: res.data.pageNumber || 1,
                    last_page: res.data.totalPages || 1,
                    per_page: res.data.pageSize || 10,
                    total: res.data.totalCount || 0,
                };
            } finally {
                this.loading = false;
            }
        },

        async addStatus(payload) {
            try {
                const res = await api.post("cmnstatuses", payload);
                const newItem = res.data.data;
                this.statuses.unshift(newItem);
                toastr.success('Status created successfully');
                return newItem;
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create Status");
                throw err;
            }
        },

        async updateStatus(payload) {
            try {
                const res = await api.patch(`cmnstatuses/${payload.id}`, payload);
                const updatedItem = res.data.data;
                const index = this.statuses.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.statuses.splice(index, 1, updatedItem);
                }
                toastr.success('Status updated successfully');
            } catch (err) {
                console.error('Update failed:', err);
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },

        async deleteStatus(id) {
            try {
                await api.delete(`cmnstatuses/${id}`);
                this.statuses = this.statuses.filter(t => t.id !== id);
                toastr.success('Status deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
                toastr.error(err.response?.data?.message || 'Delete failed');
            }
        },
    },
});
