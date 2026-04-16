import { defineStore } from "pinia";
import moduleService from "@/services/moduleService";
import toastr from "toastr";

export const useModuleStore = defineStore("module", {
    state: () => ({
        modules: [],
        selectedModule: null,
        loading: false,
        submitting: false,
        error: null,
        pagination: {
            current_page: 1,
            last_page: 1,
            per_page: 10,
            total: 0,
        },
    }),

    getters: {
        moduleList: (state) => state.modules,
        isLoading: (state) => state.loading,
        isSubmitting: (state) => state.submitting,
    },

    actions: {
        /**
         * Fetch all modules with pagination.
         */
        async fetchModules(page = 1) {
            this.loading = true;
            this.error = null;
            try {
                const params = {
                    PageNumber: page,
                    PageSize: this.pagination.per_page,
                };
                const res = await moduleService.getModules(params);
                
                this.modules = res.data.items || [];
                this.pagination = {
                    current_page: res.data.pageNumber || 1,
                    last_page: res.data.totalPages || 1,
                    per_page: res.data.pageSize || 10,
                    total: res.data.totalCount || 0,
                };
            } catch (err) {
                this.error = "Failed to load modules";
                console.error(err);
            } finally {
                this.loading = false;
            }
        },

        /**
         * Get single module details.
         */
        async fetchModuleById(id) {
            this.loading = true;
            try {
                const res = await moduleService.getModuleById(id);
                this.selectedModule = res.data;
            } finally {
                this.loading = false;
            }
        },

        /**
         * Create a new module.
         */
        async createModule(payload) {
            this.submitting = true;
            try {
                const res = await moduleService.createModule(payload);
                toastr.success("Module created successfully");
                await this.fetchModules(this.pagination.current_page);
                return res.data;
            } catch (err) {
                toastr.error(err.response?.data?.message || "Failed to create module");
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        /**
         * Update an existing module.
         */
        async updateModule(id, payload) {
            this.submitting = true;
            try {
                await moduleService.updateModule(id, payload);
                toastr.success("Module updated successfully");
                await this.fetchModules(this.pagination.current_page);
            } catch (err) {
                toastr.error(err.response?.data?.message || "Update failed");
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        /**
         * Delete a module.
         */
        async deleteModule(id) {
            this.loading = true;
            try {
                await moduleService.deleteModule(id);
                toastr.success("Module deleted successfully");
                await this.fetchModules(this.pagination.current_page);
            } catch (err) {
                toastr.error(err.response?.data?.message || "Delete failed");
            } finally {
                this.loading = false;
            }
        },

        resetSelectedModule() {
            this.selectedModule = null;
        }
    },
});
