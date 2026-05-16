import { defineStore } from "pinia";
import approvalSetupService from "@/services/approvalSetupService";
import toastr from "toastr";

const extractItems = (response) => {
    const root = response?.data || {};
    const data = root?.data || root?.Data;
    if (Array.isArray(data?.items)) return data.items;
    if (Array.isArray(data?.Items)) return data.Items;
    if (Array.isArray(root?.items)) return root.items;
    if (Array.isArray(root?.Items)) return root.Items;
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
    };
};

const firstValue = (source = {}, keys = [], fallback = null) => {
    for (const key of keys) {
        if (source[key] !== undefined && source[key] !== null && source[key] !== "") return source[key];
    }
    return fallback;
};

const normalizeUnifiedSetup = (data = {}, approvalProcessId = null) => {
    const status = firstValue(data, ["status", "Status"], "Draft");
    const isRunning = firstValue(data, ["isRunning", "IsRunning"], String(status).toLowerCase() === "running");
    const canEdit = firstValue(data, ["canEdit", "CanEdit"], String(status).toLowerCase() === "draft" && isRunning !== true);
    const canDelete = firstValue(data, ["canDelete", "CanDelete"], canEdit === true);

    return {
        approvalProcessId: data.approvalProcessId || data.ApprovalProcessId || data.transactionTypeId || data.TransactionTypeId || approvalProcessId,
        approvalProcessName: data.approvalProcessName || data.ApprovalProcessName || "",
        companyId: data.companyId || data.CompanyId || null,
        isApprovalOn: data.isApprovalOn || data.IsApprovalOn || false,
        status,
        isRunning,
        canEdit,
        canDelete,
        steps: data.steps || data.Steps || []
    };
};

export const useApprovalSetupStore = defineStore("approvalSetup", {
    state: () => ({
        stages: [],
        stagePagination: { current_page: 1, last_page: 1, per_page: 10, total: 0 },
        stageFilters: { SearchTerm: "", SortColumn: "", SortDirection: "" },
        loading: false,
        submitting: false,
        
        processLevels: [],
        settings: [], // unique transaction types
        currentUnifiedSetup: {
            approvalProcessId: null,
            isApprovalOn: false,
            status: "Draft",
            isRunning: false,
            canEdit: true,
            canDelete: true,
            steps: []
        }
    }),

    actions: {
        async fetchStages(page = 1) {
            this.loading = true;
            try {
                const params = {
                    PageNumber: page,
                    PageSize: this.stagePagination.per_page,
                    ...this.stageFilters
                };
                const res = await approvalSetupService.getStages(params);
                this.stages = extractItems(res);
                this.stagePagination = extractPagination(res);
            } finally {
                this.loading = false;
            }
        },

        async fetchProcessLevels() {
            const res = await approvalSetupService.getProcessLevels({ PageSize: 1000 });
            this.processLevels = extractItems(res);
        },

        async fetchSettings() {
            this.loading = true;
            try {
                const res = await approvalSetupService.getApprovalSettings();
                const rawData = extractItems(res);
                // Deduplicate by transactionTypeId
                this.settings = Array.from(
                    new Map(rawData.map(x => [x.transactionTypeId, x])).values()
                );
            } finally {
                this.loading = false;
            }
        },

        async fetchUnifiedSetup(approvalProcessId) {
            if (!approvalProcessId) {
                this.currentUnifiedSetup = {
                    approvalProcessId: null,
                    isApprovalOn: false,
                    status: "Draft",
                    isRunning: false,
                    canEdit: true,
                    canDelete: true,
                    steps: []
                };
                return;
            }

            this.loading = true;
            try {
                const res = await approvalSetupService.getUnifiedSetup(approvalProcessId);
                const data = res.data?.data || res.data;
                this.currentUnifiedSetup = normalizeUnifiedSetup(data, approvalProcessId);
            } finally {
                this.loading = false;
            }
        },

        async saveUnifiedSetup(payload) {
            this.submitting = true;
            try {
                await approvalSetupService.saveUnifiedSetup(payload);
                toastr.success("Unified setup saved successfully");
                await this.fetchUnifiedSetup(payload.approvalProcessId);
            } catch (err) {
                toastr.error(err.response?.data?.message || "Failed to save setup");
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        async deleteStage(id) {
            this.loading = true;
            try {
                await approvalSetupService.deleteStage(id);
                toastr.success("Stage deleted successfully");
                await this.fetchStages(this.stagePagination.current_page);
            } finally {
                this.loading = false;
            }
        }
    }
});
