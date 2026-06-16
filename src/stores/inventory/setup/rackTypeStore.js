import { defineStore } from "pinia";
import api from "../../../plugins/axios";
import toastr from "toastr";
import { getApiErrorMessage, getApiValidationErrors } from "@/utils/errorHandler";

const getDefaultFilters = () => ({
    SearchTerm: "",
    SortColumn: "name",
    SortDirection: "asc",
});

const buildFilterParams = (filters = {}) => {
    const params = {};
    Object.entries(filters).forEach(([key, value]) => {
        const isEmptyString = typeof value === "string" && value.trim() === "";
        const isNullish = value === null || value === undefined;
        if (!isEmptyString && !isNullish) {
            params[key] = value;
        }
    });

    if (params.SortDirection) {
        params.SortDirection = String(params.SortDirection).toLowerCase();
    }

    return params;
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

export const useRackTypeStore = defineStore("rackType", {
    state: () => ({
        rackTypes: [],
        selectedRackType: null,
        loading: false,
        error: null,
        errors: {},
        pagination: {
            current_page: 1,
            last_page: 1,
            per_page: 100,
            total: 0,
        },
        filters: getDefaultFilters(),
    }),

    actions: {
        async fetchRackTypes(page = 1) {
            this.loading = true;
            this.error = null;

            const params = {
                PageNumber: page,
                PageSize: this.pagination.per_page,
                ...buildFilterParams(this.filters),
            };

            try {
                const res = await api.get("inv-rack-types", { params });
                this.rackTypes = extractItems(res);
                this.pagination = extractPagination(res, this.pagination.per_page);
            } catch (err) {
                this.error = getApiErrorMessage(err, "Failed to load Rack Types");
                toastr.error(this.error);
                throw err;
            } finally {
                this.loading = false;
            }
        },

        async fetchRackType(id) {
            this.loading = true;
            this.error = null;

            try {
                const res = await api.get(`inv-rack-types/${id}`);
                this.selectedRackType = res.data?.data || res.data?.Data || res.data;
                return this.selectedRackType;
            } catch (err) {
                this.error = getApiErrorMessage(err, "Failed to load Rack Type");
                toastr.error(this.error);
                throw err;
            } finally {
                this.loading = false;
            }
        },

        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                this.fetchRackTypes(page);
            }
        },

        async addRackType(payload) {
            this.errors = {};
            try {
                const res = await api.post("inv-rack-types", payload);
                const newRackType = res.data?.data || res.data?.Data || res.data;

                this.rackTypes.unshift(newRackType);
                toastr.success("Rack Type created successfully");

                return newRackType;
            } catch (err) {
                console.error("Add failed:", err);
                this.errors = getApiValidationErrors(err) || {};
                this.error = getApiErrorMessage(err, "Failed to create Rack Type");
                throw err;
            }
        },

        async updateRackType(payload) {
            this.errors = {};
            try {
                const res = await api.patch(`inv-rack-types/${payload.id}`, payload);
                const updatedRackType = res.data?.data || res.data?.Data || res.data;

                const index = this.rackTypes.findIndex((item) => item.id === payload.id);
                if (index !== -1) {
                    this.rackTypes.splice(index, 1, updatedRackType);
                }

                toastr.success("Rack Type updated successfully");
            } catch (err) {
                console.error("Update failed:", err);
                this.errors = getApiValidationErrors(err) || {};
                this.error = getApiErrorMessage(err, "Update failed");
                throw err;
            }
        },

        async deleteRackType(id) {
            try {
                await api.delete(`inv-rack-types/${id}`);
                this.rackTypes = this.rackTypes.filter((item) => item.id !== id);
                toastr.success("Rack Type deleted successfully");
            } catch (err) {
                console.error("Delete failed:", err);
                toastr.error(getApiErrorMessage(err, "Delete failed"));
                throw err;
            }
        },

        resetFilters() {
            this.filters = getDefaultFilters();
        },
    },
});
