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
                current_page: page,
                per_page: this.pagination.per_page,
            };
            try {
                const res = await api.get('/market/models', { params })

                // console.log('fetch data companies', res)
                this.models = res.data.models?.data
                this.pagination = {
                    current_page: res.data.models?.current_page || 1,
                    last_page: res.data.models?.last_page || 1,
                    per_page: res.data.models?.per_page || 10,
                    total: res.data.models?.total || 0,
                };
                // console.log('fetch companyslist', res.data.companies?.data);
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
                const res = await api.post("/market/model", payload);

                const newModel = res.data.model || res.data.data; // depends on your API response

                // Add new Models at the beginning of the array reactively
                this.models.unshift(newModel);

                toastr.success('Model created successfully');

                // Optional: refetch first page only if needed for pagination consistency
                // await this.fetchCompanies(1);
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create Models");
            }
        },


        async updateModel(payload) {
            // console.log('Payload data:', payload);

            try {
                const res = await api.patch(`/market/model/${payload.id}`, payload);

                const updatedColor = res.data.model || res.data.data; // depends on your API response

                // Update the company in the local array
                const index = this.Models.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.Models.splice(index, 1, updatedColor); // reactive replacement
                }

                // Optional: refetch first page if needed
                await this.fetchModels(1);

                toastr.success('Model updated successfully');
            } catch (err) {
                console.error('Update failed:', err);

                // Optional: show toast for error
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deleteModel(id) {
            try {
                await api.delete(`/market/model/${id}`);
                this.models = this.models.filter(t => t.id !== id);
                toastr.success('Model deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
            }
        },
    },
});
