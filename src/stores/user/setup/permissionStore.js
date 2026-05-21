import { defineStore } from "pinia";
import resourceService from "@/services/resourceService";
import toastr from "toastr";

const normalizeValidationErrors = (backendErrors) => {
    if (!backendErrors || typeof backendErrors !== "object") {
        return {};
    }
    return Object.entries(backendErrors).reduce((acc, [key, value]) => {
        let normalizedKey = key;
        if (key) {
            // Explicitly handle PascalCase fields used on the backend
            if (key.toLowerCase() === "rresourcename") {
                normalizedKey = "rResourceName";
            } else if (key.toLowerCase() === "rdisplayname") {
                normalizedKey = "rDisplayName";
            } else if (key.toLowerCase() === "rmid") {
                normalizedKey = "rmId";
            } else if (key.toLowerCase() === "rstatus") {
                normalizedKey = "rStatus";
            } else if (key.toLowerCase() === "rtag") {
                normalizedKey = "rTag";
            } else {
                normalizedKey = key.charAt(0).toLowerCase() + key.slice(1);
            }
        }
        acc[normalizedKey] = Array.isArray(value) ? value[0] : value;
        return acc;
    }, {});
};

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
    rStatus: null,
    SortColumn: "rId",
    SortDirection: "desc",
});

const cleanParams = (params = {}) => {
    return Object.fromEntries(
        Object.entries(params).filter(([, value]) => value !== "" && value !== null && value !== undefined)
    );
};

const getResourceSortValue = (resource = {}, key = "rId") => {
    const pascalKey = key.charAt(0).toUpperCase() + key.slice(1);
    return resource[key] ?? resource[pascalKey] ?? resource.id ?? resource.Id ?? "";
};

const sortResources = (resources = [], sortColumn = "rId", sortDirection = "desc") => {
    const column = sortColumn || "rId";
    const direction = String(sortDirection || "desc").toLowerCase();

    return [...resources].sort((a, b) => {
        const result = String(getResourceSortValue(a, column) ?? "").localeCompare(
            String(getResourceSortValue(b, column) ?? ""),
            undefined,
            { numeric: true, sensitivity: "base" }
        );

        return direction === "desc" ? -result : result;
    });
};

export const usePermissionStore = defineStore("permission", {
    state: () => ({
        resources: [],
        selectedResource: null,
        loading: false,
        submitting: false,
        error: null,
        errors: {},
        pagination: {
            current_page: 1,
            last_page: 1,
            per_page: 100,
            total: 0,
        },
        filters: defaultFilters(),
    }),

    actions: {
        clearErrors() {
            this.errors = {};
            this.error = null;
        },

        setErrors(backendErrors) {
            this.errors = normalizeValidationErrors(backendErrors);
        },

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

                this.resources = sortResources(extractItems(res), this.filters.SortColumn, this.filters.SortDirection);
                this.pagination = extractPagination(res, this.pagination.per_page);
            } catch (err) {
                this.error = err.response?.data?.message || "Failed to load resources";
                console.error(err);
                toastr.error(this.error);
            } finally {
                this.loading = false;
            }
        },

        async createResource(payload) {
            this.submitting = true;
            this.clearErrors();
            try {
                const res = await resourceService.createResource(payload);
                toastr.success("Resource created successfully");
                await this.fetchResources(1);
                return res.data;
            } catch (err) {
                if (err.response?.status === 400 || err.response?.status === 422) {
                    this.setErrors(err.response.data.validationErrors || err.response.data.errors);
                }
                this.error = err.response?.data?.message || "Failed to create resource";
                toastr.error(this.error);
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        async updateResource(id, payload) {
            this.submitting = true;
            this.clearErrors();
            try {
                await resourceService.updateResource(id, payload);
                toastr.success("Resource updated successfully");
                await this.fetchResources(this.pagination.current_page);
            } catch (err) {
                if (err.response?.status === 400 || err.response?.status === 422) {
                    this.setErrors(err.response.data.validationErrors || err.response.data.errors);
                }
                this.error = err.response?.data?.message || "Update failed";
                toastr.error(this.error);
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        async deleteResource(id) {
            this.loading = true;
            try {
                await resourceService.deleteResource(id);
                toastr.success("Resource deleted successfully");
                await this.fetchResources(this.pagination.current_page);
            } catch (err) {
                this.error = err.response?.data?.message || "Delete failed";
                toastr.error(this.error);
            } finally {
                this.loading = false;
            }
        },

        resetFilters() {
            Object.assign(this.filters, defaultFilters());
        },

        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                this.fetchResources(page);
            }
        },
    },
});
