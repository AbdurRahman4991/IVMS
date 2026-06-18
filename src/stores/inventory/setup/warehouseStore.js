import { defineStore } from "pinia";
import api from "../../../plugins/axios";
import toastr from "toastr";
import { getApiErrorMessage, getApiValidationErrors } from "@/utils/errorHandler";

const getDefaultFilters = () => ({
    SearchTerm: "",
    LocationId: "",
    WareHouseTypeId: "",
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

const normalizeName = (value) => String(value ?? "").trim().replace(/\s+/g, " ").toLowerCase();
const extractCompanyId = (item = {}) => item.company_id ?? item.companyId ?? item.CompanyId ?? item.cmnCompanyId ?? item.CmnCompanyId ?? item.business_id ?? item.businessId ?? null;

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
                const res = await api.get("inv-warehouses", { params });
                this.warehouses = extractItems(res);
                this.pagination = extractPagination(res, this.pagination.per_page);
            } catch (err) {
                this.error = getApiErrorMessage(err, "Failed to load Warehouses");
                toastr.error(this.error);
                throw err;
            } finally {
                this.loading = false;
            }
        },

        async fetchWarehouse(id) {
            this.loading = true;
            this.error = null;

            try {
                const res = await api.get(`inv-warehouses/${id}`);
                return res.data?.data || res.data?.Data || res.data;
            } catch (err) {
                this.error = getApiErrorMessage(err, "Failed to load Warehouse");
                toastr.error(this.error);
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
                toastr.error(getApiErrorMessage(err, "Failed to load Warehouse Types"));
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
                toastr.error(getApiErrorMessage(err, "Failed to load Locations"));
            } finally {
                this.dropdownLoading = false;
            }
        },

        async warehouseNameExists(name, excludeId = null, companyId = null) {
            const normalizedName = normalizeName(name);
            if (!normalizedName) return false;

            const isSameWarehouseName = (item) => {
                const itemName = item?.name || item?.Name || item?.warehouseName || item?.wareHouseName;
                const sameName = normalizeName(itemName) === normalizedName;
                const sameId = excludeId !== null && excludeId !== undefined && String(item?.id ?? item?.Id) === String(excludeId);
                const itemCompanyId = extractCompanyId(item);
                const sameCompany = !companyId || !itemCompanyId || String(itemCompanyId) === String(companyId);

                return sameName && sameCompany && !sameId;
            };

            if (this.warehouses.some(isSameWarehouseName)) {
                return true;
            }

            const params = {
                SearchTerm: name,
                PageNumber: 1,
                PageSize: 1000,
            };

            if (companyId) {
                params.CompanyId = companyId;
            }

            try {
                const res = await api.get("inv-warehouses", { params });
                return extractItems(res).some(isSameWarehouseName);
            } catch (err) {
                console.warn("Warehouse name check failed; allowing save to continue.", err);
                return false;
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
                const res = await api.post("inv-warehouses", cleanPayload(payload));
                const newWarehouse = res.data?.data || res.data?.Data || res.data;

                this.warehouses.unshift(newWarehouse);
                toastr.success("Warehouse created successfully");

                return newWarehouse;
            } catch (err) {
                console.error("Add failed:", err);
                this.errors = getApiValidationErrors(err) || {};
                this.error = getApiErrorMessage(err, "Failed to create Warehouse");
                throw err;
            }
        },

        async updateWarehouse(payload) {
            this.errors = {};
            try {
                const res = await api.patch(`inv-warehouses/${payload.id}`, cleanPayload(payload));
                const updatedWarehouse = res.data?.data || res.data?.Data || res.data;

                const index = this.warehouses.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.warehouses.splice(index, 1, updatedWarehouse);
                }

                toastr.success("Warehouse updated successfully");
            } catch (err) {
                console.error("Update failed:", err);
                this.errors = getApiValidationErrors(err) || {};
                this.error = getApiErrorMessage(err, "Update failed");
                throw err;
            }
        },

        async deleteWarehouse(id) {
            try {
                await api.delete(`inv-warehouses/${id}`);
                this.warehouses = this.warehouses.filter(t => t.id !== id);
                toastr.success("Warehouse deleted successfully");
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
