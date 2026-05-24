import { defineStore } from "pinia";
import api from "../../../plugins/axios";
import toastr from "toastr";
import { getApiErrorMessage, getApiValidationErrors } from '../../../utils/errorHandler';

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

export const useFinancialYearStore = defineStore("financialYear", {
    state: () => ({
        financialYears: [],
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
        async fetchFinancialYears(page = 1) {
            this.loading = true;
            this.error = null;

            const params = {
                PageNumber: page,
                PageSize: this.pagination.per_page,
                ...buildFilterParams(this.filters),
            };

            try {
                const res = await api.get("cmn-transactional-years", {
                    params,
                    skipCompanyContext: true,
                });
                this.financialYears = extractItems(res);
                this.pagination = extractPagination(res, this.pagination.per_page);
            } catch (err) {
                this.error = "Failed to load financial years";
                toastr.error(getApiErrorMessage(err, "Failed to load Financial Years"));
                throw err;
            } finally {
                this.loading = false;
            }
        },

        async fetchFinancialYear(id) {
            this.loading = true;
            this.error = null;

            try {
                const res = await api.get(`cmn-transactional-years/${id}`);
                return res.data?.data || res.data?.Data || res.data;
            } catch (err) {
                this.error = "Failed to load financial year";
                toastr.error(getApiErrorMessage(err, "Failed to load Financial Year"));
                throw err;
            } finally {
                this.loading = false;
            }
        },

        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                this.fetchFinancialYears(page);
            }
        },

        async addFinancialYear(payload) {
            this.errors = {};
            try {
                const res = await api.post("cmn-transactional-years", cleanPayload(payload));
                const newFinancialYear = res.data?.data || res.data?.Data || res.data;

                this.financialYears.unshift(newFinancialYear);
                toastr.success("Financial Year created successfully");

                return newFinancialYear;
            } catch (err) {
                console.error("Add failed:", err);
                this.errors = getApiValidationErrors(err) || {};
                toastr.error(getApiErrorMessage(err, "Failed to create Financial Year"));
                throw err;
            }
        },

        async updateFinancialYear(payload) {
            this.errors = {};
            try {
                const res = await api.patch(`cmn-transactional-years/${payload.id}`, cleanPayload(payload));
                const updatedFinancialYear = res.data?.data || res.data?.Data || res.data;

                const index = this.financialYears.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.financialYears.splice(index, 1, updatedFinancialYear);
                }

                toastr.success("Financial Year updated successfully");
            } catch (err) {
                console.error("Update failed:", err);
                this.errors = getApiValidationErrors(err) || {};
                toastr.error(getApiErrorMessage(err, "Update failed"));
                throw err;
            }
        },

        async deleteFinancialYear(id) {
            try {
                await api.delete(`cmn-transactional-years/${id}`);
                this.financialYears = this.financialYears.filter(t => t.id !== id);
                toastr.success("Financial Year deleted successfully");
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
