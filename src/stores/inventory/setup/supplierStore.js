import { defineStore } from "pinia";
import api from "../../../plugins/axios"; // তোমার axios instance (baseURL, headers সহ)
import toastr from "toastr";

const normalizeSupplier = (supplier = {}) => ({
    ...supplier,
    id: supplier.id ?? supplier.supplierId ?? supplier.invSupplierId ?? null,
    name: supplier.name ?? supplier.supplierName ?? supplier.displayName ?? "",
});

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
                PageNumber: page,
                PageSize: this.pagination.per_page,
            };
            try {
                const res = await api.get('inv-suppliers', { params })
                const data = res.data?.data || {}

                this.suppliers = Array.isArray(data.items)
                    ? data.items.map(normalizeSupplier)
                    : Array.isArray(data)
                        ? data.map(normalizeSupplier)
                        : []
                this.pagination = {
                    current_page: data.pageNumber || 1,
                    last_page: data.totalPages || 1,
                    per_page: data.pageSize || this.pagination.per_page || 10,
                    total: data.totalCount || 0,
                };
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
                const res = await api.post("invsuppliers", payload);

                const newSupplier = res.data.data;

                this.suppliers.unshift(newSupplier);

                toastr.success('Supplier created successfully');

                return newSupplier;
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create Supplier");
                throw err;
            }
        },


        async updateSupplier(payload) {
            try {
                const res = await api.patch(`invsuppliers/${payload.id}`, payload);

                const updatedSupplier = res.data.data;

                const index = this.suppliers.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.suppliers.splice(index, 1, updatedSupplier);
                }

                toastr.success('Supplier updated successfully');
            } catch (err) {
                console.error('Update failed:', err);
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deleteSupplier(id) {
            try {
                await api.delete(`invsuppliers/${id}`);
                this.suppliers = this.suppliers.filter(t => t.id !== id);
                toastr.success('Supplier deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
                toastr.error(err.response?.data?.message || 'Delete failed');
            }
        },
    },
});
