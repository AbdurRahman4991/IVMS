import { defineStore } from "pinia";
import api from "../../../plugins/axios";
import toastr from "toastr";
import { getApiErrorMessage, getApiValidationErrors } from '../../../utils/errorHandler';

const ENDPOINT = "inv-ware-house-types";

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

const extractEntity = (response) => response?.data?.data || response?.data?.Data || response?.data || response;
const normalizeName = (value) => String(value ?? "").trim().replace(/\s+/g, " ").toLowerCase();

const cleanWarehouseTypePayload = (payload = {}) => ({
    name: String(payload.name ?? "").trim(),
    accountCode: payload.accountCode === "" || payload.accountCode === null || payload.accountCode === undefined
        ? 0
        : Number(payload.accountCode),
    description: payload.description ?? "",
    status: payload.status === true,
});

export const useWarehouseTypeStore = defineStore("warehouseType", {
    state: () => ({
        warehouseTypes: [],
        loading: false,
        error: null,
        errors: {},
        submitting: false,
        pagination: {
            current_page: 1,
            last_page: 1,
            per_page: 100,
            total: 0,
        },
        filters: getDefaultFilters(),
    }),

    actions: {
        clearErrors() {
            this.errors = {};
            this.error = null;
        },

        async fetchWarehouseTypes(page = 1) {
            this.loading = true;
            this.clearErrors();

            const params = {
                PageNumber: page,
                PageSize: this.pagination.per_page,
                ...buildFilterParams(this.filters),
            };

            try {
                const res = await api.get(ENDPOINT, { params });
                this.warehouseTypes = extractItems(res);
                this.pagination = extractPagination(res, this.pagination.per_page);
                return this.warehouseTypes;
            } catch (err) {
                this.error = "Failed to load warehouse types";
                toastr.error(getApiErrorMessage(err, "Failed to load Warehouse Types"));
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

        async warehouseTypeNameExists(name, excludeId = null) {
            const normalizedName = normalizeName(name);
            if (!normalizedName) return false;

            const res = await api.get(ENDPOINT, {
                params: {
                    SearchTerm: name,
                    PageNumber: 1,
                    PageSize: 1000,
                },
            });

            return extractItems(res).some((item) => {
                const sameName = normalizeName(item?.name || item?.Name) === normalizedName;
                const sameId = excludeId !== null && excludeId !== undefined && String(item?.id ?? item?.Id) === String(excludeId);
                return sameName && !sameId;
            });
        },

        async createWarehouseType(payload) {
            this.submitting = true;
            this.clearErrors();
            try {
                const res = await api.post(ENDPOINT, cleanWarehouseTypePayload(payload));
                const newWarehouseType = extractEntity(res);

                this.warehouseTypes.unshift(newWarehouseType);
                toastr.success("Warehouse Type created successfully");

                return newWarehouseType;
            } catch (err) {
                console.error("Add failed:", err);
                this.errors = getApiValidationErrors(err) || {};
                toastr.error(getApiErrorMessage(err, "Failed to create Warehouse Type"));
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        async updateWarehouseType(id, payload) {
            this.submitting = true;
            this.clearErrors();
            try {
                const res = await api.patch(`${ENDPOINT}/${id}`, cleanWarehouseTypePayload(payload));
                const updatedWarehouseType = extractEntity(res);

                const index = this.warehouseTypes.findIndex(b => String(b.id) === String(id));
                if (index !== -1) {
                    this.warehouseTypes.splice(index, 1, updatedWarehouseType);
                }

                toastr.success("Warehouse Type updated successfully");
                return updatedWarehouseType;
            } catch (err) {
                console.error("Update failed:", err);
                this.errors = getApiValidationErrors(err) || {};
                toastr.error(getApiErrorMessage(err, "Update failed"));
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        async deleteWarehouseType(id) {
            this.clearErrors();
            try {
                await api.delete(`${ENDPOINT}/${id}`);
                this.warehouseTypes = this.warehouseTypes.filter(t => t.id !== id);
                toastr.success("Warehouse Type deleted successfully");
            } catch (err) {
                console.error("Delete failed:", err);
                toastr.error(getApiErrorMessage(err, "Delete failed"));
                throw err;
            }
        },

        addWarehouseType(payload) {
            return this.createWarehouseType(payload);
        },

        resetFilters() {
            this.filters = getDefaultFilters();
        },
    },
});
