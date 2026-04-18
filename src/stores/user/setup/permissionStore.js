import { defineStore } from "pinia";
import resourceService from "@/services/resourceService";
import toastr from "toastr";

export const usePermissionStore = defineStore("permission", {
    state: () => ({
        resources: [],
        selectedResource: null,
        loading: false,
        submitting: false,
        error: null,
        pagination: {
            current_page: 1,
            last_page: 1,
            per_page: 100,
            total: 0,
        },
    }),

    getters: {
        resourceList: (state) => state.resources,
        isLoading: (state) => state.loading,
        isSubmitting: (state) => state.submitting,
    },

    actions: {
        /**
         * Fetch all resources with pagination.
         */
        async fetchResources(page = 1) {
            this.loading = true;
            this.error = null;
            try {
                const params = {
                    PageNumber: page,
                    PageSize: this.pagination.per_page,
                };
                const res = await resourceService.getResources(params);

                this.resources = res.data.data.items || [];

                this.pagination = {
                    current_page: res.data.data.pageNumber || 1,
                    last_page: res.data.data.totalPages || 1,
                    per_page: res.data.data.pageSize || 10,
                    total: res.data.data.totalCount || 0,
                };
            } catch (err) {
                this.error = "Failed to load resources";
                console.error(err);
            } finally {
                this.loading = false;
            }
        },

        /**
         * Get single resource details.
         */
        async fetchResourceById(id) {
            this.loading = true;
            try {
                const res = await resourceService.getResourceById(id);
                this.selectedResource = res.data;
            } finally {
                this.loading = false;
            }
        },

        /**
         * Create a new resource.
         */
        async createResource(payload) {
            console.log("Creating resource with payload:", payload);
            this.submitting = true;
            try {
                const res = await resourceService.createResource(payload);
                toastr.success("Resource created successfully");
                await this.fetchResources(this.pagination.current_page);
                return res.data;
            } catch (err) {
                toastr.error(err.response?.data?.message || "Failed to create resource");
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        /**
         * Update an existing resource.
         */
        async updateResource(id, payload) {
            this.submitting = true;
            try {
                await resourceService.updateResource(id, payload);
                toastr.success("Resource updated successfully");
                await this.fetchResources(this.pagination.current_page);
            } catch (err) {
                toastr.error(err.response?.data?.message || "Update failed");
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        /**
         * Delete a resource.
         */
        async deleteResource(id) {
            this.loading = true;
            try {
                await resourceService.deleteResource(id);
                toastr.success("Resource deleted successfully");
                await this.fetchResources(this.pagination.current_page);
            } catch (err) {
                toastr.error(err.response?.data?.message || "Delete failed");
            } finally {
                this.loading = false;
            }
        },

        resetSelectedResource() {
            this.selectedResource = null;
        },

        // Helper for pagination transitions
        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                this.fetchResources(page);
            }
        },

        // Legacy compatibility alias (if any other views still use this)
        async fetchPermissions(page) {
            return this.fetchResources(page);
        }
    },
});
