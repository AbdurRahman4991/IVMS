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
                current_page: page,
                per_page: this.pagination.per_page,
            };
            try {
                const res = await api.get('/market/warehouses', { params })

                // console.log('fetch data companies', res)
                this.warehouses = res.data.warehouses?.data
                this.pagination = {
                    current_page: res.data.warehouses?.current_page || 1,
                    last_page: res.data.warehouses?.last_page || 1,
                    per_page: res.data.warehouses?.per_page || 10,
                    total: res.data.warehouses?.total || 0,
                };
                // console.log('fetch companyslist', res.data.companies?.data);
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
                const res = await api.post("/market/warehouses", payload);

                const newWarehouse = res.data.warehouse || res.data.data; // depends on your API response

                // Add new warehouses at the beginning of the array reactively
                this.warehouses.unshift(newWarehouse);

                toastr.success('Warehouses created successfully');

                // Optional: refetch first page only if needed for pagination consistency
                // await this.fetchCompanies(1);
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create warehouses");
            }
        },


        async updateWarehouse(payload) {
            // console.log('Payload data:', payload);

            try {
                const res = await api.patch(`/market/warehouses/${payload.id}`, payload);

                const updatedWarehouse = res.data.warehouse || res.data.data; // depends on your API response

                // Update the company in the local array
                const index = this.warehouses.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.warehouses.splice(index, 1, updatedWarehouse); // reactive replacement
                }

                // Optional: refetch first page if needed
                await this.fetchWarehouses(1);

                toastr.success('Warehouses updated successfully');
            } catch (err) {
                console.error('Update failed:', err);

                // Optional: show toast for error
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deleteWarehouse(id) {
            try {
                await api.delete(`/market/warehouses/${id}`);
                this.warehouses = this.warehouses.filter(t => t.id !== id);
                toastr.success('Warehouse Type deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
            }
        },
    },
});
