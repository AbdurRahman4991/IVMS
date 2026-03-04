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
        async fetchBrand(page = 1) {

            this.loading = true
            const params = {
                current_page: page,
                per_page: this.pagination.per_page,
            };
            try {
                const res = await api.get('/market/brands', { params })

                // console.log('fetch data companies', res)
                this.brands = res.data.brands?.data
                this.pagination = {
                    current_page: res.data.brands?.current_page || 1,
                    last_page: res.data.brands?.last_page || 1,
                    per_page: res.data.brands?.per_page || 10,
                    total: res.data.brands?.total || 0,
                };
                // console.log('fetch companyslist', res.data.companies?.data);
            } finally {
                this.loading = false
            }
        },
        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                this.fetchBrand(page);
            }
        },
       

        async addBrand(payload) {
            try {
                const res = await api.post("/market/brand", payload);

                const newBrand = res.data.brand || res.data.data; // depends on your API response

                // Add new brands at the beginning of the array reactively
                this.brands.unshift(newBrand);

                toastr.success('brands created successfully');

                // Optional: refetch first page only if needed for pagination consistency
                // await this.fetchCompanies(1);
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create brands");
            }
        },


        async updateBrand(payload) {
            // console.log('Payload data:', payload);

            try {
                const res = await api.patch(`/market/brand/${payload.id}`, payload);

                const updatedBrand = res.data.Brand || res.data.data; // depends on your API response

                // Update the company in the local array
                const index = this.brands.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.brands.splice(index, 1, updatedBrand); // reactive replacement
                }

                // Optional: refetch first page if needed
                await this.fetchBrand(1);

                toastr.success('item groups updated successfully');
            } catch (err) {
                console.error('Update failed:', err);

                // Optional: show toast for error
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deleteBrand(id) {
            try {
                await api.delete(`/market/brand/${id}`);
                this.brands = this.brands.filter(t => t.id !== id);
                toastr.success('Brand deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
            }
        },
    },
});
