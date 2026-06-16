import { defineStore } from "pinia";
import api from "../../../plugins/axios";
import toastr from "toastr";
import { getApiErrorMessage, getApiValidationErrors } from '../../../utils/errorHandler';

const ENDPOINT = "inv-item-brands";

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
        custom_code: payload.custom_code ?? payload.customCode ?? payload.CustomCode ?? payload.code ?? payload.Code,
        brand: payload.brand ?? payload.Brand ?? payload.brandName ?? payload.BrandName ?? payload.name ?? payload.Name,
        manufacturer: payload.manufacturer ?? payload.Manufacturer ?? payload.manufacturerName ?? payload.ManufacturerName,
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

const normalizeBrand = (brand = {}) => {
    const brandName = brand.brand ?? brand.Brand ?? brand.name ?? brand.Name ?? brand.brandName ?? brand.BrandName ?? "";
    const manufacturerName = brand.manufacturer
        ?? brand.Manufacturer
        ?? brand.manufacturerName
        ?? brand.ManufacturerName
        ?? brand.maker
        ?? brand.Maker
        ?? "";

    return {
        ...brand,
        id: brand.id ?? brand.Id ?? null,
        custom_code: brand.custom_code ?? brand.customCode ?? brand.CustomCode ?? brand.code ?? brand.Code ?? "",
        brand: brandName,
        name: brandName,
        manufacturer: manufacturerName,
        manufacturerName,
        remarks: brand.remarks ?? brand.Remarks ?? brand.note ?? brand.description ?? "",
        status: normalizeStatus(brand.status ?? brand.Status ?? brand.active ?? brand.Active ?? brand.isActive ?? brand.IsActive),
    };
};

const extractEntity = (response) => normalizeBrand(response?.data?.data || response?.data?.Data || response?.data || response);

export const useBrandStore = defineStore("brand", {
    state: () => ({
        brands: [],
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

        async fetchBrands(page = 1) {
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
                this.brands = extractItems(res).map(normalizeBrand);
                this.pagination = extractPagination(res, this.pagination.per_page);
                return this.brands;
            } catch (err) {
                this.error = getApiErrorMessage(err, "Failed to load Brands");
                toastr.error(this.error);
                throw err;
            } finally {
                this.loading = false;
            }
        },

        async fetchBrand(id) {
            this.loading = true;
            this.clearErrors();

            try {
                const res = await api.get(`${ENDPOINT}/${id}`);
                return extractEntity(res);
            } catch (err) {
                this.error = getApiErrorMessage(err, "Failed to load Brand");
                toastr.error(this.error);
                throw err;
            } finally {
                this.loading = false;
            }
        },

        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                return this.fetchBrands(page);
            }
        },

        async brandNameExists(name, excludeId = null) {
            const normalizedName = String(name ?? "").trim().replace(/\s+/g, " ").toLowerCase();
            if (!normalizedName) return false;

            const isSameBrandName = (brand) => {
                const normalizedBrand = normalizeBrand(brand);
                const sameName = String(normalizedBrand.brand ?? normalizedBrand.name ?? "").trim().replace(/\s+/g, " ").toLowerCase() === normalizedName;
                const sameId = excludeId !== null && excludeId !== undefined && String(normalizedBrand.id) === String(excludeId);
                return sameName && !sameId;
            };

            if (this.brands.some(isSameBrandName)) {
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

                return extractItems(res).some(isSameBrandName);
            } catch (err) {
                console.warn("Brand name check failed; allowing save to continue.", err);
                return false;
            }
        },

        async addBrand(payload) {
            this.submitting = true;
            this.clearErrors();

            try {
                const res = await api.post(ENDPOINT, cleanPayload(payload));
                const newBrand = extractEntity(res);
                this.brands.unshift(newBrand);
                this.pagination.total += 1;
                toastr.success("Brand created successfully");
                return newBrand;
            } catch (err) {
                this.errors = getApiValidationErrors(err) || {};
                this.error = getApiErrorMessage(err, "Failed to create Brand");
                toastr.error(this.error);
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        async updateBrand(payload) {
            this.submitting = true;
            this.clearErrors();

            try {
                const res = await api.patch(`${ENDPOINT}/${payload.id}`, cleanPayload(payload));
                const updatedBrand = extractEntity(res);
                const index = this.brands.findIndex((item) => item.id === payload.id);

                if (index !== -1) {
                    this.brands.splice(index, 1, updatedBrand);
                }

                toastr.success("Brand updated successfully");
                return updatedBrand;
            } catch (err) {
                this.errors = getApiValidationErrors(err) || {};
                this.error = getApiErrorMessage(err, "Update failed");
                toastr.error(this.error);
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        async deleteBrand(id) {
            this.submitting = true;
            this.clearErrors();

            try {
                await api.delete(`${ENDPOINT}/${id}`);
                this.brands = this.brands.filter((item) => item.id !== id);
                this.pagination.total = Math.max((this.pagination.total || 1) - 1, 0);
                toastr.success("Brand deleted successfully");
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
