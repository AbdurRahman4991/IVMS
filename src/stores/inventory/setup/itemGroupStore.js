import { defineStore } from "pinia";
import api from "../../../plugins/axios"; // তোমার axios instance (baseURL, headers সহ)
import toastr from "toastr";

export const useItemGroupStore = defineStore("itemGroup", {
    state: () => ({
        items_groups: [],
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
        async fetchItemGroups(page = 1) {

            this.loading = true
            const params = {
                current_page: page,
                per_page: this.pagination.per_page,
            };
            try {
                const res = await api.get('/market/item-groups', { params })

                // console.log('fetch data companies', res)
                this.items_groups = res.data.items_groups?.data
                this.pagination = {
                    current_page: res.data.items_groups?.current_page || 1,
                    last_page: res.data.items_groups?.last_page || 1,
                    per_page: res.data.items_groups?.per_page || 10,
                    total: res.data.items_groups?.total || 0,
                };
                // console.log('fetch companyslist', res.data.companies?.data);
            } finally {
                this.loading = false
            }
        },
        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                this.fetchItemGroups(page);
            }
        },
       

        async addItemGroup(payload) {
            try {
                const res = await api.post("/market/item-group", payload);

                const newItem = res.data.item || res.data.data; // depends on your API response

                // Add new items_groups at the beginning of the array reactively
                this.items_groups.unshift(newItem);

                toastr.success('items_groups created successfully');

                // Optional: refetch first page only if needed for pagination consistency
                // await this.fetchCompanies(1);
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create items_groups");
            }
        },


        async updateItemGroup(payload) {
            // console.log('Payload data:', payload);

            try {
                const res = await api.patch(`/market/item-group/${payload.id}`, payload);

                const updatedItemGroup = res.data.item_group || res.data.data; // depends on your API response

                // Update the company in the local array
                const index = this.items_groups.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.items_groups.splice(index, 1, updatedItemGroup); // reactive replacement
                }

                // Optional: refetch first page if needed
                await this.fetchItemGroups(1);

                toastr.success('item groups updated successfully');
            } catch (err) {
                console.error('Update failed:', err);

                // Optional: show toast for error
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deleteItemGroup(id) {
            try {
                await api.delete(`/market/item-group/${id}`);
                this.items_groups = this.items_groups.filter(t => t.id !== id);
                toastr.success('item group deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
            }
        },
    },
});
