import { defineStore } from "pinia";
import api from "../../../plugins/axios"; // তোমার axios instance (baseURL, headers সহ)
import toastr from "toastr";

export const useModelStore = defineStore("model", {
    state: () => ({
        models: [],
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
        async fetchModels(page = 1) {

            this.loading = true
            const params = {
                PageNumber: page,
                PageSize: this.pagination.per_page,
            };
            try {
                const res = await api.get('invitemmodels', { params })

                this.models = res.data.data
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
                this.fetchModels(page);
            }
        },
       

        async addModel(payload) {
            try {
                const res = await api.post("invitemmodels", payload);

                const newModel = res.data.data;

                this.models.unshift(newModel);

                toastr.success('Model created successfully');

                return newModel;
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create Model");
                throw err;
            }
        },


        async updateModel(payload) {
            try {
                const res = await api.patch(`invitemmodels/${payload.id}`, payload);

                const updatedModel = res.data.data;

                const index = this.models.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.models.splice(index, 1, updatedModel);
                }

                toastr.success('Model updated successfully');
            } catch (err) {
                console.error('Update failed:', err);
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deleteModel(id) {
            try {
                await api.delete(`invitemmodels/${id}`);
                this.models = this.models.filter(t => t.id !== id);
                toastr.success('Model deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
                toastr.error(err.response?.data?.message || 'Delete failed');
            }
        },
    },
});
