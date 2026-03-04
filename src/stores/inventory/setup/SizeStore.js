import { defineStore } from "pinia";
import api from "../../../plugins/axios"; // তোমার axios instance (baseURL, headers সহ)
import toastr from "toastr";

export const useSizeStore = defineStore("size", {
    state: () => ({
        sizes: [],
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
        async fetchSizes(page = 1) {

            this.loading = true
            const params = {
                current_page: page,
                per_page: this.pagination.per_page,
            };
            try {
                const res = await api.get('/market/sizes', { params })

                // console.log('fetch data companies', res)
                this.sizes = res.data.sizes?.data
                this.pagination = {
                    current_page: res.data.sizes?.current_page || 1,
                    last_page: res.data.sizes?.last_page || 1,
                    per_page: res.data.sizes?.per_page || 10,
                    total: res.data.sizes?.total || 0,
                };
                // console.log('fetch companyslist', res.data.companies?.data);
            } finally {
                this.loading = false
            }
        },
        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                this.fetchSizes(page);
            }
        },
       

        async addSize(payload) {
            try {
                const res = await api.post("/market/size", payload);

                const newSize = res.data.size || res.data.data; // depends on your API response

                // Add new sizes at the beginning of the array reactively
                this.sizes.unshift(newSize);

                toastr.success('sizes created successfully');

                // Optional: refetch first page only if needed for pagination consistency
                // await this.fetchCompanies(1);
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create sizes");
            }
        },


        async updateSize(payload) {
            // console.log('Payload data:', payload);

            try {
                const res = await api.patch(`/market/size/${payload.id}`, payload);

                const updatedSize = res.data.size || res.data.data; // depends on your API response

                // Update the company in the local array
                const index = this.sizes.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.sizes.splice(index, 1, updatedSize); // reactive replacement
                }

                // Optional: refetch first page if needed
                await this.fetchSizes(1);

                toastr.success('Size updated successfully');
            } catch (err) {
                console.error('Update failed:', err);

                // Optional: show toast for error
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deleteSize(id) {
            try {
                await api.delete(`/market/size/${id}`);
                this.sizes = this.sizes.filter(t => t.id !== id);
                toastr.success('Size deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
            }
        },
    },
});
