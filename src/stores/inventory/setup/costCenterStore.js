import { defineStore } from "pinia";
import api from "../../../plugins/axios";
import toastr from "toastr";

export const useCostCenterStore = defineStore("costCenter", {
    state: () => ({
        costCenters: [],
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
        async fetchCostCenters(page = 1) {
            this.loading = true;
            const params = {
                PageNumber: page,
                PageSize: this.pagination.per_page,
            };
            try {
                const res = await api.get('anfcostcenters', { params });
                this.costCenters = res.data.data;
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

        async addCostCenter(payload) {
            try {
                const res = await api.post("anfcostcenters", payload);
                const newItem = res.data.data;
                this.costCenters.unshift(newItem);
                toastr.success('Cost Center created successfully');
                return newItem;
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create Cost Center");
                throw err;
            }
        },

        async updateCostCenter(payload) {
            try {
                const res = await api.patch(`anfcostcenters/${payload.id}`, payload);
                const updatedItem = res.data.data;
                const index = this.costCenters.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.costCenters.splice(index, 1, updatedItem);
                }
                toastr.success('Cost Center updated successfully');
            } catch (err) {
                console.error('Update failed:', err);
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },

        async deleteCostCenter(id) {
            try {
                await api.delete(`anfcostcenters/${id}`);
                this.costCenters = this.costCenters.filter(t => t.id !== id);
                toastr.success('Cost Center deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
                toastr.error(err.response?.data?.message || 'Delete failed');
            }
        },
    },
});
