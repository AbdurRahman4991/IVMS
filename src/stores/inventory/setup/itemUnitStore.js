import { defineStore } from "pinia";
import api from "../../../plugins/axios";
import toastr from "toastr";
import { getApiErrorMessage, getApiValidationErrors } from "@/utils/errorHandler";

const ENDPOINT = "inv-units";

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

const firstDefined = (...values) => values.find((value) => value !== undefined);

const normalizeBoolean = (value, fallback = false) => {
    if (value === undefined || value === null || value === "") return fallback;
    if (typeof value === "boolean") return value;

    const normalized = String(value).trim().toLowerCase();
    if (["1", "true", "yes", "y"].includes(normalized)) return true;
    if (["0", "false", "no", "n"].includes(normalized)) return false;

    return Boolean(value);
};

const buildUnitPayload = (payload = {}) => cleanPayload({
    id: firstDefined(payload.id, payload.Id),
    Name: firstDefined(payload.Name, payload.name, payload.unitName, payload.UnitName),
    ShortName: firstDefined(payload.ShortName, payload.shortName, payload.short_name, payload.code, payload.Code),
    ConversionValue: firstDefined(payload.ConversionValue, payload.conversionValue, payload.conversion_value),
    BaseUnitId: firstDefined(payload.BaseUnitId, payload.baseUnitId, payload.base_unit_id),
    IsAtActual: normalizeBoolean(firstDefined(
        payload.IsAtActual,
        payload.isAtActual,
        payload.is_at_actual,
        payload.Isatactual,
    )),
    Status: normalizeBoolean(firstDefined(payload.Status, payload.status, payload.active, payload.isActive), true),
});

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

const normalizeUnit = (unit = {}) => ({
    ...unit,
    id: unit.id ?? unit.Id ?? null,
    name: unit.name ?? unit.Name ?? unit.unitName ?? unit.UnitName ?? "",
    short_name: unit.short_name ?? unit.shortName ?? unit.ShortName ?? unit.code ?? unit.Code ?? "",
    conversion_value: unit.conversion_value ?? unit.conversionValue ?? unit.ConversionValue ?? "1.00",
    base_unit_id: unit.base_unit_id ?? unit.baseUnitId ?? unit.BaseUnitId ?? null,
    base_unit_name: unit.base_unit_name ?? unit.baseUnitName ?? unit.BaseUnitName ?? unit.baseUnit?.name ?? "",
    is_at_actual: normalizeBoolean(unit.is_at_actual ?? unit.isAtActual ?? unit.IsAtActual ?? unit.Isatactual),
    status: normalizeStatus(unit.status ?? unit.active ?? unit.isActive),
});

const extractEntity = (response) => normalizeUnit(response?.data?.data || response?.data?.Data || response?.data || response);

export const useItemUnitStore = defineStore("itemUnit", {
    state: () => ({
        uoms: [],
        items_units: [],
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
        setUnits(units = []) {
            let normalized = units.map(normalizeUnit);
            
            // Build a map of id -> name to find base unit names locally
            const unitMap = new Map(normalized.map(u => [String(u.id), u.name]));
            
            normalized = normalized.map(u => {
                if (!u.base_unit_name && u.base_unit_id) {
                    u.base_unit_name = unitMap.get(String(u.base_unit_id)) || "";
                }
                return u;
            });

            this.uoms = normalized;
            this.items_units = normalized;
        },

        clearErrors() {
            this.errors = {};
            this.error = null;
        },

        async fetchItemUnits(page = 1) {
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
                this.setUnits(extractItems(res));
                this.pagination = extractPagination(res, this.pagination.per_page);
                return this.uoms;
            } catch (err) {
                this.error = getApiErrorMessage(err, "Failed to load Item Units");
                toastr.error(this.error);
                throw err;
            } finally {
                this.loading = false;
            }
        },

        async fetchItemUnit(id) {
            this.loading = true;
            this.clearErrors();

            try {
                const res = await api.get(`${ENDPOINT}/${id}`);
                return extractEntity(res);
            } catch (err) {
                this.error = getApiErrorMessage(err, "Failed to load Item Unit");
                toastr.error(this.error);
                throw err;
            } finally {
                this.loading = false;
            }
        },

        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                return this.fetchItemUnits(page);
            }
        },

        async itemUnitNameExists(name, excludeId = null) {
            const normalizedName = String(name ?? "").trim().replace(/\s+/g, " ").toLowerCase();
            if (!normalizedName) return false;

            const isSameUnitName = (unit) => {
                const unitName = unit?.name ?? unit?.Name ?? unit?.unitName ?? unit?.UnitName;
                const sameName = String(unitName ?? "").trim().replace(/\s+/g, " ").toLowerCase() === normalizedName;
                const sameId = excludeId !== null && excludeId !== undefined && String(unit?.id ?? unit?.Id) === String(excludeId);
                return sameName && !sameId;
            };

            if (this.uoms.some(isSameUnitName)) {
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

                return extractItems(res).some(isSameUnitName);
            } catch (err) {
                console.warn("Item unit name check failed; allowing save to continue.", err);
                return false;
            }
        },

        async addItemUnit(payload) {
            this.submitting = true;
            this.clearErrors();

            try {
                const res = await api.post(ENDPOINT, buildUnitPayload(payload));
                const newItemUnit = extractEntity(res);
                this.setUnits([newItemUnit, ...this.uoms]);
                this.pagination.total += 1;
                toastr.success("Item Unit created successfully");
                return newItemUnit;
            } catch (err) {
                this.errors = getApiValidationErrors(err) || {};
                this.error = getApiErrorMessage(err, "Failed to create Item Unit");
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        async updateItemUnit(payload) {
            this.submitting = true;
            this.clearErrors();

            try {
                const res = await api.patch(`${ENDPOINT}/${payload.id}`, buildUnitPayload(payload));
                const updatedItemUnit = extractEntity(res);
                const index = this.uoms.findIndex((unit) => unit.id === payload.id);

                if (index !== -1) {
                    const nextUnits = [...this.uoms];
                    nextUnits.splice(index, 1, updatedItemUnit);
                    this.setUnits(nextUnits);
                }

                toastr.success("Item Unit updated successfully");
                return updatedItemUnit;
            } catch (err) {
                this.errors = getApiValidationErrors(err) || {};
                this.error = getApiErrorMessage(err, "Update failed");
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        async deleteItemUnit(id) {
            this.submitting = true;
            this.clearErrors();

            try {
                await api.delete(`${ENDPOINT}/${id}`);
                this.setUnits(this.uoms.filter((unit) => unit.id !== id));
                this.pagination.total = Math.max((this.pagination.total || 1) - 1, 0);
                toastr.success("Item Unit deleted successfully");
            } catch (err) {
                this.error = getApiErrorMessage(err, "Delete failed");
                toastr.error(this.error);
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        addItemUom(payload) {
            return this.addItemUnit(payload);
        },

        updateItemUom(payload) {
            return this.updateItemUnit(payload);
        },

        deleteItemUom(id) {
            return this.deleteItemUnit(id);
        },

        resetFilters() {
            this.filters = getDefaultFilters();
        },
    },
});
