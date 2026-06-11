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

const normalizeTransactionType = (type) => {
    const value = String(type || "").trim().toUpperCase();
    return value === "MR" ? "MRR" : value;
};

const normalizeApprovalType = (type = {}) => ({
    ...type,
    transactionType: normalizeTransactionType(type.transactionType ?? type.TransactionType ?? type.apiType ?? type.ApiType),
    transactionName: type.transactionName ?? type.TransactionName ?? type.typeName ?? type.TypeName ?? "",
    apiType: normalizeTransactionType(type.transactionType ?? type.TransactionType ?? type.apiType ?? type.ApiType),
    typeName: type.transactionName ?? type.TransactionName ?? type.typeName ?? type.TypeName ?? "",
    approvalProcessId: type.approvalProcessId ?? type.ApprovalProcessId ?? null
});

const getFirstTransactionType = (types = []) => {
    const firstType = types.find(type => type.transactionType);
    return firstType?.transactionType || "";
};

const defaultFilters = (transactionType = "") => ({
    TransactionType: transactionType,
    RefNo: "",
    FromDate: "",
    ToDate: "",
    DepartmentId: "",
    SupplierId: "",
    WarehouseId: "",
    RequestedBy: "",
    Status: "",
    CompanyId: "",
    SearchTerm: "",
    SortColumn: "",
    SortDirection: ""
});

const normalizePendingItem = (item = {}) => ({
    ...item,
    id: item.id ?? item.Id ?? item.transactionId ?? item.TransactionId ?? item.transactionPKId ?? item.TransactionPKId ?? null,
    transactionApprovalId: item.transactionApprovalId ?? item.TransactionApprovalId ?? item.approvalId ?? item.ApprovalId ?? item.masterId ?? item.MasterId ?? item.id ?? item.Id ?? null,
    transactionPKId: item.transactionPKId ?? item.transactionPkid ?? item.TransactionPKId ?? item.TransactionPkid ?? item.transactionId ?? item.TransactionId ?? null,
    transactionType: normalizeTransactionType(item.transactionType ?? item.TransactionType ?? item.type ?? item.Type),
    transactionNo: item.transactionNo ?? item.TransactionNo ?? item.refNo ?? item.RefNo ?? item.referenceNo ?? item.ReferenceNo ?? "",
    transactionDate: item.transactionDate ?? item.TransactionDate ?? item.date ?? item.Date ?? null,
    departmentName: item.departmentName ?? item.DepartmentName ?? item.deptName ?? item.DeptName ?? "",
    supplierName: item.supplierName ?? item.SupplierName ?? item.partyName ?? item.PartyName ?? "",
    warehouseName: item.warehouseName ?? item.WarehouseName ?? "",
    requestedByName: item.requestedByName ?? item.RequestedByName ?? item.originatorName ?? item.OriginatorName ?? item.originator ?? item.Originator ?? "",
    createdByName: item.createdByName ?? item.CreatedByName ?? "",
    status: item.status ?? item.Status ?? "Pending",
    approvalStatus: item.approvalStatus ?? item.ApprovalStatus ?? "Pending"
});

const cleanParams = (params = {}) => Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== "" && value !== null && value !== undefined)
);

const normalizeProcedureResult = (response, fallbackMessage) => {
    const root = response?.data || {};
    const data = root?.data || root?.Data || root;

    if (typeof data === "boolean") {
        return {
            success: data,
            message: data ? fallbackMessage : "Approval action failed",
            transactionApprovalId: null
        };
    }

    const wrapperSuccess = root.success ?? root.Success;
    const actionSuccess = data.success ?? data.Success;
    const firstError = data.errors?.[0] ?? data.Errors?.[0] ?? root.errors?.[0] ?? root.Errors?.[0];
    const validationError = root.validationErrors
        ? Object.values(root.validationErrors).flat()?.[0]
        : root.ValidationErrors
            ? Object.values(root.ValidationErrors).flat()?.[0]
            : null;
    const message = firstError ?? validationError ?? data.message ?? data.Message ?? root.message ?? root.Message ?? fallbackMessage;
    const transactionApprovalId = data.transactionApprovalId ?? data.TransactionApprovalId ?? root.transactionApprovalId ?? root.TransactionApprovalId ?? null;

    const httpSuccess = response?.status >= 200 && response?.status < 300;
    const hasError = Boolean(firstError || validationError);
    const success = actionSuccess !== undefined
        ? Boolean(actionSuccess)
        : wrapperSuccess !== undefined
            ? Boolean(wrapperSuccess)
            : Boolean(httpSuccess && !hasError);

    return {
        success,
        message,
        transactionApprovalId
    };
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
        dashboardSummary: {
            pendingTotal: 0,
            todayApproved: 0,
            todayCancelled: 0,
            todayPending: 0,
            weekApproved: 0,
            weekCancelled: 0,
            weekPending: 0,
            monthApproved: 0,
            monthCancelled: 0,
            monthPending: 0,
            pendingByDocumentType: [],
            recentActivities: []
        },
        loading: false,
        submitting: false,
        lastDashboardFetch: null,
        pagination: { current_page: 1, last_page: 1, per_page: 10, total: 0 },
        filters: defaultFilters()
    }),

    actions: {
        async fetchTypes() {
            try {
                const res = await commonApprovalService.getApprovalTypes();
                this.types = extractItems(res).map(normalizeApprovalType);
                if (!this.filters.TransactionType) {
                    this.filters.TransactionType = getFirstTransactionType(this.types);
                }
            } catch (err) {
                console.error("fetchTypes failed:", err);
            }
        },

        async fetchSummary() {
            this.loading = true;
            try {
                const res = await commonApprovalService.getApprovalSummary();
                const root = res.data?.data || res.data?.Data || res.data || {};
                this.summary = {
                    totalPending: root.totalPending ?? root.TotalPending ?? 0,
                    approvedToday: root.approvedToday ?? root.ApprovedToday ?? root.totalApprovedToday ?? root.TotalApprovedToday ?? 0,
                    rejectedToday: root.rejectedToday ?? root.RejectedToday ?? root.totalRejectedToday ?? root.TotalRejectedToday ?? 0,
                    onHoldCount: root.onHoldCount ?? root.OnHoldCount ?? 0,
                    prPending: root.prPending ?? root.PRPending ?? 0,
                    poPending: root.poPending ?? root.POPending ?? 0,
                    mrrPending: root.mrrPending ?? root.MRRPending ?? 0,
                    qcPending: root.qcPending ?? root.QCPending ?? 0,
                    srPending: root.srPending ?? root.SRPending ?? 0,
                    issuePending: root.issuePending ?? root.IssuePending ?? 0,
                    typeWiseCounts: root.typeWiseCounts ?? root.TypeWiseCounts ?? []
                };
            } catch (err) {
                console.error("fetchSummary failed:", err);
            } finally {
                this.loading = false;
            }
        },

        async fetchDashboardSummary(force = false) {
            const now = Date.now();
            if (!force && this.lastDashboardFetch && (now - this.lastDashboardFetch < 60000)) {
                return;
            }

            this.loading = true;
            try {
                const res = await commonApprovalService.getDashboardSummary();
                const root = res.data?.data || res.data?.Data || res.data || {};
                this.dashboardSummary = {
                    pendingTotal: root.pendingTotal ?? root.PendingTotal ?? 0,
                    todayApproved: root.todayApproved ?? root.TodayApproved ?? 0,
                    todayCancelled: root.todayCancelled ?? root.TodayCancelled ?? 0,
                    todayPending: root.todayPending ?? root.TodayPending ?? 0,
                    weekApproved: root.weekApproved ?? root.WeekApproved ?? 0,
                    weekCancelled: root.weekCancelled ?? root.WeekCancelled ?? 0,
                    weekPending: root.weekPending ?? root.WeekPending ?? 0,
                    monthApproved: root.monthApproved ?? root.MonthApproved ?? 0,
                    monthCancelled: root.monthCancelled ?? root.MonthCancelled ?? 0,
                    monthPending: root.monthPending ?? root.MonthPending ?? 0,
                    pendingByDocumentType: root.pendingByDocumentType ?? root.PendingByDocumentType ?? [],
                    recentActivities: root.recentActivities ?? root.RecentActivities ?? []
                };
                this.lastDashboardFetch = now;
            } catch (err) {
                console.error("fetchDashboardSummary failed:", err);
                toastr.error("Failed to load approval dashboard");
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
                const transactionType = normalizeTransactionType(this.filters.TransactionType);
                const searchText = String(this.filters.RefNo || this.filters.SearchTerm || "").trim();
                const params = cleanParams({
                    ...this.filters,
                    RefNo: searchText,
                    SearchTerm: searchText,
                    TransactionType: transactionType,
                    PageNumber: page,
                    PageSize: this.pagination.per_page
                });
                const res = await commonApprovalService.getPendingApprovals(params);
                this.pendingItems = extractItems(res).map(normalizePendingItem);
                
                // Check if response is paginated or direct array
                if (res.data?.data?.items || res.data?.items) {
                    this.pagination = extractPagination(res);
                } else {
                    this.pagination = { current_page: 1, last_page: 1, per_page: this.pendingItems.length, total: this.pendingItems.length };
                }
            } catch (err) {
                console.error("fetchPending failed:", err);
                this.pendingItems = [];
                this.pagination = { current_page: 1, last_page: 1, per_page: this.pagination.per_page, total: 0 };
            } finally {
                this.loading = false;
            }
        },

        resetFilters() {
            this.filters = defaultFilters(getFirstTransactionType(this.types));
            this.pagination.current_page = 1;
        },

        async submitAction(payload) {
            this.submitting = true;
            try {
                const { suppressSuccessToast = false, ...requestPayload } = payload || {};
                const res = await commonApprovalService.submitApprovalAction(requestPayload);
                const result = normalizeProcedureResult(res, `Action "${payload.action}" submitted successfully`);

                if (!result.success) {
                    toastr.error(result.message);
                    const error = new Error(result.message);
                    error.handled = true;
                    throw error;
                }

                if (!suppressSuccessToast) toastr.success(result.message);
                return result;
            } catch (err) {
                if (!err.handled) {
                    const result = normalizeProcedureResult(err.response, "Failed to submit approval action");
                    toastr.error(result.message);
                }
                throw err;
            } finally {
                this.submitting = false;
            }
        }
    }
});
