import { defineStore } from "pinia";
import api from "../../../plugins/axios"; // তোমার axios instance (baseURL, headers সহ)
import toastr from "toastr";

export const useWarehouseStore = defineStore("warehouse", {
    state: () => ({
        warehouses: [],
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
        async fetchWarehouses(page = 1) {

            this.loading = true
            const params = {
                PageNumber: page,
                PageSize: this.pagination.per_page,
            };
            try {
                const res = await api.get('invwarehouses', { params })

                this.warehouses = res.data.data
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
                this.fetchWarehouses(page);
            }
        },
       

        async addWarehouse(payload) {
            try {
                const res = await api.post("invwarehouses", payload);

                const newWarehouse = res.data.data;

                this.warehouses.unshift(newWarehouse);

                toastr.success('Warehouse created successfully');

                return newWarehouse;
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create Warehouse");
                throw err;
            }
        },


        async updateWarehouse(payload) {
            try {
                const res = await api.patch(`invwarehouses/${payload.id}`, payload);

                const updatedWarehouse = res.data.data;

                const index = this.warehouses.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.warehouses.splice(index, 1, updatedWarehouse);
                }

                toastr.success('Warehouse updated successfully');
            } catch (err) {
                console.error('Update failed:', err);
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deleteWarehouse(id) {
            try {
                await api.delete(`invwarehouses/${id}`);
                this.warehouses = this.warehouses.filter(t => t.id !== id);
                toastr.success('Warehouse deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
                toastr.error(err.response?.data?.message || 'Delete failed');
            }
        },
    },
});
