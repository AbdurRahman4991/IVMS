import { defineStore } from "pinia";
import api from "../../../plugins/axios";
import hrmCompanyDepartmentService from "@/services/hrmCompanyDepartmentService";
import departmentService from "@/services/departmentService";
import toastr from "toastr";

const defaultFilters = () => ({
    SearchTerm: "",
    SortColumn: "name",
    SortDirection: "asc",
});

const cleanParams = (params = {}) => Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== "" && value !== null && value !== undefined)
);

const extractData = (response) => response?.data?.data ?? response?.data?.Data ?? response?.data ?? {};
const normalizeDepartment = (department = {}) => ({
    ...department,
    id: department.id ?? department.Id ?? department.departmentId ?? department.DepartmentId ?? null,
    name: department.name ?? department.Name ?? department.departmentName ?? department.DepartmentName ?? "",
    shortName: department.shortName ?? department.ShortName ?? department.short_name ?? department.code ?? department.Code ?? "",
    companyId: department.companyId ?? department.CompanyId ?? department.cmnCompanyId ?? department.CmnCompanyId ?? null,
    companyName: department.companyName ?? department.CompanyName ?? "",
    companies: department.companies ?? department.Companies ?? [],
    companyIds: department.companyIds ?? department.CompanyIds ?? department.company_ids ?? [],
});
const extractItems = (response) => {
    const root = response?.data || {};
    const data = extractData(response);

    if (Array.isArray(data?.items)) return data.items;
    if (Array.isArray(data?.Items)) return data.Items;
    if (Array.isArray(root?.items)) return root.items;
    if (Array.isArray(root?.Items)) return root.Items;
    if (Array.isArray(data)) return data;
    if (Array.isArray(root)) return root;

    return [];
};

const extractCompanyId = (item = {}) => {
    const company = item.company ?? item.Company ?? item.cmnCompany ?? item.CmnCompany ?? {};
    const value = item.companyId
        ?? item.CompanyId
        ?? item.cmnCompanyId
        ?? item.CmnCompanyId
        ?? item.companyID
        ?? item.CompanyID
        ?? company.id
        ?? company.Id
        ?? company.companyId
        ?? company.CompanyId
        ?? company.cmnCompanyId
        ?? company.CmnCompanyId
        ?? null;

    const id = Number(value);
    return Number.isFinite(id) && id > 0 ? id : null;
};

const normalizeErrors = (errors = {}) => Object.fromEntries(
    Object.entries(errors).map(([key, value]) => [
        key.charAt(0).toLowerCase() + key.slice(1),
        Array.isArray(value) ? value : [value],
    ])
);

const extractErrors = (err) => normalizeErrors(
    err.response?.data?.validationErrors
    ?? err.response?.data?.ValidationErrors
    ?? err.response?.data?.errors
    ?? err.response?.data?.Errors
    ?? {}
);

const getErrorMessage = (err, fallback) => {
    const validationMessage = Object.values(extractErrors(err)).flat().find(Boolean);
    return validationMessage || err.response?.data?.message || err.message || fallback;
};

const sortDepartments = (departments = [], sortColumn = "name", sortDirection = "asc") => {
    const column = sortColumn || "name";
    const direction = String(sortDirection || "asc").toLowerCase();

    return [...departments].sort((a, b) => {
        const result = String(a?.[column] ?? "").localeCompare(String(b?.[column] ?? ""), undefined, {
            numeric: true,
            sensitivity: "base",
        });

        return direction === "desc" ? -result : result;
    });
};

const cleanCreatePayload = (payload = {}) => ({
    companyIds: [...new Set((payload.companyIds || []).map(Number).filter(id => Number.isFinite(id) && id > 0))],
    name: payload.name,
    shortName: payload.shortName,
});

const cleanUpdatePayload = (payload = {}) => {
    return {
        companyIds: [...new Set((payload.companyIds || []).map(Number).filter(id => Number.isFinite(id) && id > 0))],
        name: payload.name,
        shortName: payload.shortName,
    };
};

export const useDepartmentStore = defineStore("department", {
    state: () => ({
        departments: [],
        loading: false,
        error: null,
        filters: defaultFilters(),
        errors: {},
        pagination: {
            current_page: 1,
            last_page: 1,
            per_page: 100,
            total: 0,
        },
        submitting: false
    }),

    actions: {
        clearErrors() {
            this.errors = {};
            this.error = null;
        },

        async fetchDepartments(page = 1) {
            this.loading = true;
            this.clearErrors();

            const params = cleanParams({
                PageNumber: page,
                PageSize: this.pagination.per_page,
                ...this.filters,
            });

            try {
                const res = await departmentService.getDepartments(params);
                const data = extractData(res);

                this.departments = sortDepartments(
                    extractItems(res).map(normalizeDepartment),
                    this.filters.SortColumn,
                    this.filters.SortDirection
                );
                this.pagination = {
                    current_page: data.pageNumber || data.PageNumber || 1,
                    last_page: data.totalPages || data.TotalPages || 1,
                    per_page: data.pageSize || data.PageSize || this.pagination.per_page,
                    total: data.totalCount || data.TotalCount || this.departments.length || 0,
                };
            } catch (err) {
                this.error = getErrorMessage(err, "Failed to fetch departments");
                console.error("Fetch failed:", err);
                toastr.error(this.error);
            } finally {
                this.loading = false;
            }
        },

        async syncDepartmentCompanies(payload) {
            this.submitting = true;
            try {
                await hrmCompanyDepartmentService.syncDepartmentCompanies(payload);
                toastr.success("Companies assigned to department successfully");
                await this.fetchDepartments(this.pagination.current_page);
                return true;
            } catch (err) {
                console.error("Sync failed:", err);
                toastr.error(err.response?.data?.message || "Failed to assign companies");
                return false;
            } finally {
                this.submitting = false;
            }
        },

        async getAssignedCompanyIds(departmentId) {
            try {
                const res = await hrmCompanyDepartmentService.getAssignedCompanies(departmentId);
                const data = extractData(res);
                const companies = data.assignedCompanyIds
                    || data.AssignedCompanyIds
                    || data.companyIds
                    || data.CompanyIds
                    || data.assignedCompanies
                    || data.AssignedCompanies
                    || data.companies
                    || data.Companies
                    || data.items
                    || data.Items
                    || (Array.isArray(data) ? data : []);

                return [...new Set(companies
                    .map(company => typeof company === "number" || typeof company === "string" ? Number(company) : extractCompanyId(company))
                    .filter(id => Number.isFinite(Number(id)) && Number(id) > 0)
                    .map(Number))];
            } catch (err) {
                console.error("Fetch assigned companies failed:", err);
                return [];
            }
        },

        async getDepartmentById(id) {
            this.loading = true;
            try {
                const res = await departmentService.getDepartmentById(id);
                return normalizeDepartment(extractData(res));
            } catch (err) {
                console.error("Fetch department failed:", err);
                toastr.error(err.response?.data?.message || "Failed to fetch department");
                return null;
            } finally {
                this.loading = false;
            }
        },

        resetFilters() {
            Object.assign(this.filters, defaultFilters());
        },

        async addDepartment(payload) {
            this.submitting = true;
            this.clearErrors();
            try {
                const res = await departmentService.createDepartment(cleanCreatePayload(payload));
                const newDepartment = normalizeDepartment(extractData(res));

                this.departments.unshift(newDepartment);
                toastr.success("Department created successfully");

                return newDepartment;
            } catch (err) {
                console.error("Add failed:", err);
                this.errors = extractErrors(err);
                this.error = getErrorMessage(err, "Failed to create department");
                toastr.error(this.error);
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        async updateDepartment(id, payload) {
            this.submitting = true;
            this.clearErrors();
            try {
                const res = await departmentService.updateDepartment(id, cleanUpdatePayload(payload));
                const updatedDepartment = normalizeDepartment(extractData(res));

                const index = this.departments.findIndex((department) => String(department.id) === String(id));
                if (index !== -1) {
                    this.departments.splice(index, 1, updatedDepartment);
                }

                toastr.success("Department updated successfully");
                return updatedDepartment;
            } catch (err) {
                console.error("Update failed:", err);
                this.errors = extractErrors(err);
                this.error = getErrorMessage(err, "Update failed");
                toastr.error(this.error);
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        async deleteDepartment(id) {
            try {
                await api.delete(`hrm-departments/${id}`);
                this.departments = this.departments.filter((department) => department.id !== id);
                toastr.success("Department deleted successfully");
            } catch (err) {
                console.error("Delete failed:", err);
                toastr.error(err.response?.data?.message || "Delete failed");
                throw err;
            }
        },
    },
});
