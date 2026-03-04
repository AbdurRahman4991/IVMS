import { defineStore } from "pinia";
import api from "../../../plugins/axios"; // তোমার axios instance (baseURL, headers সহ)
import toastr from "toastr";

export const useStyleStore = defineStore("size", {
    state: () => ({
        styles: [],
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
        async fetchStyles(page = 1) {

            this.loading = true
            const params = {
                current_page: page,
                per_page: this.pagination.per_page,
            };
            try {
                const res = await api.get('/market/styles', { params })

                // console.log('fetch data companies', res)
                this.styles = res.data.styles?.data
                this.pagination = {
                    current_page: res.data.styles?.current_page || 1,
                    last_page: res.data.styles?.last_page || 1,
                    per_page: res.data.styles?.per_page || 10,
                    total: res.data.styles?.total || 0,
                };
                // console.log('fetch companyslist', res.data.companies?.data);
            } finally {
                this.loading = false
            }
        },
        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                this.fetchStyles(page);
            }
        },
       

        async addStyle(payload) {
            try {
                const res = await api.post("/market/style", payload);

                const newStyle = res.data.style || res.data.data; // depends on your API response

                // Add new styles at the beginning of the array reactively
                this.styles.unshift(newStyle);

                toastr.success('styles created successfully');

                // Optional: refetch first page only if needed for pagination consistency
                // await this.fetchCompanies(1);
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create styles");
            }
        },


        async updateStyle(payload) {
            // console.log('Payload data:', payload);

            try {
                const res = await api.patch(`/market/style/${payload.id}`, payload);

                const updatedStyle = res.data.style || res.data.data; // depends on your API response

                // Update the company in the local array
                const index = this.styles.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.styles.splice(index, 1, updatedStyle); // reactive replacement
                }

                // Optional: refetch first page if needed
                await this.fetchStyles(1);

                toastr.success('Style updated successfully');
            } catch (err) {
                console.error('Update failed:', err);

                // Optional: show toast for error
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deleteStyle(id) {
            try {
                await api.delete(`/market/style/${id}`);
                this.styles = this.styles.filter(t => t.id !== id);
                toastr.success('Style deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
            }
        },
    },
});
