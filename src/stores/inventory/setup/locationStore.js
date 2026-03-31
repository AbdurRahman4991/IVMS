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
                PageNumber: page,
                PageSize: this.pagination.per_page,
            };
            try {
                const res = await api.get('cmnlocations', { params })

                this.locations = res.data.data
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
                this.fetchLocations(page);
            }
        },
       

        async addLocation(payload) {
            try {
                const res = await api.post("cmnlocations", payload);

                const newLocation = res.data.data;

                this.locations.unshift(newLocation);

                toastr.success('Location created successfully');

                return newLocation;
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create Location");
                throw err;
            }
        },


        async updateLocation(payload) {
            try {
                const res = await api.patch(`cmnlocations/${payload.id}`, payload);

                const updatedLocation = res.data.data;

                const index = this.locations.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.locations.splice(index, 1, updatedLocation);
                }

                toastr.success('Location updated successfully');
            } catch (err) {
                console.error('Update failed:', err);
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deleteLocation(id) {
            try {
                await api.delete(`cmnlocations/${id}`);
                this.locations = this.locations.filter(t => t.id !== id);
                toastr.success('Location deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
                toastr.error(err.response?.data?.message || 'Delete failed');
            }
        },
    },
});
