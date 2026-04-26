import { defineStore } from "pinia";
import approvalProcessLevelService from "@/services/approvalProcessLevelService";
import toastr from "toastr";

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

const extractPagination = (response, fallbackPerPage = 10) => {
    const root = response?.data || {};
    const data = root?.data || root?.Data || {};

    return {
        current_page: data.pageNumber || data.PageNumber || root.pageNumber || root.PageNumber || 1,
        last_page: data.totalPages || data.TotalPages || root.totalPages || root.TotalPages || 1,
        per_page: data.pageSize || data.PageSize || root.pageSize || root.PageSize || fallbackPerPage,
        total: data.totalCount || data.TotalCount || root.totalCount || root.TotalCount || extractItems(response).length || 0,
        hasPreviousPage: data.hasPreviousPage ?? false,
        hasNextPage: data.hasNextPage ?? false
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

export const useApprovalProcessLevelStore = defineStore("approvalProcessLevel", {
    state: () => ({
        items: [],
        selectedItem: null,
        loading: false,
        submitting: false,
        error: null,
        pagination: {
            current_page: 1,
            last_page: 1,
            per_page: 10,
            total: 0,
            hasPreviousPage: false,
            hasNextPage: false
        },
        filters: defaultFilters(),
    }),

    actions: {
        async fetchProcessLevels(page = 1) {
            this.loading = true;
            this.error = null;
            try {
                const params = cleanParams({
                    PageNumber: page,
                    PageSize: this.pagination.per_page,
                    ...this.filters,
                });

                const res = await approvalProcessLevelService.getProcessLevels(params);

                this.items = extractItems(res);
                this.pagination = extractPagination(res, this.pagination.per_page);
            } catch (err) {
                this.error = "Failed to load process levels";
                console.error(err);
            } finally {
                this.loading = false;
            }
        },

        async fetchProcessLevelById(id) {
            this.loading = true;
            try {
                const res = await approvalProcessLevelService.getProcessLevelById(id);
                this.selectedItem = res.data?.data || res.data;
                return this.selectedItem;
            } catch (err) {
                console.error(err);
            } finally {
                this.loading = false;
            }
        },

        async createProcessLevel(payload) {
            this.submitting = true;
            try {
                const res = await approvalProcessLevelService.createProcessLevel(payload);
                toastr.success("Process level created successfully");
                await this.fetchProcessLevels(1);
                return res.data;
            } catch (err) {
                toastr.error(err.response?.data?.message || "Failed to create process level");
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        async updateProcessLevel(id, payload) {
            this.submitting = true;
            try {
                await approvalProcessLevelService.updateProcessLevel(id, payload);
                toastr.success("Process level updated successfully");
                await this.fetchProcessLevels(this.pagination.current_page);
            } catch (err) {
                toastr.error(err.response?.data?.message || "Update failed");
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        async deleteProcessLevel(id) {
            this.loading = true;
            try {
                await approvalProcessLevelService.deleteProcessLevel(id);
                toastr.success("Process level deleted successfully");
                await this.fetchProcessLevels(this.pagination.current_page);
            } catch (err) {
                toastr.error(err.response?.data?.message || "Delete failed");
            } finally {
                this.loading = false;
            }
        },

        resetFilters() {
            Object.assign(this.filters, defaultFilters());
        },
    },
});
