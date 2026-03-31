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
                PageNumber: page,
                PageSize: this.pagination.per_page,
            };
            try {
                const res = await api.get('invracks', { params })

                this.racks = res.data.data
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
                this.fetchRacks(page);
            }
        },
       

        async addRack(payload) {
            try {
                const res = await api.post("invracks", payload);

                const newRack = res.data.data;

                this.racks.unshift(newRack);

                toastr.success('Rack created successfully');

                return newRack;
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create Rack");
                throw err;
            }
        },


        async updateRack(payload) {
            try {
                const res = await api.patch(`invracks/${payload.id}`, payload);

                const updatedRack = res.data.data;

                const index = this.racks.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.racks.splice(index, 1, updatedRack);
                }

                toastr.success('Rack updated successfully');
            } catch (err) {
                console.error('Update failed:', err);
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deleteRack(id) {
            try {
                await api.delete(`invracks/${id}`);
                this.racks = this.racks.filter(t => t.id !== id);
                toastr.success('Rack deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
                toastr.error(err.response?.data?.message || 'Delete failed');
            }
        },
    },
});
