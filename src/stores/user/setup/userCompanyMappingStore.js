import { defineStore } from "pinia";
import userCmnCompanyService from "@/services/userCmnCompanyService";
import toastr from "toastr";

const defaultFilters = () => ({
    SearchTerm: "",
    SortColumn: "UserName",
    SortDirection: "asc",
    CompanyId: null,
    IsActive: null
});

const unwrapData = (res) => res?.data?.data ?? res?.data ?? res;

export const useUserCompanyMappingStore = defineStore("userCompanyMapping", {
    state: () => ({
        mappings: [],
        allCompanies: [],
        assignedCompanyIds: [],
        loading: false,
        saving: false,
        filters: defaultFilters(),
        pagination: {
            current_page: 1,
            last_page: 1,
            per_page: 10,
            total: 0,
            hasPreviousPage: false,
            hasNextPage: false
        }
    }),

    actions: {
        async fetchMappings(page = 1) {
            this.loading = true;
            this.filters.PageNumber = page;
            this.filters.PageSize = this.pagination.per_page;
            
            try {
                const res = await userCmnCompanyService.getUserCompanyMappings(this.filters);
                const data = unwrapData(res);
                this.mappings = data.items || [];
                this.pagination = {
                    current_page: data.pageNumber || 1,
                    last_page: data.totalPages || 1,
                    per_page: data.pageSize || 10,
                    total: data.totalCount || 0,
                    hasPreviousPage: data.hasPreviousPage || false,
                    hasNextPage: data.hasNextPage || false
                };
            } catch (err) {
                console.error("Fetch mappings failed:", err);
                toastr.error("Failed to load user-company mappings");
            } finally {
                this.loading = false;
            }
        },

        async fetchAllCompanies() {
            try {
                const res = await userCmnCompanyService.getAllCompanies();
                const data = unwrapData(res);
                this.allCompanies = data.items || data || [];
            } catch (err) {
                console.error("Fetch all companies failed:", err);
            }
        },

        async fetchAssignedCompanies(userId) {
            this.loading = true;
            try {
                const res = await userCmnCompanyService.getCompaniesByUser(userId);
                const data = unwrapData(res);
                
                // If the response is a list of companies
                const companies = data.assignedCompanies || data.companies || data.items || (Array.isArray(data) ? data : []);
                this.assignedCompanyIds = companies.map(c => c.companyId || c.id || c.CompanyId).filter(Boolean);
                
                return this.assignedCompanyIds;
            } catch (err) {
                console.error("Fetch assigned companies failed:", err);
                toastr.error("Failed to load assigned companies");
            } finally {
                this.loading = false;
            }
        },

        async assignCompanies(userId, companyIds) {
            this.saving = true;
            try {
                const payload = {
                    userId: Number(userId),
                    companyIds: companyIds.map(id => Number(id))
                };
                await userCmnCompanyService.assignCompanies(payload);
                toastr.success("Companies assigned successfully");
                await this.fetchMappings(this.pagination.current_page);
                return true;
            } catch (err) {
                console.error("Assign companies failed:", err);
                toastr.error(err.response?.data?.message || "Failed to assign companies");
                return false;
            } finally {
                this.saving = false;
            }
        },

        resetFilters() {
            this.filters = defaultFilters();
        }
    }
});
