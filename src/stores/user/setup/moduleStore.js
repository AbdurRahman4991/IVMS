import { defineStore } from "pinia";
import moduleService from "@/services/moduleService";
import toastr from "toastr";

const normalizeModule = (item = {}) => ({
    ...item,
    id: item.id ?? item.smId ?? item.moduleId ?? null,
    moduleName: item.moduleName ?? item.name ?? item.sModuleName ?? "",
    displayName: item.displayName ?? item.moduleDisplayName ?? item.sModuleDisplayName ?? "",
    status: item.status ?? item.isActive ?? item.sStatus ?? true,
    initialDate: item.initialDate ?? item.createdAt ?? item.initDate ?? null,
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
    moduleName: payload.moduleName?.trim?.() ?? payload.moduleName ?? "",
    displayName: payload.displayName?.trim?.() ?? payload.displayName ?? "",
    remarks: payload.remarks?.trim?.() ?? payload.remarks ?? "",
    status: payload.status === "1" ? true : payload.status === "0" ? false : !!payload.status,
    initialDate: payload.initialDate || null,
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

    getters: {
        moduleList: (state) => state.modules,
        isLoading: (state) => state.loading,
        isSubmitting: (state) => state.submitting,
    },

    actions: {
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

        async fetchModuleById(id) {
            this.loading = true;
            try {
                const res = await moduleService.getModuleById(id);
                this.selectedModule = normalizeModule(res?.data?.data ?? res?.data ?? {});
                return this.selectedModule;
            } catch (err) {
                console.error(err);
                toastr.error(err.response?.data?.message || "Failed to load module");
                throw err;
            } finally {
                this.loading = false;
            }
        },

        async createModule(payload) {
            this.submitting = true;
            this.errors = {};
            try {
                const res = await moduleService.createModule(normalizePayload(payload));
                toastr.success("Module created successfully");
                await this.fetchModules(1);
                return res.data;
            } catch (err) {
                this.errors = err.response?.data?.errors || err.response?.data?.validationErrors || {};
                toastr.error(err.response?.data?.message || "Failed to create module");
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        async updateModule(id, payload) {
            this.submitting = true;
            this.errors = {};
            try {
                await moduleService.updateModule(id, normalizePayload(payload));
                toastr.success("Module updated successfully");
                await this.fetchModules(this.pagination.current_page);
            } catch (err) {
                this.errors = err.response?.data?.errors || err.response?.data?.validationErrors || {};
                toastr.error(err.response?.data?.message || "Update failed");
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
                const currentPage = this.pagination.current_page > 1 && this.modules.length === 1
                    ? this.pagination.current_page - 1
                    : this.pagination.current_page;
                await this.fetchModules(currentPage);
            } catch (err) {
                toastr.error(err.response?.data?.message || "Delete failed");
                throw err;
            } finally {
                this.loading = false;
            }
        },

        resetSelectedModule() {
            this.selectedModule = null;
            this.errors = {};
        },

        resetFilters() {
            Object.assign(this.filters, defaultFilters());
        },

        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                return this.fetchModules(page);
            }

            return Promise.resolve();
        }
    },
});
