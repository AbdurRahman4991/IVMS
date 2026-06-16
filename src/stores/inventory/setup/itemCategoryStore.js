import { defineStore } from "pinia";
import api from "../../../plugins/axios";
import toastr from "toastr";
import { getApiErrorMessage, getApiValidationErrors } from '../../../utils/errorHandler';

const ENDPOINT = "item-categories";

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

    const prefix = data.prefix ?? data.Prefix ?? data.code ?? data.Code ?? data.custom_code ?? data.customCode;
    const postFix = data.postFix ?? data.PostFix ?? data.postfix ?? data.short_name ?? data.shortName ?? data.ShortName;

    if (prefix !== undefined) {
        data.prefix = String(prefix).trim().toUpperCase();
    }

    if (postFix !== undefined) {
        data.postFix = postFix;
    }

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

const normalizeCategory = (category = {}) => ({
    ...category,
    id: category.id ?? category.Id ?? null,
    code: category.code ?? category.Code ?? category.prefix ?? category.Prefix ?? category.custom_code ?? category.customCode ?? "",
    name: category.name ?? category.Name ?? category.categoryName ?? category.CategoryName ?? "",
    short_name: category.short_name ?? category.shortName ?? category.ShortName ?? category.postFix ?? category.PostFix ?? "",
    prefix: category.prefix ?? category.Prefix ?? category.code ?? category.Code ?? "",
    postFix: category.postFix ?? category.PostFix ?? category.short_name ?? category.shortName ?? category.ShortName ?? "",
    remarks: category.remarks ?? category.Remarks ?? category.note ?? category.description ?? "",
    status: normalizeStatus(category.status ?? category.Status ?? category.active ?? category.isActive ?? category.IsActive),
});

const extractEntity = (response) => normalizeCategory(response?.data?.data || response?.data?.Data || response?.data || response);

export const useItemCategoryStore = defineStore("category", {
    state: () => ({
        categories: [],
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

        async fetchCategories(page = 1) {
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
                this.categories = extractItems(res).map(normalizeCategory);
                this.pagination = extractPagination(res, this.pagination.per_page);
                return this.categories;
            } catch (err) {
                this.error = getApiErrorMessage(err, "Failed to load Categories");
                toastr.error(this.error);
                throw err;
            } finally {
                this.loading = false;
            }
        },

        async fetchCategory(id) {
            this.loading = true;
            this.clearErrors();

            try {
                const res = await api.get(`${ENDPOINT}/${id}`);
                return extractEntity(res);
            } catch (err) {
                this.error = getApiErrorMessage(err, "Failed to load Category");
                toastr.error(this.error);
                throw err;
            } finally {
                this.loading = false;
            }
        },

        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                return this.fetchCategories(page);
            }
        },

        async categoryNameExists(name, excludeId = null) {
            const normalizedName = String(name ?? "").trim().replace(/\s+/g, " ").toLowerCase();
            if (!normalizedName) return false;

            const isSameCategoryName = (category) => {
                const normalizedCategory = normalizeCategory(category);
                const sameName = String(normalizedCategory.name ?? "").trim().replace(/\s+/g, " ").toLowerCase() === normalizedName;
                const sameId = excludeId !== null && excludeId !== undefined && String(normalizedCategory.id) === String(excludeId);
                return sameName && !sameId;
            };

            if (this.categories.some(isSameCategoryName)) {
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

                return extractItems(res).some(isSameCategoryName);
            } catch (err) {
                console.warn("Category name check failed; allowing save to continue.", err);
                return false;
            }
        },

        async addCategory(payload) {
            this.submitting = true;
            this.clearErrors();

            try {
                const res = await api.post(ENDPOINT, cleanPayload(payload));
                const newCategory = extractEntity(res);
                this.categories.unshift(newCategory);
                this.pagination.total += 1;
                toastr.success("Category created successfully");
                return newCategory;
            } catch (err) {
                this.errors = getApiValidationErrors(err) || {};
                this.error = getApiErrorMessage(err, "Failed to create Category");
                toastr.error(this.error);
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        async updateCategory(payload) {
            this.submitting = true;
            this.clearErrors();

            try {
                const res = await api.patch(`${ENDPOINT}/${payload.id}`, cleanPayload(payload));
                const updatedCategory = extractEntity(res);
                const index = this.categories.findIndex((category) => category.id === payload.id);

                if (index !== -1) {
                    this.categories.splice(index, 1, updatedCategory);
                }

                toastr.success("Category updated successfully");
                return updatedCategory;
            } catch (err) {
                this.errors = getApiValidationErrors(err) || {};
                this.error = getApiErrorMessage(err, "Update failed");
                toastr.error(this.error);
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        async deleteCategory(id) {
            this.submitting = true;
            this.clearErrors();

            try {
                await api.delete(`${ENDPOINT}/${id}`);
                this.categories = this.categories.filter((category) => category.id !== id);
                this.pagination.total = Math.max((this.pagination.total || 1) - 1, 0);
                toastr.success("Category deleted successfully");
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
