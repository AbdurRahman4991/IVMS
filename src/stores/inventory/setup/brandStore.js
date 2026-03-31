import { defineStore } from "pinia";
import api from "../../../plugins/axios"; // তোমার axios instance (baseURL, headers সহ)
import toastr from "toastr";

export const useBrandStore = defineStore("brand", {
    state: () => ({
        brands: [],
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
        async fetchBrands(page = 1) {

            this.loading = true
            const params = {
                PageNumber: page,
                PageSize: this.pagination.per_page,
            };
            try {
                const res = await api.get('invitembrands', { params })

                this.brands = res.data.data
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
                this.fetchBrands(page);
            }
        },
       

        async addBrand(payload) {
            try {
                const res = await api.post("invitembrands", payload);

                const newBrand = res.data.data;

                this.brands.unshift(newBrand);

                toastr.success('Brand created successfully');

                return newBrand;
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create Brand");
                throw err;
            }
        },


        async updateBrand(payload) {
            try {
                const res = await api.patch(`invitembrands/${payload.id}`, payload);

                const updatedBrand = res.data.data;

                const index = this.brands.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.brands.splice(index, 1, updatedBrand);
                }

                toastr.success('Brand updated successfully');
            } catch (err) {
                console.error('Update failed:', err);
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deleteBrand(id) {
            try {
                await api.delete(`invitembrands/${id}`);
                this.brands = this.brands.filter(t => t.id !== id);
                toastr.success('Brand deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
                toastr.error(err.response?.data?.message || 'Delete failed');
            }
        },
    },
});
