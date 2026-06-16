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

export const useRackStore = defineStore("rack", {
    state: () => ({
        racks: [],
        warehouses: [],
        rackTypes: [],
        loading: false,
        dropdownLoading: false,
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
        async fetchRacks(page = 1) {
            this.loading = true;
            this.error = null;

            const params = {
                PageNumber: page,
                PageSize: this.pagination.per_page,
                ...buildFilterParams(this.filters),
            };

            try {
                const res = await api.get("inv-racks", { params });
                this.racks = extractItems(res);
                this.pagination = extractPagination(res, this.pagination.per_page);
            } catch (err) {
                this.error = getApiErrorMessage(err, "Failed to load Racks");
                toastr.error(this.error);
                throw err;
            } finally {
                this.loading = false;
            }
        },

        async fetchRack(id) {
            this.loading = true;
            this.error = null;

            try {
                const res = await api.get(`inv-racks/${id}`);
                return res.data?.data || res.data?.Data || res.data;
            } catch (err) {
                this.error = getApiErrorMessage(err, "Failed to load Rack");
                toastr.error(this.error);
                throw err;
            } finally {
                this.loading = false;
            }
        },

        async fetchRacksByWarehouse(warehouseId) {
            this.loading = true;
            this.error = null;

            try {
                const res = await api.get(`inv-racks/by-warehouse/${warehouseId}`);
                this.racks = extractItems(res);
                return this.racks;
            } catch (err) {
                this.racks = [];
                this.error = getApiErrorMessage(err, "Failed to load Warehouse Racks");
                toastr.error(this.error);
                throw err;
            } finally {
                this.loading = false;
            }
        },

        async fetchWarehouses() {
            this.dropdownLoading = true;
            try {
                const res = await api.get("inv-warehouses", {
                    params: { PageNumber: 1, PageSize: 1000 },
                });
                this.warehouses = extractItems(res);
            } catch (err) {
                console.error("Fetch warehouses failed:", err);
                toastr.error(getApiErrorMessage(err, "Failed to load Warehouses"));
            } finally {
                this.dropdownLoading = false;
            }
        },

        async fetchRackTypes() {
            this.dropdownLoading = true;
            try {
                const res = await api.get("inv-rack-types", {
                    params: { PageNumber: 1, PageSize: 1000 },
                });
                this.rackTypes = extractItems(res);
            } catch (err) {
                console.error("Fetch rack types failed:", err);
            } finally {
                this.dropdownLoading = false;
            }
        },

        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                this.fetchRacks(page);
            }
        },

        async addRack(payload) {
            this.errors = {};
            try {
                const res = await api.post("inv-racks", payload);
                const newRack = res.data?.data || res.data?.Data || res.data;

                this.racks.unshift(newRack);
                toastr.success("Rack created successfully");

                return newRack;
            } catch (err) {
                console.error("Add failed:", err);
                this.errors = getApiValidationErrors(err) || {};
                this.error = getApiErrorMessage(err, "Failed to create Rack");
                throw err;
            }
        },

        async updateRack(payload) {
            this.errors = {};
            try {
                const res = await api.patch(`inv-racks/${payload.id}`, payload);
                const updatedRack = res.data?.data || res.data?.Data || res.data;

                const index = this.racks.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.racks.splice(index, 1, updatedRack);
                }

                toastr.success("Rack updated successfully");
            } catch (err) {
                console.error("Update failed:", err);
                this.errors = getApiValidationErrors(err) || {};
                this.error = getApiErrorMessage(err, "Update failed");
                throw err;
            }
        },

        async deleteRack(id) {
            try {
                await api.delete(`inv-racks/${id}`);
                this.racks = this.racks.filter(t => t.id !== id);
                toastr.success("Rack deleted successfully");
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
