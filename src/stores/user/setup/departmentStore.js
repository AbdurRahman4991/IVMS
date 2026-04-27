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

export const useDepartmentStore = defineStore("department", {
    state: () => ({
        departments: [],
        loading: false,
        error: null,
        filters: defaultFilters(),
        pagination: {
            current_page: 1,
            last_page: 1,
            per_page: 100,
            total: 0,
        },
        submitting: false
    }),

    actions: {
        async fetchDepartments(page = 1) {
            this.loading = true;
            this.error = null;

            const params = cleanParams({
                PageNumber: page,
                PageSize: this.pagination.per_page,
                ...this.filters,
            });

            try {
                const res = await departmentService.getDepartments(params);
                const data = extractData(res);

                this.departments = extractItems(res);
                this.pagination = {
                    current_page: data.pageNumber || data.PageNumber || 1,
                    last_page: data.totalPages || data.TotalPages || 1,
                    per_page: data.pageSize || data.PageSize || this.pagination.per_page,
                    total: data.totalCount || data.TotalCount || this.departments.length || 0,
                };
            } catch (err) {
                this.error = err.response?.data?.message || "Failed to fetch departments";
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
                return extractData(res);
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
            try {
                const res = await departmentService.createDepartment(payload);
                const newDepartment = extractData(res);

                this.departments.unshift(newDepartment);
                toastr.success("Department created successfully");

                return newDepartment;
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create department");
                throw err;
            }
        },

        async updateDepartment(id, payload) {
            try {
                const res = await departmentService.updateDepartment(id, payload);
                const updatedDepartment = extractData(res);

                const index = this.departments.findIndex((department) => department.id === id);
                if (index !== -1) {
                    this.departments.splice(index, 1, updatedDepartment);
                }

                toastr.success("Department updated successfully");
            } catch (err) {
                console.error("Update failed:", err);
                toastr.error(err.response?.data?.message || "Update failed");
                throw err;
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
