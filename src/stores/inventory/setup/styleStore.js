import { defineStore } from "pinia";
import api from "../../../plugins/axios";
import toastr from "toastr";
import { getApiErrorMessage, getApiValidationErrors } from '../../../utils/errorHandler';

const ENDPOINT = "inv-item-styles";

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
    const preparedPayload = {
        ...payload,
        custom_code: payload.custom_code ?? payload.customCode ?? payload.code,
        style: payload.style ?? payload.name,
    };
    const data = {};

    Object.entries(preparedPayload).forEach(([key, value]) => {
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

const normalizeStyle = (style = {}) => {
    const styleName = style.style ?? style.Style ?? style.name ?? style.Name ?? style.styleName ?? style.StyleName ?? "";

    return {
        ...style,
        id: style.id ?? style.Id ?? null,
        custom_code: style.custom_code ?? style.customCode ?? style.CustomCode ?? style.code ?? style.Code ?? "",
        style: styleName,
        name: styleName,
        remarks: style.remarks ?? style.Remarks ?? style.note ?? style.description ?? "",
        status: normalizeStatus(style.status ?? style.active ?? style.isActive),
    };
};

const extractEntity = (response) => normalizeStyle(response?.data?.data || response?.data?.Data || response?.data || response);

export const useStyleStore = defineStore("style", {
    state: () => ({
        styles: [],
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

        async fetchStyles(page = 1) {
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
                this.styles = extractItems(res).map(normalizeStyle);
                this.pagination = extractPagination(res, this.pagination.per_page);
                return this.styles;
            } catch (err) {
                this.error = getApiErrorMessage(err, "Failed to load Styles");
                toastr.error(this.error);
                throw err;
            } finally {
                this.loading = false;
            }
        },

        async fetchStyle(id) {
            this.loading = true;
            this.clearErrors();

            try {
                const res = await api.get(`${ENDPOINT}/${id}`);
                return extractEntity(res);
            } catch (err) {
                this.error = getApiErrorMessage(err, "Failed to load Style");
                toastr.error(this.error);
                throw err;
            } finally {
                this.loading = false;
            }
        },

        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                return this.fetchStyles(page);
            }
        },

        async styleNameExists(name, excludeId = null) {
            const normalizedName = String(name ?? "").trim().replace(/\s+/g, " ").toLowerCase();
            if (!normalizedName) return false;

            const isSameStyleName = (style) => {
                const normalizedStyle = normalizeStyle(style);
                const sameName = String(normalizedStyle.style ?? normalizedStyle.name ?? "").trim().replace(/\s+/g, " ").toLowerCase() === normalizedName;
                const sameId = excludeId !== null && excludeId !== undefined && String(normalizedStyle.id) === String(excludeId);
                return sameName && !sameId;
            };

            if (this.styles.some(isSameStyleName)) {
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

                return extractItems(res).some(isSameStyleName);
            } catch (err) {
                console.warn("Style name check failed; allowing save to continue.", err);
                return false;
            }
        },

        async addStyle(payload) {
            this.submitting = true;
            this.clearErrors();

            try {
                const res = await api.post(ENDPOINT, cleanPayload(payload));
                const newStyle = extractEntity(res);
                this.styles.unshift(newStyle);
                this.pagination.total += 1;
                toastr.success("Style created successfully");
                return newStyle;
            } catch (err) {
                this.errors = getApiValidationErrors(err) || {};
                this.error = getApiErrorMessage(err, "Failed to create Style");
                toastr.error(this.error);
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        async updateStyle(payload) {
            this.submitting = true;
            this.clearErrors();

            try {
                const res = await api.patch(`${ENDPOINT}/${payload.id}`, cleanPayload(payload));
                const updatedStyle = extractEntity(res);
                const index = this.styles.findIndex((item) => item.id === payload.id);

                if (index !== -1) {
                    this.styles.splice(index, 1, updatedStyle);
                }

                toastr.success("Style updated successfully");
                return updatedStyle;
            } catch (err) {
                this.errors = getApiValidationErrors(err) || {};
                this.error = getApiErrorMessage(err, "Update failed");
                toastr.error(this.error);
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        async deleteStyle(id) {
            this.submitting = true;
            this.clearErrors();

            try {
                await api.delete(`${ENDPOINT}/${id}`);
                this.styles = this.styles.filter((item) => item.id !== id);
                this.pagination.total = Math.max((this.pagination.total || 1) - 1, 0);
                toastr.success("Style deleted successfully");
            } catch (err) {
                this.error = getApiErrorMessage(err, "Delete failed");
                toastr.error(this.error);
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
