import { defineStore } from "pinia";
import resourceService from "@/services/resourceService";
import toastr from "toastr";

const extractItems = (response) => {
    const root = response?.data || {};
    const data = root?.data || root?.Data;

    if (Array.isArray(data?.items)) return data.items;
    if (Array.isArray(data?.Items)) return data.Items;
    if (Array.isArray(root?.items)) return root.items;
    if (Array.isArray(root?.Items)) return root.Items;
    if (Array.isArray(data)) return data;
    if (Array.isArray(root)) return root;

    return [];
};

const extractPagination = (response, fallbackPerPage = 100) => {
    const root = response?.data || {};
    const data = root?.data || root?.Data || {};

    return {
        current_page: data.pageNumber || data.PageNumber || root.pageNumber || root.PageNumber || 1,
        last_page: data.totalPages || data.TotalPages || root.totalPages || root.TotalPages || 1,
        per_page: data.pageSize || data.PageSize || root.pageSize || root.PageSize || fallbackPerPage,
        total: data.totalCount || data.TotalCount || root.totalCount || root.TotalCount || extractItems(response).length || 0,
    };
};

const defaultFilters = () => ({
    SearchTerm: "",
    SortColumn: "",
    SortDirection: "",
});

const cleanParams = (params = {}) => {
    return Object.fromEntries(
        Object.entries(params).filter(([, value]) => value !== "" && value !== null && value !== undefined)
    );
};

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
        filters: defaultFilters(),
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
                const params = cleanParams({
                    PageNumber: page,
                    PageSize: this.pagination.per_page,
                    ...this.filters,
                });

                const res = await resourceService.getResources(params);

                this.resources = extractItems(res);
                this.pagination = extractPagination(res, this.pagination.per_page);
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

        resetFilters() {
            Object.assign(this.filters, defaultFilters());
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
