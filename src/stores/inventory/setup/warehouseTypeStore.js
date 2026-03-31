import { defineStore } from "pinia";
import api from "../../../plugins/axios"; // তোমার axios instance (baseURL, headers সহ)
import toastr from "toastr";

export const useWarehouseTypeStore = defineStore("warehouseType", {
    state: () => ({
        warehouseTypes: [],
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
        async fetchWarehouseTypes(page = 1) {

            this.loading = true
            const params = {
                PageNumber: page,
                PageSize: this.pagination.per_page,
            };
            try {
                const res = await api.get('invwarehousetypes', { params })

                this.warehouseTypes = res.data.data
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
                this.fetchWarehouseTypes(page);
            }
        },
       

        async addWarehouseType(payload) {
            try {
                const res = await api.post("invwarehousetypes", payload);

                const newWarehouseType = res.data.data;

                this.warehouseTypes.unshift(newWarehouseType);

                toastr.success('Warehouse Type created successfully');

                return newWarehouseType;
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create Warehouse Type");
                throw err;
            }
        },


        async updateWarehouseType(payload) {
            try {
                const res = await api.patch(`invwarehousetypes/${payload.id}`, payload);

                const updatedWarehouseType = res.data.data;

                const index = this.warehouseTypes.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.warehouseTypes.splice(index, 1, updatedWarehouseType);
                }

                toastr.success('Warehouse Type updated successfully');
            } catch (err) {
                console.error('Update failed:', err);
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deleteWarehouseType(id) {
            try {
                await api.delete(`invwarehousetypes/${id}`);
                this.warehouseTypes = this.warehouseTypes.filter(t => t.id !== id);
                toastr.success('Warehouse Type deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
                toastr.error(err.response?.data?.message || 'Delete failed');
            }
        },
    },
});
