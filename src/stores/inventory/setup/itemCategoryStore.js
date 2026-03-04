import { defineStore } from "pinia";
import api from "../../../plugins/axios"; // তোমার axios instance (baseURL, headers সহ)
import toastr from "toastr";

export const useCategoryStore = defineStore("category", {
    state: () => ({
        categories: [],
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
        async fetchCategories(page = 1) {

            this.loading = true
            const params = {
                current_page: page,
                per_page: this.pagination.per_page,
            };
            try {
                const res = await api.get('/market/item-category', { params })

                // console.log('fetch data companies', res)
                this.categories = res.data.categories?.data
                this.pagination = {
                    current_page: res.data.categories?.current_page || 1,
                    last_page: res.data.categories?.last_page || 1,
                    per_page: res.data.categories?.per_page || 10,
                    total: res.data.categories?.total || 0,
                };
                // console.log('fetch companyslist', res.data.companies?.data);
            } finally {
                this.loading = false
            }
        },
        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                this.fetchCategories(page);
            }
        },
       

        async addCategory(payload) {
            try {
                const res = await api.post("/market/item-category", payload);

                const newCategory = res.data.item_category || res.data.data; // depends on your API response

                // Add new categories at the beginning of the array reactively
                this.categories.unshift(newCategory);

                toastr.success('categories created successfully');

                // Optional: refetch first page only if needed for pagination consistency
                // await this.fetchCompanies(1);
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create categories");
            }
        },


        async updateCategory(payload) {
            // console.log('Payload data:', payload);

            try {
                const res = await api.patch(`/market/item-category/${payload.id}`, payload);

                const updatedCategory = res.data.item_category || res.data.data; // depends on your API response

                // Update the company in the local array
                const index = this.categories.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.categories.splice(index, 1, updatedCategory); // reactive replacement
                }

                // Optional: refetch first page if needed
                await this.fetchCategories(1);

                toastr.success('item category updated successfully');
            } catch (err) {
                console.error('Update failed:', err);

                // Optional: show toast for error
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deleteCategory(id) {
            try {
                await api.delete(`/market/item-category/${id}`);
                this.categories = this.categories.filter(t => t.id !== id);
                toastr.success('item category deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
            }
        },
    },
});
