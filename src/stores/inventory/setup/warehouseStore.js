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

const cleanPayload = (payload = {}) => {
    const data = {};
    Object.entries(payload).forEach(([key, value]) => {
        const isEmptyString = typeof value === "string" && value.trim() === "";
        const isNullish = value === null || value === undefined;
        if (!isEmptyString && !isNullish) {
            data[key] = value;
        }
    });

    return data;
};

export const useWarehouseStore = defineStore("warehouse", {
    state: () => ({
        warehouses: [],
        warehouseTypesForDropdown: [],
        locations: [],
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
        async fetchWarehouses(page = 1) {
            this.loading = true;
            this.error = null;

            const params = {
                PageNumber: page,
                PageSize: this.pagination.per_page,
                ...buildFilterParams(this.filters),
            };

            try {
                const res = await api.get("api/v1/inv-warehouses", { params });
                this.warehouses = extractItems(res);
                this.pagination = extractPagination(res, this.pagination.per_page);
            } catch (err) {
                this.error = "Failed to load warehouses";
                toastr.error(err.response?.data?.message || "Failed to load Warehouses");
                throw err;
            } finally {
                this.loading = false;
            }
        },

        async fetchWarehouse(id) {
            this.loading = true;
            this.error = null;

            try {
                const res = await api.get(`api/v1/inv-warehouses/${id}`);
                return res.data?.data || res.data?.Data || res.data;
            } catch (err) {
                this.error = "Failed to load warehouse";
                toastr.error(err.response?.data?.message || "Failed to load Warehouse");
                throw err;
            } finally {
                this.loading = false;
            }
        },

        async fetchWarehouseTypes() {
            this.dropdownLoading = true;
            try {
                const res = await api.get("inv-ware-house-types", {
                    params: { PageNumber: 1, PageSize: 1000 },
                });
                this.warehouseTypesForDropdown = extractItems(res);
            } catch (err) {
                console.error("Fetch warehouse types failed:", err);
                toastr.error(err.response?.data?.message || "Failed to load Warehouse Types");
            } finally {
                this.dropdownLoading = false;
            }
        },

        async fetchLocations() {
            this.dropdownLoading = true;
            try {
                const res = await api.get("cmn-locations", {
                    params: { PageNumber: 1, PageSize: 1000 },
                });
                this.locations = extractItems(res);
            } catch (err) {
                console.error("Fetch locations failed:", err);
                toastr.error(err.response?.data?.message || "Failed to load Locations");
            } finally {
                this.dropdownLoading = false;
            }
        },

        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                this.fetchWarehouses(page);
            }
        },

        async addWarehouse(payload) {
            this.errors = {};
            try {
                const res = await api.post("api/v1/inv-warehouses", cleanPayload(payload));
                const newWarehouse = res.data?.data || res.data?.Data || res.data;

                this.warehouses.unshift(newWarehouse);
                toastr.success("Warehouse created successfully");

                return newWarehouse;
            } catch (err) {
                console.error("Add failed:", err);
                this.errors = err.response?.data?.errors || {};
                toastr.error(err.response?.data?.message || "Failed to create Warehouse");
                throw err;
            }
        },

        async updateWarehouse(payload) {
            this.errors = {};
            try {
                const res = await api.patch(`api/v1/inv-warehouses/${payload.id}`, cleanPayload(payload));
                const updatedWarehouse = res.data?.data || res.data?.Data || res.data;

                const index = this.warehouses.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.warehouses.splice(index, 1, updatedWarehouse);
                }

                toastr.success("Warehouse updated successfully");
            } catch (err) {
                console.error("Update failed:", err);
                this.errors = err.response?.data?.errors || {};
                toastr.error(err.response?.data?.message || "Update failed");
                throw err;
            }
        },

        async deleteWarehouse(id) {
            try {
                await api.delete(`api/v1/inv-warehouses/${id}`);
                this.warehouses = this.warehouses.filter(t => t.id !== id);
                toastr.success("Warehouse deleted successfully");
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
