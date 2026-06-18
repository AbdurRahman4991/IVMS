import { defineStore } from "pinia";
import api from "../../../plugins/axios";
import toastr from "toastr";
import { getApiErrorMessage, getApiValidationErrors } from '../../../utils/errorHandler';

const ENDPOINT = "inv-item-grades";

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

const normalizeGrade = (grade = {}) => {
    const gradeName = grade.grade ?? grade.Grade ?? grade.name ?? grade.Name ?? grade.gradeName ?? grade.GradeName ?? "";

    return {
        ...grade,
        id: grade.id ?? grade.Id ?? null,
        customCode: grade.customCode ?? grade.CustomCode ?? grade.custom_code ?? grade.code ?? grade.Code ?? "",
        grade: gradeName,
        name: gradeName,
        status: normalizeStatus(grade.status ?? grade.Status ?? grade.active ?? grade.Active ?? grade.isActive ?? grade.IsActive),
    };
};

const extractEntity = (response) => normalizeGrade(response?.data?.data || response?.data?.Data || response?.data || response);

export const useGradeStore = defineStore("grade", {
    state: () => ({
        grades: [],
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

        async fetchGrades(page = 1) {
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
                this.grades = extractItems(res).map(normalizeGrade);
                this.pagination = extractPagination(res, this.pagination.per_page);
            } catch (err) {
                this.error = "Failed to load grades";
                toastr.error(getApiErrorMessage(err, "Failed to load Grades"));
                throw err;
            } finally {
                this.loading = false;
            }
        },

        async fetchGrade(id) {
            this.loading = true;
            this.clearErrors();

            try {
                const res = await api.get(`${ENDPOINT}/${id}`);
                return extractEntity(res);
            } catch (err) {
                this.error = "Failed to load grade";
                toastr.error(getApiErrorMessage(err, "Failed to load Grade"));
                throw err;
            } finally {
                this.loading = false;
            }
        },

        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                this.fetchGrades(page);
            }
        },

        async gradeNameExists(name, excludeId = null) {
            const normalizedName = String(name ?? "").trim().replace(/\s+/g, " ").toLowerCase();
            if (!normalizedName) return false;

            const isSameGradeName = (grade) => {
                const gradeName = grade?.grade || grade?.name || grade?.gradeName || grade?.GradeName;
                const sameName = String(gradeName ?? "").trim().replace(/\s+/g, " ").toLowerCase() === normalizedName;
                const sameId = excludeId !== null && excludeId !== undefined && String(grade?.id ?? grade?.Id) === String(excludeId);
                return sameName && !sameId;
            };

            if (this.grades.some(isSameGradeName)) {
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

                return extractItems(res).some(isSameGradeName);
            } catch (err) {
                console.warn("Grade name check failed; allowing save to continue.", err);
                return false;
            }
        },

        async addGrade(payload) {
            this.submitting = true;
            this.clearErrors();

            try {
                const res = await api.post(ENDPOINT, cleanPayload(payload));
                const newGrade = extractEntity(res);

                this.grades.unshift(newGrade);
                toastr.success("Grade created successfully");

                return newGrade;
            } catch (err) {
                console.error("Add failed:", err);
                this.errors = getApiValidationErrors(err) || {};
                this.error = getApiErrorMessage(err, "Failed to create Grade");
                toastr.error(getApiErrorMessage(err, "Failed to create Grade"));
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        async updateGrade(payload) {
            this.submitting = true;
            this.clearErrors();

            try {
                const res = await api.patch(`${ENDPOINT}/${payload.id}`, cleanPayload(payload));
                const updatedGrade = extractEntity(res);

                const index = this.grades.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.grades.splice(index, 1, updatedGrade);
                }

                toastr.success("Grade updated successfully");
            } catch (err) {
                console.error("Update failed:", err);
                this.errors = getApiValidationErrors(err) || {};
                this.error = getApiErrorMessage(err, "Update failed");
                toastr.error(getApiErrorMessage(err, "Update failed"));
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        async deleteGrade(id) {
            this.submitting = true;
            this.clearErrors();

            try {
                await api.delete(`${ENDPOINT}/${id}`);
                this.grades = this.grades.filter(t => t.id !== id);
                this.pagination.total = Math.max((this.pagination.total || 1) - 1, 0);
                toastr.success("Grade deleted successfully");
            } catch (err) {
                console.error("Delete failed:", err);
                this.error = getApiErrorMessage(err, "Delete failed");
                toastr.error(getApiErrorMessage(err, "Delete failed"));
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
