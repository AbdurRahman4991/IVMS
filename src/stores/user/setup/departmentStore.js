import { defineStore } from "pinia";
import api from "../../../plugins/axios";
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
                const res = await api.get("hrm-departments", { params });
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

        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                return this.fetchDepartments(page);
            }

            return Promise.resolve();
        },

        resetFilters() {
            Object.assign(this.filters, defaultFilters());
        },

        async addDepartment(payload) {
            try {
                const res = await api.post("hrm-departments", payload);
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

        async updateDepartment(payload) {
            try {
                const res = await api.patch(`hrm-departments/${payload.id}`, payload);
                const updatedDepartment = extractData(res);

                const index = this.departments.findIndex((department) => department.id === payload.id);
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
