import { defineStore } from "pinia";
import approvalService from "@/services/approvalService";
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

const extractPagination = (response) => {
    const root = response?.data || {};
    const data = root?.data || root?.Data || {};
    return {
        current_page: data.pageNumber || data.PageNumber || root.pageNumber || root.PageNumber || 1,
        last_page: data.totalPages || data.TotalPages || root.totalPages || root.TotalPages || 1,
        per_page: data.pageSize || data.PageSize || root.pageSize || root.PageSize || 10,
        total: data.totalCount || data.TotalCount || root.totalCount || root.TotalCount || 0,
    };
};

const defaultFilters = () => ({
    TransactionType: "",
    RefId: "",
    RefNo: "",
    FromDate: "",
    ToDate: "",
    ApprovalStatus: "",
    StatusId: "",
    DepartmentId: "",
    SupplierId: "",
    WarehouseId: "",
    RequestedBy: "",
    SearchTerm: "",
    SortColumn: "",
    SortDirection: ""
});

export const useApprovalStore = defineStore("approvalStore", {
    state: () => ({
        dashboard: {
            totalPending: 0,
            totalApproved: 0,
            totalRejected: 0,
            modules: []
        },
        pendingList: [],
        modules: [], // deduplicated
        pagination: { current_page: 1, last_page: 1, per_page: 10, total: 0 },
        loading: false,
        submitting: false,
        filters: defaultFilters()
    }),

    actions: {
        async fetchDashboard() {
            this.loading = true;
            try {
                const res = await approvalService.getApprovalDashboard();
                this.dashboard = res.data?.data || res.data || this.dashboard;
            } finally {
                this.loading = false;
            }
        },

        async fetchModules() {
            try {
                const res = await approvalService.getApprovalModules();
                const rawModules = extractItems(res);
                // Deduplicate by transactionTypeId
                this.modules = Array.from(
                    new Map(rawModules.map(x => [x.transactionTypeId, x])).values()
                );
            } catch (err) {
                console.error("fetchModules failed:", err);
            }
        },

        async fetchPendingList(page = 1) {
            this.loading = true;
            try {
                const params = {
                    ...this.filters,
                    PageNumber: page,
                    PageSize: this.pagination.per_page
                };
                const res = await approvalService.getPendingApprovals(params);
                this.pendingList = extractItems(res);
                this.pagination = extractPagination(res);
            } finally {
                this.loading = false;
            }
        },

        async performAction(action, payload) {
            this.submitting = true;
            try {
                let res;
                if (action === 'approve') res = await approvalService.approveApproval(payload);
                else if (action === 'reject') res = await approvalService.rejectApproval(payload);
                else if (action === 'send-back') res = await approvalService.sendBackApproval(payload);
                else if (action === 'submit') res = await approvalService.submitApproval(payload);
                else if (action === 'resubmit') res = await approvalService.resubmitApproval(payload);
                
                toastr.success(`Successfully ${action}d`);
                await this.fetchPendingList(this.pagination.current_page);
                return res.data;
            } catch (err) {
                toastr.error(err.response?.data?.message || `Failed to ${action}`);
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        resetFilters() {
            this.filters = defaultFilters();
        }
    }
});
