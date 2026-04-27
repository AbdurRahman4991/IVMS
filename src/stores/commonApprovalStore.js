import { defineStore } from "pinia";
import commonApprovalService from "@/services/commonApprovalService";
import toastr from "toastr";

const extractItems = (response) => {
    const root = response?.data || {};
    const data = root?.data || root?.Data || root;
    if (Array.isArray(data?.items)) return data.items;
    if (Array.isArray(data?.Items)) return data.Items;
    if (Array.isArray(data)) return data;
    return [];
};

const extractPagination = (response) => {
    const root = response?.data || {};
    const data = root?.data || root?.Data || {};
    return {
        current_page: data.pageNumber || 1,
        last_page: data.totalPages || 1,
        per_page: data.pageSize || 10,
        total: data.totalCount || 0,
        hasPreviousPage: data.hasPreviousPage ?? false,
        hasNextPage: data.hasNextPage ?? false
    };
};

export const useCommonApprovalStore = defineStore("commonApprovalStore", {
    state: () => ({
        types: [],
        pendingItems: [],
        summary: {
            totalPending: 0,
            approvedToday: 0,
            rejectedToday: 0,
            onHoldCount: 0,
            typeWiseCounts: []
        },
        configuration: [],
        loading: false,
        submitting: false,
        pagination: { current_page: 1, last_page: 1, per_page: 10, total: 0 },
        filters: {
            TransactionType: "",
            RefId: "",
            RefNo: "",
            FromDate: "",
            ToDate: "",
            StatusId: "",
            ApprovalStatus: "",
            DepartmentId: "",
            SupplierId: "",
            WarehouseId: "",
            RequestedBy: "",
            SearchTerm: "",
            SortColumn: "",
            SortDirection: ""
        }
    }),

    actions: {
        async fetchTypes() {
            try {
                const res = await commonApprovalService.getApprovalTypes();
                this.types = extractItems(res);
            } catch (err) {
                console.error("fetchTypes failed:", err);
            }
        },

        async fetchSummary() {
            this.loading = true;
            try {
                const res = await commonApprovalService.getApprovalSummary();
                this.summary = res.data?.data || res.data || this.summary;
            } finally {
                this.loading = false;
            }
        },

        async fetchConfiguration() {
            try {
                const res = await commonApprovalService.getApprovalConfiguration();
                const rawData = extractItems(res);
                // Deduplicate by transactionTypeId
                this.configuration = Array.from(
                    new Map(rawData.map(x => [x.transactionTypeId, x])).values()
                );
            } catch (err) {
                console.error("fetchConfiguration failed:", err);
            }
        },

        async fetchPending(page = 1) {
            this.loading = true;
            try {
                const params = {
                    ...this.filters,
                    PageNumber: page,
                    PageSize: this.pagination.per_page
                };
                const res = await commonApprovalService.getPendingApprovals(params);
                this.pendingItems = extractItems(res);
                
                // Check if response is paginated or direct array
                if (res.data?.data?.items || res.data?.items) {
                    this.pagination = extractPagination(res);
                } else {
                    this.pagination = { current_page: 1, last_page: 1, per_page: this.pendingItems.length, total: this.pendingItems.length };
                }
            } finally {
                this.loading = false;
            }
        },

        async submitAction(payload) {
            this.submitting = true;
            try {
                const res = await commonApprovalService.submitApprovalAction(payload);
                toastr.success(`Action "${payload.action}" submitted successfully`);
                return res.data;
            } catch (err) {
                toastr.error(err.response?.data?.message || "Failed to submit approval action");
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        resetFilters() {
            this.filters = {
                TransactionType: "",
                RefId: "",
                RefNo: "",
                FromDate: "",
                ToDate: "",
                StatusId: "",
                ApprovalStatus: "",
                DepartmentId: "",
                SupplierId: "",
                WarehouseId: "",
                RequestedBy: "",
                SearchTerm: "",
                SortColumn: "",
                SortDirection: ""
            };
        }
    }
});
