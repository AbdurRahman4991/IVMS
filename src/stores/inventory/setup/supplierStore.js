import { defineStore } from "pinia";
import api from "../../../plugins/axios"; // তোমার axios instance (baseURL, headers সহ)
import toastr from "toastr";

export const useSupplierStore = defineStore("supplier", {
    state: () => ({
        suppliers: [],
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
        async fetchSuppliers(page = 1) {

            this.loading = true
            const params = {
                current_page: page,
                per_page: this.pagination.per_page,
            };
            try {
                const res = await api.get('/market/suppliers', { params })

                // console.log('fetch data companies', res)
                this.suppliers = res.data.suppliers?.data
                this.pagination = {
                    current_page: res.data.suppliers?.current_page || 1,
                    last_page: res.data.suppliers?.last_page || 1,
                    per_page: res.data.suppliers?.per_page || 10,
                    total: res.data.suppliers?.total || 0,
                };
                // console.log('fetch companyslist', res.data.companies?.data);
            } finally {
                this.loading = false
            }
        },
        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                this.fetchSuppliers(page);
            }
        },
       

        async addSupplier(payload) {
            try {
                const res = await api.post("/market/supplier", payload);

                const newSupplier = res.data.supplier || res.data.data; // depends on your API response

                // Add new suppliers at the beginning of the array reactively
                this.suppliers.unshift(newSupplier);

                toastr.success('suppliers created successfully');

                // Optional: refetch first page only if needed for pagination consistency
                // await this.fetchCompanies(1);
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create suppliers");
            }
        },


        async updateSupplier(payload) {
            // console.log('Payload data:', payload);

            try {
                const res = await api.patch(`/market/supplier/${payload.id}`, payload);

                const updatedSupplier = res.data.supplier || res.data.data; // depends on your API response

                // Update the company in the local array
                const index = this.suppliers.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.suppliers.splice(index, 1, updatedSupplier); // reactive replacement
                }

                // Optional: refetch first page if needed
                await this.fetchSuppliers(1);

                toastr.success('suppliers updated successfully');
            } catch (err) {
                console.error('Update failed:', err);

                // Optional: show toast for error
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deleteSupplier(id) {
            try {
                await api.delete(`/market/supplier/${id}`);
                this.suppliers = this.suppliers.filter(t => t.id !== id);
                toastr.success('Supplier deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
            }
        },
    },
});
