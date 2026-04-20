import { defineStore } from "pinia";
import api from "../../../plugins/axios";
import toastr from "toastr";

const getDefaultFilters = () => ({
    SearchTerm: "",
    SortColumn: "",
    SortDirection: "",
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

export const useWarehouseTypeStore = defineStore("warehouseType", {
    state: () => ({
        warehouseTypes: [],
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
        async fetchWarehouseTypes(page = 1) {
            this.loading = true;
            this.error = null;

            const params = {
                PageNumber: page,
                PageSize: this.pagination.per_page,
                ...buildFilterParams(this.filters),
            };

            try {
                const res = await api.get("inv-ware-house-types", { params });
                this.warehouseTypes = extractItems(res);
                this.pagination = extractPagination(res, this.pagination.per_page);
            } catch (err) {
                this.error = "Failed to load warehouse types";
                toastr.error(err.response?.data?.message || "Failed to load Warehouse Types");
                throw err;
            } finally {
                this.loading = false;
            }
        },

        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                this.fetchWarehouseTypes(page);
            }
        },

        async addWarehouseType(payload) {
            this.errors = {};
            try {
                const res = await api.post("inv-ware-house-types", payload);
                const newWarehouseType = res.data?.data || res.data?.Data || res.data;

                this.warehouseTypes.unshift(newWarehouseType);
                toastr.success("Warehouse Type created successfully");

                return newWarehouseType;
            } catch (err) {
                console.error("Add failed:", err);
                this.errors = err.response?.data?.errors || {};
                toastr.error(err.response?.data?.message || "Failed to create Warehouse Type");
                throw err;
            }
        },

        async updateWarehouseType(payload) {
            this.errors = {};
            try {
                const res = await api.patch(`inv-ware-house-types/${payload.id}`, payload);
                const updatedWarehouseType = res.data?.data || res.data?.Data || res.data;

                const index = this.warehouseTypes.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.warehouseTypes.splice(index, 1, updatedWarehouseType);
                }

                toastr.success("Warehouse Type updated successfully");
            } catch (err) {
                console.error("Update failed:", err);
                this.errors = err.response?.data?.errors || {};
                toastr.error(err.response?.data?.message || "Update failed");
                throw err;
            }
        },

        async deleteWarehouseType(id) {
            try {
                await api.delete(`inv-ware-house-types/${id}`);
                this.warehouseTypes = this.warehouseTypes.filter(t => t.id !== id);
                toastr.success("Warehouse Type deleted successfully");
            } catch (err) {
                console.error("Delete failed:", err);
                toastr.error(err.response?.data?.message || "Delete failed");
                throw err;
            }
        },

        resetFilters() {
            this.filters = getDefaultFilters();
        },
    },
});
