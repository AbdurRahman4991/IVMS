import { defineStore } from "pinia";
import api from "../../../plugins/axios";
import toastr from "toastr";
import { getApiErrorMessage, getApiValidationErrors } from "../../../utils/errorHandler";

const ENDPOINT = "vehicals";

const getDefaultFilters = () => ({
    SearchTerm: "",
    SortColumn: "vehicalNo",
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
    const preparedPayload = {
        id: firstDefined(payload.id, payload.Id, payload.ID),
        vehicalNo: firstDefined(payload.vehical_no, payload.vehicalNo, payload.VehicalNo, payload.Vehical_No),
        vehicalRegNo: firstDefined(payload.vehical_reg_no, payload.vehicalRegNo, payload.VehicalRegNo, payload.Vehical_Reg_No),
        department: firstDefined(payload.department, payload.Department),
        employee: firstDefined(payload.employee, payload.Employee),
        workingUnit: firstDefined(payload.working_unit, payload.workingUnit, payload.WorkingUnit, payload.Working_Unit),
        division: firstDefined(payload.division, payload.Division),
        nameOfDriver: firstDefined(payload.name_of_driver, payload.nameOfDriver, payload.NameOfDriver, payload.Name_Of_Driver),
        employeeId: firstDefined(payload.employee_id, payload.employeeId, payload.EmployeeId, payload.Employee_Id),
        isActive: firstDefined(payload.is_active, payload.isActive, payload.IsActive),
    };
    const data = {};

    Object.entries(preparedPayload).forEach(([key, value]) => {
        const isEmptyString = typeof value === "string" && value.trim() === "";
        const isNullish = value === null || value === undefined;

        if (!isEmptyString && !isNullish) {
            data[key] = key === "vehicalNo" ? normalizeUpperText(value) : typeof value === "string" ? value.trim() : value;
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

const normalizeActive = (value) => {
    if (typeof value === "boolean") return value;
    if (typeof value === "number") return value === 1;
    const text = String(value ?? "true").toLowerCase();
    return text === "true" || text === "1" || text === "active";
};

const normalizeText = (value) => String(value ?? "").trim();
const normalizeUpperText = (value) => normalizeText(value).toUpperCase();

const normalizeVehical = (vehical = {}) => ({
    ...vehical,
    id: vehical.id ?? vehical.ID ?? vehical.Id ?? null,
    vehical_no: normalizeUpperText(vehical.vehical_no ?? vehical.vehicalNo ?? vehical.VehicalNo ?? vehical.Vehical_No),
    vehical_reg_no: normalizeText(vehical.vehical_reg_no ?? vehical.vehicalRegNo ?? vehical.VehicalRegNo ?? vehical.Vehical_Reg_No),
    department: normalizeText(vehical.department ?? vehical.Department),
    employee: normalizeText(vehical.employee ?? vehical.Employee),
    working_unit: normalizeText(vehical.working_unit ?? vehical.workingUnit ?? vehical.WorkingUnit ?? vehical.Working_Unit),
    division: normalizeText(vehical.division ?? vehical.Division),
    name_of_driver: normalizeText(vehical.name_of_driver ?? vehical.nameOfDriver ?? vehical.NameOfDriver ?? vehical.Name_Of_Driver),
    employee_id: normalizeText(vehical.employee_id ?? vehical.employeeId ?? vehical.EmployeeId ?? vehical.Employee_Id),
    is_active: normalizeActive(vehical.is_active ?? vehical.isActive ?? vehical.IsActive),
    cmn_company_id: vehical.cmn_company_id ?? vehical.cmnCompanyId ?? vehical.CmnCompanyId ?? null,
});

const extractEntity = (response) => normalizeVehical(response?.data?.data || response?.data?.Data || response?.data || response);

export const useVehicalStore = defineStore("vehical", {
    state: () => ({
        vehicals: [],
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

        async fetchVehicals(page = 1) {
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
                this.vehicals = extractItems(res).map(normalizeVehical);
                this.pagination = extractPagination(res, this.pagination.per_page);
                return this.vehicals;
            } catch (err) {
                this.error = getApiErrorMessage(err, "Failed to load Vehicals");
                toastr.error(this.error);
                throw err;
            } finally {
                this.loading = false;
            }
        },

        async fetchVehical(id) {
            this.loading = true;
            this.clearErrors();

            try {
                const res = await api.get(`${ENDPOINT}/${id}`);
                return extractEntity(res);
            } catch (err) {
                this.error = getApiErrorMessage(err, "Failed to load Vehical");
                toastr.error(this.error);
                throw err;
            } finally {
                this.loading = false;
            }
        },

        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                return this.fetchVehicals(page);
            }
        },

        async vehicalNoExists(vehicalNo, excludeId = null) {
            const normalizedNo = normalizeUpperText(vehicalNo);
            if (!normalizedNo) return false;

            const isSameVehicalNo = (vehical) => {
                const normalizedVehical = normalizeVehical(vehical);
                const sameNo = normalizeUpperText(normalizedVehical.vehical_no) === normalizedNo;
                const sameId = excludeId !== null && excludeId !== undefined && String(normalizedVehical.id) === String(excludeId);
                return sameNo && !sameId;
            };

            if (this.vehicals.some(isSameVehicalNo)) {
                return true;
            }

            try {
                const res = await api.get(ENDPOINT, {
                    params: {
                        SearchTerm: vehicalNo,
                        PageNumber: 1,
                        PageSize: 1000,
                    },
                    skipCompanyContext: true,
                });

                return extractItems(res).some(isSameVehicalNo);
            } catch (err) {
                console.warn("Vehical no check failed; allowing save to continue.", err);
                return false;
            }
        },

        async addVehical(payload) {
            this.submitting = true;
            this.clearErrors();

            try {
                const res = await api.post(ENDPOINT, cleanPayload(payload));
                const newVehical = extractEntity(res);
                this.vehicals.unshift(newVehical);
                this.pagination.total += 1;
                toastr.success("Vehical created successfully");
                return newVehical;
            } catch (err) {
                this.errors = getApiValidationErrors(err) || {};
                this.error = getApiErrorMessage(err, "Failed to create Vehical");
                toastr.error(this.error);
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        async updateVehical(payload) {
            this.submitting = true;
            this.clearErrors();

            try {
                const res = await api.patch(`${ENDPOINT}/${payload.id}`, cleanPayload(payload));
                const updatedVehical = extractEntity(res);
                const index = this.vehicals.findIndex((item) => String(item.id) === String(payload.id));

                if (index !== -1) {
                    this.vehicals.splice(index, 1, updatedVehical);
                }

                toastr.success("Vehical updated successfully");
                return updatedVehical;
            } catch (err) {
                this.errors = getApiValidationErrors(err) || {};
                this.error = getApiErrorMessage(err, "Update failed");
                toastr.error(this.error);
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        async deleteVehical(id) {
            this.submitting = true;
            this.clearErrors();

            try {
                await api.delete(`${ENDPOINT}/${id}`);
                this.vehicals = this.vehicals.filter((item) => item.id !== id);
                this.pagination.total = Math.max((this.pagination.total || 1) - 1, 0);
                toastr.success("Vehical deleted successfully");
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
