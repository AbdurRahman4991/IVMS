import { defineStore } from "pinia";
import moduleService from "@/services/moduleService";
import toastr from "toastr";

const normalizeValidationErrors = (backendErrors) => {
    if (!backendErrors || typeof backendErrors !== "object") {
        return {};
    }
    return Object.entries(backendErrors).reduce((acc, [key, value]) => {
        acc[key] = Array.isArray(value) ? value[0] : value;
        return acc;
    }, {});
};

const normalizeModule = (item = {}) => ({
    ...item,
    id: item.id ?? item.smId ?? item.moduleId ?? null,
    moduleName: item.moduleName ?? item.name ?? item.sModuleName ?? "",
    displayName: item.displayName ?? item.moduleDisplayName ?? item.sModuleDisplayName ?? "",
    status: item.status ?? item.isActive ?? item.sStatus ?? true,
    initialDate: item.initialDate ?? item.initDate ?? item.createdAt ?? null,
    remarks: item.remarks ?? item.remark ?? item.note ?? "",
});

const extractModuleItems = (response) => {
    const root = response?.data ?? {};
    const data = root?.data ?? root;

    if (Array.isArray(data?.items)) return data.items.map(normalizeModule);
    if (Array.isArray(root?.items)) return root.items.map(normalizeModule);
    if (Array.isArray(data)) return data.map(normalizeModule);
    if (Array.isArray(root)) return root.map(normalizeModule);

    return [];
};

const extractPagination = (response, fallbackPerPage = 10) => {
    const root = response?.data ?? {};
    const data = root?.data ?? {};

    return {
        current_page: data.pageNumber || root.pageNumber || 1,
        last_page: data.totalPages || root.totalPages || 1,
        per_page: data.pageSize || root.pageSize || fallbackPerPage,
        total: data.totalCount || root.totalCount || 0,
    };
};

const defaultFilters = () => ({
    SearchTerm: "",
    SortColumn: "",
    SortDirection: "",
});

const cleanParams = (params = {}) => {
    return Object.fromEntries(
        Object.entries(params).filter(([, value]) => value !== "" && value !== null && value !== undefined)
    );
};

const normalizePayload = (payload = {}) => ({
    // REVERTED to match the user's provided schema (No 's' prefix in request body)
    moduleName: payload.moduleName?.trim?.() ?? "",
    displayName: payload.displayName?.trim?.() ?? "",
    status: !!payload.status,
    initialDate: payload.initialDate || new Date().toISOString(),
    remarks: payload.remarks?.trim?.() ?? "",
});

export const useModuleStore = defineStore("module", {
    state: () => ({
        modules: [],
        selectedModule: null,
        loading: false,
        submitting: false,
        error: null,
        errors: {},
        filters: defaultFilters(),
        pagination: {
            current_page: 1,
            last_page: 1,
            per_page: 10,
            total: 0,
        },
    }),

    actions: {
        clearErrors() {
            this.errors = {};
            this.error = null;
        },

        async fetchModules(page = 1) {
            this.loading = true;
            this.error = null;
            try {
                const params = cleanParams({
                    PageNumber: page,
                    PageSize: this.pagination.per_page,
                    ...this.filters,
                });
                const res = await moduleService.getModules(params);

                this.modules = extractModuleItems(res);
                this.pagination = extractPagination(res, this.pagination.per_page);
            } catch (err) {
                this.error = "Failed to load modules";
                console.error(err);
                toastr.error(this.error);
            } finally {
                this.loading = false;
            }
        },

        async createModule(payload) {
            this.submitting = true;
            this.clearErrors();
            try {
                const res = await moduleService.createModule(normalizePayload(payload));
                toastr.success("Module created successfully");
                await this.fetchModules(1);
                return res.data;
            } catch (err) {
                if (err.response?.status === 422 || err.response?.status === 400 || err.response?.status === 500) {
                    this.errors = normalizeValidationErrors(err.response?.data?.errors || err.response?.data?.validationErrors || {});
                }
                this.error = err.response?.data?.message || "Failed to create module";
                toastr.error(this.error);
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        async updateModule(id, payload) {
            this.submitting = true;
            this.clearErrors();
            try {
                // PATCH might need the ID in the body as well based on schema, but usually it's in the URL.
                // The schema showed "id": "stri" in the body.
                const body = { id, ...normalizePayload(payload) };
                await moduleService.updateModule(id, body);
                toastr.success("Module updated successfully");
                await this.fetchModules(this.pagination.current_page);
            } catch (err) {
                if (err.response?.status === 422 || err.response?.status === 400 || err.response?.status === 500) {
                    this.errors = normalizeValidationErrors(err.response?.data?.errors || err.response?.data?.validationErrors || {});
                }
                this.error = err.response?.data?.message || "Update failed";
                toastr.error(this.error);
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        async deleteModule(id) {
            this.loading = true;
            try {
                await moduleService.deleteModule(id);
                toastr.success("Module deleted successfully");
                await this.fetchModules(1);
            } catch (err) {
                toastr.error(err.response?.data?.message || "Delete failed");
                throw err;
            } finally {
                this.loading = false;
            }
        },

        resetFilters() {
            Object.assign(this.filters, defaultFilters());
        },
    },
});
