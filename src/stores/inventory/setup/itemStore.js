import { defineStore } from "pinia";
import api from "../../../plugins/axios"; // তোমার axios instance (baseURL, headers সহ)
import toastr from "toastr";

export const useItemStore = defineStore("item", {
    state: () => ({
        items: [],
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
        async fetchItems(page = 1) {

            this.loading = true
            const params = {
                PageNumber: page,
                PageSize: this.pagination.per_page,
            };
            try {
                const res = await api.get('invitems', { params })

                this.items = res.data.data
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
                this.fetchItems(page);
            }
        },
       

        async addItem(payload) {
            try {
                const res = await api.post("invitems", payload);

                const newItem = res.data.data;

                this.items.unshift(newItem);

                toastr.success('Item created successfully');

                return newItem;
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create Item");
                throw err;
            }
        },


        async updateItem(payload) {
            try {
                const res = await api.patch(`invitems/${payload.id}`, payload);

                const updatedItem = res.data.data;

                const index = this.items.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.items.splice(index, 1, updatedItem);
                }

                toastr.success('Item updated successfully');
            } catch (err) {
                console.error('Update failed:', err);
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deleteItem(id) {
            try {
                await api.delete(`invitems/${id}`);
                this.items = this.items.filter(t => t.id !== id);
                toastr.success('Item deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
                toastr.error(err.response?.data?.message || 'Delete failed');
            }
        },
    },
});
