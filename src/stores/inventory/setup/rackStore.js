import { defineStore } from "pinia";
import api from "../../../plugins/axios"; // তোমার axios instance (baseURL, headers সহ)
import toastr from "toastr";

export const useRackStore = defineStore("rack", {
    state: () => ({
        racks: [],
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
        async fetchRacks(page = 1) {

            this.loading = true
            const params = {
                current_page: page,
                per_page: this.pagination.per_page,
            };
            try {
                const res = await api.get('/market/racks', { params })

                // console.log('fetch data companies', res)
                this.racks = res.data.racks?.data
                this.pagination = {
                    current_page: res.data.racks?.current_page || 1,
                    last_page: res.data.racks?.last_page || 1,
                    per_page: res.data.racks?.per_page || 10,
                    total: res.data.racks?.total || 0,
                };
                // console.log('fetch companyslist', res.data.companies?.data);
            } finally {
                this.loading = false
            }
        },
        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                this.fetchRacks(page);
            }
        },
       

        async addRack(payload) {
            try {
                const res = await api.post("/market/racks", payload);

                const newRack = res.data.rack || res.data.data; // depends on your API response

                // Add new racks at the beginning of the array reactively
                this.racks.unshift(newRack);

                toastr.success('racks created successfully');

                // Optional: refetch first page only if needed for pagination consistency
                // await this.fetchCompanies(1);
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create racks");
            }
        },


        async updateRack(payload) {
            // console.log('Payload data:', payload);

            try {
                const res = await api.patch(`/market/racks/${payload.id}`, payload);

                const updatedRack = res.data.rack || res.data.data; // depends on your API response

                // Update the company in the local array
                const index = this.racks.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.racks.splice(index, 1, updatedRack); // reactive replacement
                }

                // Optional: refetch first page if needed
                await this.fetchRacks(1);

                toastr.success('racks updated successfully');
            } catch (err) {
                console.error('Update failed:', err);

                // Optional: show toast for error
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deleteRack(id) {
            try {
                await api.delete(`/market/racks/${id}`);
                this.racks = this.racks.filter(t => t.id !== id);
                toastr.success('Rack  deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
            }
        },
    },
});
