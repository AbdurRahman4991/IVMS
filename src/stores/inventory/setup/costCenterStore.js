import { defineStore } from "pinia";
import api from "../../../plugins/axios";
import toastr from "toastr";
import { getApiErrorMessage, getApiValidationErrors } from '../../../utils/errorHandler';

const ENDPOINT = "an-fcost-centers";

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

const normalizeCostCenter = (costCenter = {}) => ({
    ...costCenter,
    id: costCenter.id ?? costCenter.Id ?? costCenter.anfCostCenterId ?? costCenter.AnfCostCenterId ?? costCenter.costCenterId ?? costCenter.CostCenterId ?? null,
    code: costCenter.code ?? costCenter.Code ?? costCenter.costCode ?? costCenter.CostCode ?? costCenter.custom_code ?? "",
    name: costCenter.name ?? costCenter.Name ?? costCenter.costCenterName ?? costCenter.CostCenterName ?? "",
});

const extractEntity = (response) => normalizeCostCenter(response?.data?.data || response?.data?.Data || response?.data || response);

export const useCostCenterStore = defineStore("costCenter", {
    state: () => ({
        costCenters: [],
        selectedCostCenter: null,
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

    getters: {
        costCenterList: (state) => state.costCenters,
        isLoading: (state) => state.loading,
        isSubmitting: (state) => state.submitting,
    },

    actions: {
        clearErrors() {
            this.errors = {};
            this.error = null;
        },

        async fetchCostCenters(page = 1) {
            this.loading = true;
            this.clearErrors();

            const params = {
                PageNumber: page,
                PageSize: this.pagination.per_page,
                ...buildFilterParams(this.filters),
            };

            try {
                const res = await api.get(ENDPOINT, { params });
                this.costCenters = extractItems(res).map(normalizeCostCenter);
                this.pagination = extractPagination(res, this.pagination.per_page);
                return this.costCenters;
            } catch (err) {
                this.error = getApiErrorMessage(err, "Failed to load cost centers");
                toastr.error(this.error);
                throw err;
            } finally {
                this.loading = false;
            }
        },

        async fetchCostCenterById(id) {
            this.loading = true;
            this.clearErrors();

            try {
                const res = await api.get(`${ENDPOINT}/${id}`);
                this.selectedCostCenter = extractEntity(res);
                return this.selectedCostCenter;
            } catch (err) {
                this.error = getApiErrorMessage(err, "Failed to load cost center");
                toastr.error(this.error);
                throw err;
            } finally {
                this.loading = false;
            }
        },

        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                return this.fetchCostCenters(page);
            }
        },

        async addCostCenter(payload) {
            this.submitting = true;
            this.clearErrors();

            try {
                const res = await api.post(ENDPOINT, cleanPayload(payload));
                const newCostCenter = extractEntity(res);
                this.costCenters.unshift(newCostCenter);
                this.pagination.total += 1;
                toastr.success("Cost Center created successfully");
                return newCostCenter;
            } catch (err) {
                this.errors = getApiValidationErrors(err) || {};
                this.error = getApiErrorMessage(err, "Failed to create cost center");
                toastr.error(this.error);
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        async updateCostCenter(id, payload) {
            this.submitting = true;
            this.clearErrors();

            try {
                const res = await api.patch(`${ENDPOINT}/${id}`, cleanPayload(payload));
                const updatedCostCenter = extractEntity(res);
                const index = this.costCenters.findIndex((item) => String(item.id) === String(id));

                if (index !== -1) {
                    this.costCenters.splice(index, 1, updatedCostCenter);
                }

                toastr.success("Cost Center updated successfully");
                return updatedCostCenter;
            } catch (err) {
                this.errors = getApiValidationErrors(err) || {};
                this.error = getApiErrorMessage(err, "Update failed");
                toastr.error(this.error);
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        async deleteCostCenter(id) {
            this.submitting = true;
            this.clearErrors();

            try {
                await api.delete(`${ENDPOINT}/${id}`);
                this.costCenters = this.costCenters.filter((item) => String(item.id) !== String(id));
                this.pagination.total = Math.max((this.pagination.total || 1) - 1, 0);
                toastr.success("Cost Center deleted successfully");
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

        resetSelectedCostCenter() {
            this.selectedCostCenter = null;
        },
    },
});
