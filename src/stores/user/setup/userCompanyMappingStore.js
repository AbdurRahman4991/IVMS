import { defineStore } from "pinia";
import api from "../../../plugins/axios";
import toastr from "toastr";

const ENDPOINT = "user-cmn-companies";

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

const unwrapData = (responseOrPayload) => {
    return responseOrPayload?.data?.data ?? responseOrPayload?.data ?? responseOrPayload ?? {};
};

const extractItems = (responseOrPayload) => {
    const data = unwrapData(responseOrPayload);

    if (Array.isArray(data?.items)) return data.items;
    if (Array.isArray(data?.Items)) return data.Items;
    if (Array.isArray(data)) return data;

    return [];
};

const extractPagination = (responseOrPayload, fallbackPerPage = 10) => {
    const data = unwrapData(responseOrPayload);
    const items = extractItems(responseOrPayload);

    return {
        current_page: Number(data.pageNumber ?? data.PageNumber ?? 1),
        last_page: Number(data.totalPages ?? data.TotalPages ?? 1),
        per_page: Number(data.pageSize ?? data.PageSize ?? fallbackPerPage),
        total: Number(data.totalCount ?? data.TotalCount ?? items.length ?? 0),
        has_previous_page: Boolean(data.hasPreviousPage ?? data.HasPreviousPage ?? false),
        has_next_page: Boolean(data.hasNextPage ?? data.HasNextPage ?? false),
    };
};

const normalizeMapping = (row = {}) => ({
    ...row,
    id: row.id ?? row.Id ?? null,
    userId: row.userId ?? row.UserId ?? row.user_id ?? null,
    userName: row.userName ?? row.UserName ?? row.username ?? row.user?.username ?? row.user?.name ?? "",
    companyId: row.companyId ?? row.CompanyId ?? row.company_id ?? null,
    companyName: row.companyName ?? row.CompanyName ?? row.company?.name ?? "",
    companyCode: row.companyCode ?? row.CompanyCode ?? row.company?.code ?? "",
});

const normalizeCompany = (company = {}) => ({
    ...company,
    id: company.id ?? company.Id ?? company.companyId ?? company.CompanyId ?? company.cId ?? null,
    name: company.name ?? company.Name ?? company.companyName ?? company.CompanyName ?? "",
    code: company.code ?? company.Code ?? company.companyCode ?? company.CompanyCode ?? "",
});

const extractAssignedCompanyIds = (payload) => {
    const data = unwrapData(payload);
    const directIds = data.assignedCompanyIds
        ?? data.AssignedCompanyIds
        ?? data.companyIds
        ?? data.CompanyIds
        ?? data.companiesIds
        ?? [];

    if (Array.isArray(directIds) && directIds.length > 0) {
        return directIds.map((id) => Number(id)).filter(Boolean);
    }

    const companies = data.assignedCompanies
        ?? data.AssignedCompanies
        ?? data.companies
        ?? data.Companies
        ?? data.items
        ?? data.Items
        ?? [];

    if (!Array.isArray(companies)) return [];

    return companies
        .map((item) => Number(item.companyId ?? item.CompanyId ?? item.id ?? item.Id))
        .filter(Boolean);
};

const extractAllCompanies = (payload) => {
    const data = unwrapData(payload);
    const companies = data.allCompanies
        ?? data.AllCompanies
        ?? data.companies
        ?? data.Companies
        ?? [];

    return Array.isArray(companies)
        ? companies.map(normalizeCompany).filter((company) => company.id)
        : [];
};

export const useUserCompanyMappingStore = defineStore("userCompanyMapping", {
    state: () => ({
        mappings: [],
        users: [],
        assignedCompanyIds: [],
        allCompanies: [],
        filters: defaultFilters(),
        loading: false,
        saving: false,
        error: null,
        pagination: {
            current_page: 1,
            last_page: 1,
            per_page: 10,
            total: 0,
            has_previous_page: false,
            has_next_page: false,
        },
    }),

    actions: {
        resetFilters() {
            Object.assign(this.filters, defaultFilters());
        },

        async fetchUsersWithMappingCount(page = 1) {
            this.loading = true;
            this.error = null;

            try {
                const res = await api.get(ENDPOINT, {
                    params: cleanParams({
                        PageNumber: page,
                        PageSize: this.pagination.per_page,
                        ...this.filters,
                    }),
                });

                const mappings = extractItems(res).map(normalizeMapping);
                this.mappings = mappings;
                this.users = mappings;
                this.pagination = extractPagination(res, this.pagination.per_page);
                return mappings;
            } catch (err) {
                this.error = err.response?.data?.message || "Failed to fetch user-company mappings";
                console.error("Fetch user-company mappings failed:", err);
                toastr.error(this.error);
                throw err;
            } finally {
                this.loading = false;
            }
        },

        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                return this.fetchUsersWithMappingCount(page);
            }

            return Promise.resolve();
        },

        async fetchAllCompanies() {
            const res = await api.get("cmn-companies", {
                params: {
                    PageNumber: 1,
                    PageSize: 1000,
                },
            });

            this.allCompanies = extractItems(res).map(normalizeCompany).filter((company) => company.id);
            return this.allCompanies;
        },

        async fetchAssignedCompanies(userId) {
            this.loading = true;
            this.error = null;

            try {
                const [assignedRes] = await Promise.all([
                    api.get(`${ENDPOINT}/user/${userId}`),
                    this.allCompanies.length > 0 ? Promise.resolve() : this.fetchAllCompanies(),
                ]);

                const responseCompanies = extractAllCompanies(assignedRes);
                if (responseCompanies.length > 0) {
                    this.allCompanies = responseCompanies;
                }

                this.assignedCompanyIds = extractAssignedCompanyIds(assignedRes);
                return this.assignedCompanyIds;
            } catch (err) {
                this.error = err.response?.data?.message || "Failed to fetch assigned companies";
                console.error("Fetch assigned companies failed:", err);
                toastr.error(this.error);
                throw err;
            } finally {
                this.loading = false;
            }
        },

        async updateUserCompanies(userId, companyIds) {
            this.saving = true;
            this.error = null;

            try {
                const payload = {
                    userId: Number(userId),
                    companyIds: companyIds.map((id) => Number(id)),
                };

                await api.post(`${ENDPOINT}/assign`, payload);
                toastr.success("User-Company mapping updated successfully");
                await this.fetchUsersWithMappingCount(this.pagination.current_page);
            } catch (err) {
                this.error = err.response?.data?.message || "Update failed";
                console.error("Update mapping failed:", err);
                toastr.error(this.error);
                throw err;
            } finally {
                this.saving = false;
            }
        },
    },
});
