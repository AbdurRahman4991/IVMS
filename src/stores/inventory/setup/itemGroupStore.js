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
                PageNumber: page,
                PageSize: this.pagination.per_page,
            };
            try {
                const res = await api.get('invitemgroups', { params })

                this.items_groups = res.data.data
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
                this.fetchItemGroups(page);
            }
        },
       

        async addItemGroup(payload) {
            try {
                const res = await api.post("invitemgroups", payload);

                const newItem = res.data.data;

                this.items_groups.unshift(newItem);

                toastr.success('Item Group created successfully');

                return newItem;
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create Item Group");
                throw err;
            }
        },


        async updateItemGroup(payload) {
            try {
                const res = await api.patch(`invitemgroups/${payload.id}`, payload);

                const updatedItemGroup = res.data.data;

                const index = this.items_groups.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.items_groups.splice(index, 1, updatedItemGroup);
                }

                toastr.success('Item Group updated successfully');
            } catch (err) {
                console.error('Update failed:', err);
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deleteItemGroup(id) {
            try {
                await api.delete(`invitemgroups/${id}`);
                this.items_groups = this.items_groups.filter(t => t.id !== id);
                toastr.success('Item Group deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
                toastr.error(err.response?.data?.message || 'Delete failed');
            }
        },
    },
});
