import { defineStore } from "pinia";
import api from "../../../plugins/axios"; // তোমার axios instance (baseURL, headers সহ)
import toastr from "toastr";

export const useItemUnitStore = defineStore("itemUnit", {
    state: () => ({
        items_units: [],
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
        async fetchItemUnits(page = 1) {

            this.loading = true
            const params = {
                current_page: page,
                per_page: this.pagination.per_page,
            };
            try {
                const res = await api.get('/market/item-units', { params })

                // console.log('fetch data companies', res)
                this.items_units = res.data.items_units?.data
                this.pagination = {
                    current_page: res.data.items_units?.current_page || 1,
                    last_page: res.data.items_units?.last_page || 1,
                    per_page: res.data.items_units?.per_page || 10,
                    total: res.data.items_units?.total || 0,
                };
                // console.log('fetch companyslist', res.data.companies?.data);
            } finally {
                this.loading = false
            }
        },
        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                this.fetchItemUnits(page);
            }
        },
       

        async addItemUom(payload) {
            try {
                const res = await api.post("/market/item-unit", payload);

                const newItemUnit = res.data.item_unit || res.data.data; // depends on your API response

                // Add new items_units at the beginning of the array reactively
                this.items_units.unshift(newItemUnit);

                toastr.success('items_units created successfully');

                // Optional: refetch first page only if needed for pagination consistency
                // await this.fetchCompanies(1);
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create items_units");
            }
        },


        async updateItemUom(payload) {
            // console.log('Payload data:', payload);

            try {
                const res = await api.patch(`/market/item-unit/${payload.id}`, payload);

                const updatedItemGroup = res.data.item_group || res.data.data; // depends on your API response

                // Update the company in the local array
                const index = this.items_units.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.items_units.splice(index, 1, updatedItemGroup); // reactive replacement
                }

                // Optional: refetch first page if needed
                await this.fetchItemUnits(1);

                toastr.success('item groups updated successfully');
            } catch (err) {
                console.error('Update failed:', err);

                // Optional: show toast for error
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deleteItemUom(id) {
            try {
                await api.delete(`/market/item-unit/${id}`);
                this.items_units = this.items_units.filter(t => t.id !== id);
                toastr.success('item group deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
            }
        },
    },
});
