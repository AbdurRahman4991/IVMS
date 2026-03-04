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
                current_page: page,
                per_page: this.pagination.per_page,
            };
            try {
                const res = await api.get('/market/items', { params })

                // console.log('fetch data companies', res)
                this.items = res.data.items?.data
                this.pagination = {
                    current_page: res.data.items?.current_page || 1,
                    last_page: res.data.items?.last_page || 1,
                    per_page: res.data.items?.per_page || 10,
                    total: res.data.items?.total || 0,
                };
                // console.log('fetch companyslist', res.data.companies?.data);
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
                const res = await api.post("/market/item", payload);

                const newItem = res.data.item || res.data.data; // depends on your API response

                // Add new items at the beginning of the array reactively
                this.items.unshift(newItem);

                toastr.success('items created successfully');

                // Optional: refetch first page only if needed for pagination consistency
                // await this.fetchCompanies(1);
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create items");
            }
        },


        async updateItem(payload) {
            // console.log('Payload data:', payload);

            try {
                const res = await api.patch(`/market/item/${payload.id}`, payload);

                const updatedItem = res.data.item || res.data.data; // depends on your API response

                // Update the company in the local array
                const index = this.items.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.items.splice(index, 1, updatedItem); // reactive replacement
                }

                // Optional: refetch first page if needed
                await this.fetchItems(1);

                toastr.success('items updated successfully');
            } catch (err) {
                console.error('Update failed:', err);

                // Optional: show toast for error
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deleteItem(id) {
            try {
                await api.delete(`/market/item/${id}`);
                this.items = this.items.filter(t => t.id !== id);
                toastr.success('item deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
            }
        },
    },
});
