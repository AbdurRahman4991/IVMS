import { defineStore } from "pinia";
import api from "../../../plugins/axios";
import hrmCompanyDepartmentService from "@/services/hrmCompanyDepartmentService";
import departmentService from "@/services/departmentService";
import toastr from "toastr";

const defaultFilters = () => ({
    SearchTerm: "",
    SortColumn: "",
    SortDirection: "",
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

const getErrorMessage = (err, fallback) => err.response?.data?.message || err.message || fallback;

const extractErrors = (err) => err.response?.data?.errors || {};

const cleanCreatePayload = (payload = {}) => ({
    name: payload.name,
    shortName: payload.shortName,
});

const cleanUpdatePayload = (payload = {}) => {
    const data = {
        name: payload.name,
        shortName: payload.shortName,
    };

    if (Array.isArray(payload.companyIds)) {
        data.companyIds = payload.companyIds.map(Number).filter(Number.isFinite);
    }

    return data;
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

                this.departments = extractItems(res).map(normalizeDepartment);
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
                const companies = data.assignedCompanies || data.companies || data.items || (Array.isArray(data) ? data : []);
                return companies.map(c => c.companyId || c.id || c.CompanyId).filter(Boolean);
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
