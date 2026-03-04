import { defineStore } from "pinia";
import api from "../../../plugins/axios"; // তোমার axios instance (baseURL, headers সহ)
import toastr from "toastr";

export const useColorStore = defineStore("color", {
    state: () => ({
        colors: [],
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
        async fetchColors(page = 1) {

            this.loading = true
            const params = {
                current_page: page,
                per_page: this.pagination.per_page,
            };
            try {
                const res = await api.get('/market/colors', { params })

                // console.log('fetch data companies', res)
                this.colors = res.data.colors?.data
                this.pagination = {
                    current_page: res.data.colors?.current_page || 1,
                    last_page: res.data.colors?.last_page || 1,
                    per_page: res.data.colors?.per_page || 10,
                    total: res.data.colors?.total || 0,
                };
                // console.log('fetch companyslist', res.data.companies?.data);
            } finally {
                this.loading = false
            }
        },
        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                this.fetchColors(page);
            }
        },
       

        async addColor(payload) {
            try {
                const res = await api.post("/market/color", payload);

                const newColor = res.data.color || res.data.data; // depends on your API response

                // Add new Colors at the beginning of the array reactively
                this.Colors.unshift(newColor);

                toastr.success('Colors created successfully');

                // Optional: refetch first page only if needed for pagination consistency
                // await this.fetchCompanies(1);
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create Colors");
            }
        },


        async updateColor(payload) {
            // console.log('Payload data:', payload);

            try {
                const res = await api.patch(`/market/color/${payload.id}`, payload);

                const updatedColor = res.data.Color || res.data.data; // depends on your API response

                // Update the company in the local array
                const index = this.colors.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.Colors.splice(index, 1, updatedColor); // reactive replacement
                }

                // Optional: refetch first page if needed
                await this.fetchColors(1);

                toastr.success('Color updated successfully');
            } catch (err) {
                console.error('Update failed:', err);

                // Optional: show toast for error
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deleteColor(id) {
            try {
                await api.delete(`/market/Color/${id}`);
                this.Colors = this.Colors.filter(t => t.id !== id);
                toastr.success('Color deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
            }
        },
    },
});
