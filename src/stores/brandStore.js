import { defineStore } from "pinia";
import api from "../plugins/axios";
import toastr from "toastr";

export const useBrandStore = defineStore("brand", {
    state: () => ({
        brands: [],
        activeBrands: [],
        months: [],
        year: null,
        units: [],
        userTerritorys: [],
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
                current_page: page,
                per_page: this.pagination.per_page,
            };
            try {
                const res = await api.get('/market/brands', { params })

                // console.log('fetch data brands', res)
                this.brands = res.data.brands?.data
                this.pagination = {
                    current_page: res.data.brands?.current_page || 1,
                    last_page: res.data.brands?.last_page || 1,
                    per_page: res.data.brands?.per_page || 10,
                    total: res.data.brands?.total || 0,
                };
                // console.log('fetch brandlist', res.data.brands?.data);
            } finally {
                this.loading = false
            }
        },
        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                this.fetchBrands(page);
            }
        },
        async fetchActiveBrands() {

            this.loading = true

            try {
                const res = await api.get('/market/brands/list/all')

                this.activeBrands = res.data.brands || res.data.data;
                // console.log('brands list', res.data.brands)
                this.months = res.data.months || [];
                this.year = res.data.year || null;
                this.units = res.data.units || [];
                this.userTerritorys = res.data.user_territorys.territory_map || [];

                // console.log('fetch data  active brands', this.year)

                // console.log('fetch brandlist', this.activeBrands);
            } finally {
                this.loading = false
            }
        },

        async addBrand(payload) {
            try {
                const res = await api.post("/market/brands", payload);

                const newBrand = res.data.brand || res.data.data; // depends on your API response

                // Add new brand at the beginning of the array reactively
                this.brands.unshift(newBrand);

                toastr.success('Brand created successfully');

                // Optional: refetch first page only if needed for pagination consistency
                // await this.fetchBrands(1);
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create brand");
            }
        },


        async updateBrand(payload) {
            // console.log('Payload data:', payload);

            try {
                const res = await api.patch(`/market/brands/${payload.id}`, payload);

                const updatedBrand = res.data.brand || res.data.data; // depends on your API response

                // Update the brand in the local array
                const index = this.brands.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.brands.splice(index, 1, updatedBrand); // reactive replacement
                }

                // Optional: refetch first page if needed
                await this.fetchBrands(1);

                toastr.success('Brand updated successfully');
            } catch (err) {
                console.error('Update failed:', err);

                // Optional: show toast for error
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deleteBrand(id) {
            try {
                await api.delete(`/market/brands/${id}`);
                this.brands = this.brands.filter(t => t.id !== id);
                toastr.success(res.data.message)
            } catch (err) {
                console.error("Delete failed:", err);
            }
        },
    },
});
