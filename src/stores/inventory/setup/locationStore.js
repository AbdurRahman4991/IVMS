import { defineStore } from "pinia";
import api from "../../../plugins/axios"; // তোমার axios instance (baseURL, headers সহ)
import toastr from "toastr";

export const useLocationStore = defineStore("location", {
    state: () => ({
        locations: [],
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
        async fetchLocations(page = 1) {

            this.loading = true
            const params = {
                current_page: page,
                per_page: this.pagination.per_page,
            };
            try {
                const res = await api.get('/market/locations', { params })

                // console.log('fetch data companies', res)
                this.locations = res.data.locations?.data
                this.pagination = {
                    current_page: res.data.locations?.current_page || 1,
                    last_page: res.data.locations?.last_page || 1,
                    per_page: res.data.locations?.per_page || 10,
                    total: res.data.locations?.total || 0,
                };
                // console.log('fetch companyslist', res.data.companies?.data);
            } finally {
                this.loading = false
            }
        },
        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                this.fetchLocations(page);
            }
        },
       

        async addLocation(payload) {
            try {
                const res = await api.post("/market/locations", payload);

                const newLocation = res.data.location || res.data.data; // depends on your API response

                // Add new locations at the beginning of the array reactively
                this.locations.unshift(newLocation);

                toastr.success('locations created successfully');

                // Optional: refetch first page only if needed for pagination consistency
                // await this.fetchCompanies(1);
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create locations");
            }
        },


        async updateLocation(payload) {
            // console.log('Payload data:', payload);

            try {
                const res = await api.patch(`/market/locations/${payload.id}`, payload);

                const updatedLocation = res.data.location || res.data.data; // depends on your API response

                // Update the company in the local array
                const index = this.locations.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.locations.splice(index, 1, updatedLocation); // reactive replacement
                }

                // Optional: refetch first page if needed
                await this.fetchLocations(1);

                toastr.success('locations updated successfully');
            } catch (err) {
                console.error('Update failed:', err);

                // Optional: show toast for error
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deleteLocation(id) {
            try {
                await api.delete(`/market/locations/${id}`);
                this.locations = this.locations.filter(t => t.id !== id);
                toastr.success('Location Type deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
            }
        },
    },
});
