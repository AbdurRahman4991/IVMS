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
                current_page: page,
                per_page: this.pagination.per_page,
            };
            try {
                const res = await api.get('/market/warehouseTypes', { params })

                // console.log('fetch data companies', res)
                this.warehouseTypes = res.data.warehouseTypes?.data
                this.pagination = {
                    current_page: res.data.warehouseTypes?.current_page || 1,
                    last_page: res.data.warehouseTypes?.last_page || 1,
                    per_page: res.data.warehouseTypes?.per_page || 10,
                    total: res.data.warehouseTypes?.total || 0,
                };
                // console.log('fetch companyslist', res.data.companies?.data);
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
                const res = await api.post("/market/warehouseTypes", payload);

                const newWarehouseType = res.data.warehouseType || res.data.data; // depends on your API response

                // Add new warehouseTypes at the beginning of the array reactively
                this.warehouseTypes.unshift(newWarehouseType);

                toastr.success('WarehouseTypes created successfully');

                // Optional: refetch first page only if needed for pagination consistency
                // await this.fetchCompanies(1);
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create warehouseTypes");
            }
        },


        async updateWarehouseType(payload) {
            // console.log('Payload data:', payload);

            try {
                const res = await api.patch(`/market/warehouseTypes/${payload.id}`, payload);

                const updatedWarehouseType = res.data.warehouseType || res.data.data; // depends on your API response

                // Update the company in the local array
                const index = this.warehouseTypes.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.warehouseTypes.splice(index, 1, updatedWarehouseType); // reactive replacement
                }

                // Optional: refetch first page if needed
                await this.fetchWarehouseTypes(1);

                toastr.success('WarehouseTypes updated successfully');
            } catch (err) {
                console.error('Update failed:', err);

                // Optional: show toast for error
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deleteWarehouseType(id) {
            try {
                await api.delete(`/market/warehouseTypes/${id}`);
                this.warehouseTypes = this.warehouseTypes.filter(t => t.id !== id);
                toastr.success('Warehouse Type deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
            }
        },
    },
});
