import { defineStore } from "pinia";
import api from "../../../plugins/axios";
import toastr from "toastr";
import { getApiErrorMessage, getApiValidationErrors } from '../../../utils/errorHandler';

const ENDPOINT = "inv-item-colors";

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

const normalizeStatus = (status) => {
    if (typeof status === "boolean") return status ? "1" : "0";
    return String(status ?? "1") === "1" || String(status).toLowerCase() === "true" ? "1" : "0";
};

const normalizeColor = (color = {}) => {
    const colorName = color.color ?? color.Color ?? color.name ?? color.Name ?? color.colorName ?? color.ColorName ?? "";
    const colorCode = color.colorCode ?? color.ColorCode ?? color.color_code ?? color.hexCode ?? color.HexCode ?? "";

    return {
        ...color,
        id: color.id ?? color.Id ?? null,
        customCode: color.customCode ?? color.CustomCode ?? color.custom_code ?? color.code ?? color.Code ?? "",
        color: colorName,
        name: colorName,
        colorCode,
        status: normalizeStatus(color.status ?? color.Status ?? color.active ?? color.Active ?? color.isActive ?? color.IsActive),
    };
};

const extractEntity = (response) => normalizeColor(response?.data?.data || response?.data?.Data || response?.data || response);

export const useColorStore = defineStore("color", {
    state: () => ({
        colors: [],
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
        filters: getDefaultFilters(),
    }),

    actions: {
        clearErrors() {
            this.errors = {};
            this.error = null;
        },

        async fetchColors(page = 1) {
            this.loading = true;
            this.clearErrors();

            const params = {
                PageNumber: page,
                PageSize: this.pagination.per_page,
                ...buildFilterParams(this.filters),
            };

            try {
                const res = await api.get(ENDPOINT, {
                    params,
                    skipCompanyContext: true,
                });
                this.colors = extractItems(res).map(normalizeColor);
                this.pagination = extractPagination(res, this.pagination.per_page);
            } catch (err) {
                this.error = "Failed to load colors";
                toastr.error(getApiErrorMessage(err, "Failed to load Colors"));
                throw err;
            } finally {
                this.loading = false;
            }
        },

        async fetchColor(id) {
            this.loading = true;
            this.clearErrors();

            try {
                const res = await api.get(`${ENDPOINT}/${id}`);
                return extractEntity(res);
            } catch (err) {
                this.error = "Failed to load color";
                toastr.error(getApiErrorMessage(err, "Failed to load Color"));
                throw err;
            } finally {
                this.loading = false;
            }
        },

        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                this.fetchColors(page);
            }
        },

        async colorNameExists(name, excludeId = null) {
            const normalizedName = String(name ?? "").trim().replace(/\s+/g, " ").toLowerCase();
            if (!normalizedName) return false;

            const isSameColorName = (color) => {
                const colorName = color?.color || color?.name || color?.colorName || color?.ColorName;
                const sameName = String(colorName ?? "").trim().replace(/\s+/g, " ").toLowerCase() === normalizedName;
                const sameId = excludeId !== null && excludeId !== undefined && String(color?.id ?? color?.Id) === String(excludeId);
                return sameName && !sameId;
            };

            if (this.colors.some(isSameColorName)) {
                return true;
            }

            try {
                const res = await api.get(ENDPOINT, {
                    params: {
                        SearchTerm: name,
                        PageNumber: 1,
                        PageSize: 1000,
                    },
                    skipCompanyContext: true,
                });

                return extractItems(res).some(isSameColorName);
            } catch (err) {
                console.warn("Color name check failed; allowing save to continue.", err);
                return false;
            }
        },

        async addColor(payload) {
            this.submitting = true;
            this.clearErrors();

            try {
                const res = await api.post(ENDPOINT, cleanPayload(payload));
                const newColor = extractEntity(res);

                this.colors.unshift(newColor);
                toastr.success("Color created successfully");

                return newColor;
            } catch (err) {
                console.error("Add failed:", err);
                this.errors = getApiValidationErrors(err) || {};
                this.error = getApiErrorMessage(err, "Failed to create Color");
                toastr.error(getApiErrorMessage(err, "Failed to create Color"));
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        async updateColor(payload) {
            this.submitting = true;
            this.clearErrors();

            try {
                const res = await api.patch(`${ENDPOINT}/${payload.id}`, cleanPayload(payload));
                const updatedColor = extractEntity(res);

                const index = this.colors.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.colors.splice(index, 1, updatedColor);
                }

                toastr.success("Color updated successfully");
            } catch (err) {
                console.error("Update failed:", err);
                this.errors = getApiValidationErrors(err) || {};
                this.error = getApiErrorMessage(err, "Update failed");
                toastr.error(getApiErrorMessage(err, "Update failed"));
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        async deleteColor(id) {
            this.submitting = true;
            this.clearErrors();

            try {
                await api.delete(`${ENDPOINT}/${id}`);
                this.colors = this.colors.filter(t => t.id !== id);
                this.pagination.total = Math.max((this.pagination.total || 1) - 1, 0);
                toastr.success("Color deleted successfully");
            } catch (err) {
                console.error("Delete failed:", err);
                this.error = getApiErrorMessage(err, "Delete failed");
                toastr.error(getApiErrorMessage(err, "Delete failed"));
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        resetFilters() {
            this.filters = getDefaultFilters();
        },
    },
});
