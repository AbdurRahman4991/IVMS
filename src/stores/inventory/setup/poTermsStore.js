import { defineStore } from "pinia";
import api from "../../../plugins/axios";
import toastr from "toastr";
import { getApiErrorMessage, getApiValidationErrors } from '../../../utils/errorHandler';

const ENDPOINT = "prc-purchase-order-tcs";
const USER_COMPANY_ENDPOINT = `${ENDPOINT}/user-company-po-tc-list`;

const getDefaultFilters = () => ({
    SearchTerm: "",
    SortColumn: "",
    SortDirection: "",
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

const normalizeCompany = (company = {}) => ({
    ...company,
    id: company.id ?? company.Id ?? company.companyId ?? company.CompanyId ?? null,
    name: company.name ?? company.Name ?? company.companyName ?? company.CompanyName ?? "",
});

const normalizePoTerm = (term = {}) => ({
    ...term,
    id: term.id ?? term.Id ?? term.poTcId ?? term.PoTcId ?? term.purchaseOrderTcId ?? null,
    company_id: term.company_id ?? term.companyId ?? term.CompanyId ?? null,
    company_name: term.company_name ?? term.companyName ?? term.CompanyName ?? term.company?.name ?? "",
    subject: term.subject ?? term.Subject ?? "",
    top_content: term.top_content ?? term.topContent ?? term.TopContent ?? "",
    terms_condition: term.terms_condition ?? term.termsCondition ?? term.TermsCondition ?? term.tc ?? "",
    bottom_text: term.bottom_text ?? term.bottomText ?? term.BottomText ?? "",
    signature: term.signature ?? term.Signature ?? "",
    enclosure: term.enclosure ?? term.Enclosure ?? "",
    status: normalizeStatus(term.status ?? term.active ?? term.isActive),
});

const extractEntity = (response) => normalizePoTerm(response?.data?.data || response?.data?.Data || response?.data || response);

export const usePoTermsStore = defineStore("poTerms", {
    state: () => ({
        poTerms: [],
        companies: [],
        selectedPoTerm: null,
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

        async fetchPoTerms(page = 1) {
            this.loading = true;
            this.clearErrors();

            const params = {
                PageNumber: page,
                PageSize: this.pagination.per_page,
                ...buildFilterParams(this.filters),
            };

            try {
                const res = await api.get(ENDPOINT, { params });
                this.poTerms = extractItems(res).map(normalizePoTerm);
                this.pagination = extractPagination(res, this.pagination.per_page);
                return this.poTerms;
            } catch (err) {
                this.error = getApiErrorMessage(err, "Failed to load PO Terms");
                toastr.error(this.error);
                throw err;
            } finally {
                this.loading = false;
            }
        },

        async fetchUserCompanyPoTcList(page = 1) {
            this.loading = true;
            this.clearErrors();

            const params = {
                PageNumber: page,
                PageSize: this.pagination.per_page,
                ...buildFilterParams(this.filters),
            };

            try {
                const res = await api.get(USER_COMPANY_ENDPOINT, { params });
                this.poTerms = extractItems(res).map(normalizePoTerm);
                this.pagination = extractPagination(res, this.pagination.per_page);
                return this.poTerms;
            } catch (err) {
                this.error = getApiErrorMessage(err, "Failed to load user company PO Terms");
                toastr.error(this.error);
                throw err;
            } finally {
                this.loading = false;
            }
        },

        async fetchPoTerm(id) {
            this.loading = true;
            this.clearErrors();

            try {
                const res = await api.get(`${ENDPOINT}/${id}`);
                this.selectedPoTerm = extractEntity(res);
                return this.selectedPoTerm;
            } catch (err) {
                this.error = getApiErrorMessage(err, "Failed to load PO Terms");
                toastr.error(this.error);
                throw err;
            } finally {
                this.loading = false;
            }
        },

        async fetchCompanies(page = 1) {
            const params = { PageNumber: page, PageSize: 500 };

            try {
                const res = await api.get("cmn-companies", { params });
                this.companies = extractItems(res).map(normalizeCompany);
                return this.companies;
            } catch (err) {
                toastr.error(getApiErrorMessage(err, "Failed to load companies"));
                throw err;
            }
        },

        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                return this.fetchPoTerms(page);
            }
        },

        async addPoTerms(payload) {
            this.submitting = true;
            this.clearErrors();

            try {
                const res = await api.post(ENDPOINT, cleanPayload(payload));
                const newPoTerm = extractEntity(res);
                this.poTerms.unshift(newPoTerm);
                this.pagination.total += 1;
                toastr.success("PO Terms created successfully");
                return newPoTerm;
            } catch (err) {
                this.errors = getApiValidationErrors(err) || {};
                this.error = getApiErrorMessage(err, "Failed to create PO Terms");
                toastr.error(this.error);
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        async updatePoTerms(payload) {
            this.submitting = true;
            this.clearErrors();

            try {
                const res = await api.patch(`${ENDPOINT}/${payload.id}`, cleanPayload(payload));
                const updatedPoTerms = extractEntity(res);
                const index = this.poTerms.findIndex((term) => term.id === payload.id);

                if (index !== -1) {
                    this.poTerms.splice(index, 1, updatedPoTerms);
                }

                toastr.success("PO Terms updated successfully");
                return updatedPoTerms;
            } catch (err) {
                this.errors = getApiValidationErrors(err) || {};
                this.error = getApiErrorMessage(err, "Update failed");
                toastr.error(this.error);
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        async deletePoTerms(id) {
            this.submitting = true;
            this.clearErrors();

            try {
                await api.delete(`${ENDPOINT}/${id}`);
                this.poTerms = this.poTerms.filter((term) => term.id !== id);
                this.pagination.total = Math.max((this.pagination.total || 1) - 1, 0);
                toastr.success("PO Terms deleted successfully");
            } catch (err) {
                this.error = getApiErrorMessage(err, "Delete failed");
                toastr.error(this.error);
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        deletePoTerm(id) {
            return this.deletePoTerms(id);
        },

        resetFilters() {
            this.filters = getDefaultFilters();
        },
    },
});
