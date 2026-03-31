import { defineStore } from "pinia";
import api from "../../../plugins/axios"; // তোমার axios instance (baseURL, headers সহ)
import toastr from "toastr";

export const useItemCategoryStore = defineStore("category", {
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
                PageNumber: page,
                PageSize: this.pagination.per_page,
            };
            try {
                const res = await api.get('itemcategories', { params })

                this.categories = res.data.data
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
                this.fetchCategories(page);
            }
        },
       

        async addCategory(payload) {
            try {
                const res = await api.post("itemcategories", payload);

                const newCategory = res.data.data;

                this.categories.unshift(newCategory);

                toastr.success('Category created successfully');

                return newCategory;
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create Category");
                throw err;
            }
        },


        async updateCategory(payload) {
            try {
                const res = await api.patch(`itemcategories/${payload.id}`, payload);

                const updatedCategory = res.data.data;

                const index = this.categories.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.categories.splice(index, 1, updatedCategory);
                }

                toastr.success('Category updated successfully');
            } catch (err) {
                console.error('Update failed:', err);
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deleteCategory(id) {
            try {
                await api.delete(`itemcategories/${id}`);
                this.categories = this.categories.filter(t => t.id !== id);
                toastr.success('Category deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
                toastr.error(err.response?.data?.message || 'Delete failed');
            }
        },
    },
});
