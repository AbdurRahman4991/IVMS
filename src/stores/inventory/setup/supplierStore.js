import { defineStore } from "pinia";
import api from "../../../plugins/axios";
import toastr from "toastr";
import { getApiErrorMessage, getApiValidationErrors } from "@/utils/errorHandler";

const ENDPOINT = "inv-suppliers";

const getDefaultFilters = () => ({
    SearchTerm: "",
    Type: "",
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

const firstDefined = (...values) => values.find((value) => value !== undefined);

const cleanPayload = (payload = {}) => {
    const data = {};

    Object.entries(payload).forEach(([key, value]) => {
        const isEmptyString = typeof value === "string" && value.trim() === "";
        const isNullish = value === null || value === undefined;

        if (!isEmptyString && !isNullish && key !== "active") {
            data[key] = value;
        }
    });

    return data;
};

const normalizeBoolean = (value, fallback = false) => {
    if (value === undefined || value === null || value === "") return fallback;
    if (typeof value === "boolean") return value;
    if (typeof value === "number") return value === 1;

    const normalized = String(value).trim().toLowerCase();
    if (["1", "true", "yes", "y", "active"].includes(normalized)) return true;
    if (["0", "false", "no", "n", "inactive"].includes(normalized)) return false;

    return Boolean(value);
};

const buildSupplierPayload = (payload = {}) => cleanPayload({
    id: firstDefined(payload.id, payload.Id, payload.invSupplierId, payload.InvSupplierId),
    InvSupplierId: firstDefined(payload.invSupplierId, payload.InvSupplierId, payload.id, payload.Id),
    Code: firstDefined(payload.Code, payload.code, payload.custom_code, payload.customCode, payload.CustomCode),
    Name: firstDefined(payload.Name, payload.name, payload.supplierName, payload.SupplierName),
    Type: firstDefined(payload.Type, payload.type, payload.supplierType, payload.SupplierType),
    Address: firstDefined(payload.Address, payload.address),
    CountryId: firstDefined(payload.CountryId, payload.countryId, payload.country_id),
    Phone: firstDefined(payload.Phone, payload.phone, payload.mobile, payload.Mobile),
    Fax: firstDefined(payload.Fax, payload.fax),
    Email: firstDefined(payload.Email, payload.email),
    Web: firstDefined(payload.Web, payload.web, payload.Website, payload.website),
    ContactPerson: firstDefined(payload.ContactPerson, payload.contactPerson, payload.contact_person),
    ContactPersonPhone: firstDefined(payload.ContactPersonPhone, payload.contactPersonPhone, payload.contact_person_phone),
    Remarks: firstDefined(payload.Remarks, payload.remarks),
    IsElisted: normalizeBoolean(firstDefined(payload.IsElisted, payload.isElisted, payload.is_elisted, payload.IsEnlisted, payload.isEnlisted, payload.is_enlisted, payload.enlisted, payload.Enlisted)),
    IsEnlisted: normalizeBoolean(firstDefined(payload.IsEnlisted, payload.isEnlisted, payload.is_enlisted, payload.IsElisted, payload.isElisted, payload.is_elisted, payload.enlisted, payload.Enlisted)),
    Status: normalizeBoolean(firstDefined(payload.Status, payload.status, payload.active, payload.Active, payload.isActive, payload.IsActive), true),
    IsActive: normalizeBoolean(firstDefined(payload.IsActive, payload.isActive, payload.active, payload.Active, payload.Status, payload.status), true),
});

const extractPayload = (response) => {
    const root = response?.data || {};
    return root?.data || root?.Data || root;
};

const extractItems = (response) => {
    const root = response?.data || {};
    const data = extractPayload(response);
    const nested = data?.data || data?.Data || data;

    if (Array.isArray(nested?.items)) return nested.items;
    if (Array.isArray(nested?.Items)) return nested.Items;
    if (Array.isArray(data?.items)) return data.items;
    if (Array.isArray(data?.Items)) return data.Items;
    if (Array.isArray(root?.items)) return root.items;
    if (Array.isArray(root?.Items)) return root.Items;
    if (Array.isArray(nested)) return nested;
    if (Array.isArray(data)) return data;
    if (Array.isArray(root)) return root;

    return [];
};

const firstValue = (source = {}, keys = [], fallback = null) => {
    const key = keys.find((item) => source?.[item] !== undefined && source?.[item] !== null && source?.[item] !== "");
    return key ? source[key] : fallback;
};

const extractPagination = (response, fallbackPerPage = 10, fallbackPage = 1) => {
    const root = response?.data || {};
    const data = extractPayload(response);
    const nested = data?.data || data?.Data || data || {};
    const totalKeys = ["totalCount", "TotalCount", "total", "Total", "recordsTotal", "RecordsTotal", "totalRecords", "TotalRecords", "count", "Count"];
    const pageSizeKeys = ["pageSize", "PageSize", "per_page", "perPage", "limit", "Limit"];
    const pageKeys = ["pageNumber", "PageNumber", "current_page", "currentPage", "page", "Page"];
    const totalPageKeys = ["totalPages", "TotalPages", "last_page", "lastPage", "pageCount", "PageCount"];
    const rows = extractItems(response);
    const total = firstValue(nested, totalKeys, firstValue(data, totalKeys, rows.length || 0));
    const perPage = firstValue(nested, pageSizeKeys, firstValue(data, pageSizeKeys, fallbackPerPage));
    const currentPage = firstValue(nested, pageKeys, firstValue(data, pageKeys, fallbackPage));
    const totalPages = firstValue(nested, totalPageKeys, firstValue(data, totalPageKeys, Math.max(Math.ceil(Number(total || 0) / Number(perPage || fallbackPerPage || 1)), 1)));

    return {
        current_page: Number(currentPage || fallbackPage || 1),
        last_page: Number(totalPages || 1),
        per_page: Number(perPage || fallbackPerPage || 10),
        total: Number(total || 0),
    };
};

const normalizeStatus = (status) => {
    if (typeof status === "boolean") return status ? "1" : "0";
    return String(status ?? "1") === "1" || String(status).toLowerCase() === "true" ? "1" : "0";
};

const normalizeSupplierType = (type = {}) => ({
    id: type.id ?? type.Id ?? null,
    name: type.name ?? type.Name ?? "",
    isActive: normalizeBoolean(type.isActive ?? type.IsActive ?? true),
});

const generateNextSupplierCode = (suppliers = []) => {
    const codes = suppliers
        .map((supplier) => String(supplier?.code ?? supplier?.Code ?? "").trim())
        .filter(Boolean);
    const parsedCodes = codes
        .map((code) => {
            const match = code.match(/^(.*?)(\d+)$/);
            if (!match) return null;
            return {
                prefix: match[1] || "S",
                serial: Number(match[2]),
                width: match[2].length,
            };
        })
        .filter((item) => item && Number.isFinite(item.serial));
    const latest = parsedCodes.sort((a, b) => b.serial - a.serial)[0];
    const prefix = latest?.prefix || "S";
    const width = Math.max(latest?.width || 0, 6);
    const serial = String((latest?.serial || 0) + 1).padStart(width, "0");

    return `${prefix}${serial}`;
};

const getInventorySupplierId = (supplier = {}) => supplier.invSupplierId
    ?? supplier.InvSupplierId
    ?? supplier.invSupplierID
    ?? supplier.InvSupplierID
    ?? supplier.inv_supplier_id
    ?? supplier.Inv_Supplier_Id
    ?? supplier.id
    ?? supplier.Id
    ?? null;

const normalizeSupplier = (supplier = {}) => {
    const invSupplierId = getInventorySupplierId(supplier);

    return {
        ...supplier,
        id: invSupplierId ?? supplier.id ?? supplier.Id ?? supplier.supplierId ?? supplier.SupplierId ?? null,
        invSupplierId,
        code: supplier.code ?? supplier.Code ?? supplier.custom_code ?? supplier.customCode ?? supplier.CustomCode ?? "",
        name: supplier.name ?? supplier.Name ?? supplier.supplierName ?? supplier.SupplierName ?? supplier.displayName ?? "",
        type: supplier.type ?? supplier.Type ?? supplier.supplierType ?? supplier.SupplierType ?? null,
        address: supplier.address ?? supplier.Address ?? "",
        countryId: supplier.countryId ?? supplier.CountryId ?? supplier.country_id ?? null,
        country: supplier.country ?? supplier.Country ?? "",
        phone: supplier.phone ?? supplier.Phone ?? supplier.mobile ?? supplier.Mobile ?? "",
        fax: supplier.fax ?? supplier.Fax ?? "",
        email: supplier.email ?? supplier.Email ?? "",
        web: supplier.web ?? supplier.Web ?? supplier.website ?? supplier.Website ?? "",
        contact_person: supplier.contact_person ?? supplier.contactPerson ?? supplier.ContactPerson ?? "",
        contact_person_phone: supplier.contact_person_phone ?? supplier.contactPersonPhone ?? supplier.ContactPersonPhone ?? "",
        remarks: supplier.remarks ?? supplier.Remarks ?? "",
        is_elisted: normalizeBoolean(firstDefined(
            supplier.is_elisted,
            supplier.isElisted,
            supplier.IsElisted,
            supplier.is_enlisted,
            supplier.isEnlisted,
            supplier.IsEnlisted,
            supplier.enlisted,
            supplier.Enlisted,
        )),
        status: normalizeStatus(supplier.status ?? supplier.Status ?? supplier.active ?? supplier.Active ?? supplier.isActive ?? supplier.IsActive),
    };
};

const extractEntity = (response) => normalizeSupplier(response?.data?.data || response?.data?.Data || response?.data || response);

export const useSupplierStore = defineStore("supplier", {
    state: () => ({
        suppliers: [],
        supplierTypes: [],
        countries: [],
        loading: false,
        submitting: false,
        error: null,
        errors: {},
        pagination: {
            current_page: 1,
            last_page: 1,
            per_page: 10,
            total: 0,
        },
        filters: getDefaultFilters(),
    }),

    actions: {
        clearErrors() {
            this.errors = {};
            this.error = null;
        },

        async fetchSuppliers(page = 1, pageSize = null) {
            this.loading = true;
            this.clearErrors();

            const params = {
                PageNumber: page,
                PageSize: pageSize || this.pagination.per_page,
                ...buildFilterParams(this.filters),
            };

            try {
                const res = await api.get(ENDPOINT, { params });
                this.suppliers = extractItems(res).map(normalizeSupplier);
                this.pagination = extractPagination(res, this.pagination.per_page, page);
                return this.suppliers;
            } catch (err) {
                this.error = getApiErrorMessage(err, "Failed to load Suppliers");
                toastr.error(this.error);
                throw err;
            } finally {
                this.loading = false;
            }
        },

        async fetchSupplier(id) {
            this.loading = true;
            this.clearErrors();

            try {
                const res = await api.get(`${ENDPOINT}/${id}`);
                return extractEntity(res);
            } catch (err) {
                this.error = getApiErrorMessage(err, "Failed to load Supplier");
                toastr.error(this.error);
                throw err;
            } finally {
                this.loading = false;
            }
        },

        async fetchSupplierTypes() {
            try {
                const res = await api.get("inv-suppliers-types", {
                    params: {
                        PageNumber: 1,
                        PageSize: 1000,
                    },
                });
                this.supplierTypes = extractItems(res).map(normalizeSupplierType).filter((type) => type.id);
                return this.supplierTypes;
            } catch (err) {
                this.error = getApiErrorMessage(err, "Failed to load Supplier Types");
                toastr.error(this.error);
                throw err;
            }
        },

        async fetchCountries() {
            try {
                const res = await api.get("cmn-countries", {
                    params: {
                        PageNumber: 1,
                        PageSize: 1000,
                    },
                });
                this.countries = extractItems(res).map(c => ({ id: c.id ?? c.Id, name: c.name ?? c.Name })).filter((c) => c.id);
                return this.countries;
            } catch (err) {
                console.warn("Failed to load Countries", err);
                return [];
            }
        },

        async getNextSupplierCode() {
            try {
                const loadedCount = this.suppliers.length || 0;
                const knownTotal = Number(this.pagination?.total || 0);
                const pageSize = Math.max(knownTotal, loadedCount, 1000);
                const res = await api.get(ENDPOINT, {
                    params: {
                        PageNumber: 1,
                        PageSize: pageSize,
                        SortColumn: "code",
                        SortDirection: "desc",
                    },
                });
                const suppliers = extractItems(res).map(normalizeSupplier);
                return generateNextSupplierCode(suppliers.length ? suppliers : this.suppliers);
            } catch (err) {
                if (this.suppliers.length) {
                    return generateNextSupplierCode(this.suppliers);
                }

                this.error = getApiErrorMessage(err, "Failed to generate Supplier code");
                toastr.error(this.error);
                throw err;
            }
        },

        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                return this.fetchSuppliers(page);
            }
        },

        async addSupplier(payload) {
            this.submitting = true;
            this.clearErrors();

            try {
                const res = await api.post(ENDPOINT, buildSupplierPayload(payload));
                const newSupplier = extractEntity(res);
                this.suppliers.unshift(newSupplier);
                this.pagination.total += 1;
                toastr.success("Supplier created successfully");
                return newSupplier;
            } catch (err) {
                this.errors = getApiValidationErrors(err) || {};
                this.error = getApiErrorMessage(err, "Failed to create Supplier");
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        async updateSupplier(payload) {
            this.submitting = true;
            this.clearErrors();

            try {
                const res = await api.patch(`${ENDPOINT}/${payload.id}`, buildSupplierPayload(payload));
                const updatedSupplier = extractEntity(res);
                const index = this.suppliers.findIndex((supplier) => String(supplier.id) === String(payload.id));

                if (index !== -1) {
                    this.suppliers.splice(index, 1, updatedSupplier);
                }

                toastr.success("Supplier updated successfully");
                return updatedSupplier;
            } catch (err) {
                this.errors = getApiValidationErrors(err) || {};
                this.error = getApiErrorMessage(err, "Update failed");
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        async deleteSupplier(id) {
            this.submitting = true;
            this.clearErrors();

            try {
                await api.delete(`${ENDPOINT}/${id}`);
                this.suppliers = this.suppliers.filter((supplier) => supplier.id !== id);
                this.pagination.total = Math.max((this.pagination.total || 1) - 1, 0);
                toastr.success("Supplier deleted successfully");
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
