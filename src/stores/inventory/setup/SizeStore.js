import { defineStore } from "pinia";
import api from "../../../plugins/axios";
import toastr from "toastr";
import { getApiErrorMessage, getApiValidationErrors } from '../../../utils/errorHandler';

const ENDPOINT = "inv-item-sizes";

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
        size: payload.size ?? payload.name,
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

const normalizeSize = (size = {}) => {
    const sizeName = size.size ?? size.Size ?? size.name ?? size.Name ?? size.sizeName ?? size.SizeName ?? "";

    return {
        ...size,
        id: size.id ?? size.Id ?? null,
        custom_code: size.custom_code ?? size.customCode ?? size.CustomCode ?? size.code ?? size.Code ?? "",
        size: sizeName,
        name: sizeName,
        remarks: size.remarks ?? size.Remarks ?? size.note ?? size.description ?? "",
        status: normalizeStatus(size.status ?? size.active ?? size.isActive),
    };
};

const extractEntity = (response) => normalizeSize(response?.data?.data || response?.data?.Data || response?.data || response);

export const useSizeStore = defineStore("size", {
    state: () => ({
        sizes: [],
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

        async fetchSizes(page = 1) {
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
                this.sizes = extractItems(res).map(normalizeSize);
                this.pagination = extractPagination(res, this.pagination.per_page);
                return this.sizes;
            } catch (err) {
                this.error = getApiErrorMessage(err, "Failed to load Sizes");
                toastr.error(this.error);
                throw err;
            } finally {
                this.loading = false;
            }
        },

        async fetchSize(id) {
            this.loading = true;
            this.clearErrors();

            try {
                const res = await api.get(`${ENDPOINT}/${id}`);
                return extractEntity(res);
            } catch (err) {
                this.error = getApiErrorMessage(err, "Failed to load Size");
                toastr.error(this.error);
                throw err;
            } finally {
                this.loading = false;
            }
        },

        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                return this.fetchSizes(page);
            }
        },

        async sizeNameExists(name, excludeId = null) {
            const normalizedName = String(name ?? "").trim().replace(/\s+/g, " ").toLowerCase();
            if (!normalizedName) return false;

            const isSameSizeName = (size) => {
                const normalizedSize = normalizeSize(size);
                const sameName = String(normalizedSize.size ?? normalizedSize.name ?? "").trim().replace(/\s+/g, " ").toLowerCase() === normalizedName;
                const sameId = excludeId !== null && excludeId !== undefined && String(normalizedSize.id) === String(excludeId);
                return sameName && !sameId;
            };

            if (this.sizes.some(isSameSizeName)) {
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

                return extractItems(res).some(isSameSizeName);
            } catch (err) {
                console.warn("Size name check failed; allowing save to continue.", err);
                return false;
            }
        },

        async addSize(payload) {
            this.submitting = true;
            this.clearErrors();

            try {
                const res = await api.post(ENDPOINT, cleanPayload(payload));
                const newSize = extractEntity(res);
                this.sizes.unshift(newSize);
                this.pagination.total += 1;
                toastr.success("Size created successfully");
                return newSize;
            } catch (err) {
                this.errors = getApiValidationErrors(err) || {};
                this.error = getApiErrorMessage(err, "Failed to create Size");
                toastr.error(this.error);
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        async updateSize(payload) {
            this.submitting = true;
            this.clearErrors();

            try {
                const res = await api.patch(`${ENDPOINT}/${payload.id}`, cleanPayload(payload));
                const updatedSize = extractEntity(res);
                const index = this.sizes.findIndex((item) => item.id === payload.id);

                if (index !== -1) {
                    this.sizes.splice(index, 1, updatedSize);
                }

                toastr.success("Size updated successfully");
                return updatedSize;
            } catch (err) {
                this.errors = getApiValidationErrors(err) || {};
                this.error = getApiErrorMessage(err, "Update failed");
                toastr.error(this.error);
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        async deleteSize(id) {
            this.submitting = true;
            this.clearErrors();

            try {
                await api.delete(`${ENDPOINT}/${id}`);
                this.sizes = this.sizes.filter((item) => item.id !== id);
                this.pagination.total = Math.max((this.pagination.total || 1) - 1, 0);
                toastr.success("Size deleted successfully");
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
