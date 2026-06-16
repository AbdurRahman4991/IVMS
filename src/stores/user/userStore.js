import { defineStore } from "pinia";
import toastr from "toastr";
import userService from "@/services/userService";

const normalizeFieldKey = (key = "") => {
    const normalized = String(key).trim();
    const map = {
        Username: "username",
        UserName: "username",
        userName: "username",
        Email: "email",
        HrmEmployeeId: "hrmEmployeeId",
        HRMEmployeeId: "hrmEmployeeId",
        EmployeeId: "hrmEmployeeId",
        employeeId: "hrmEmployeeId",
        RoleId: "roleId",
        CompanyIds: "companyIds",
        Password: "password",
    };

    return map[normalized] || (normalized ? normalized.charAt(0).toLowerCase() + normalized.slice(1) : normalized);
};

const normalizeValidationErrors = (backendErrors) => {
    if (!backendErrors || typeof backendErrors !== "object") {
        return {};
    }

    return Object.entries(backendErrors).reduce((acc, [key, value]) => {
        acc[normalizeFieldKey(key)] = Array.isArray(value) ? value[0] : value;
        return acc;
    }, {});
};

const extractErrorMessage = (error, fallback = "Request failed") => {
    const data = error?.response?.data;
    if (typeof data === "string") return data;

    return data?.message
        || data?.title
        || data?.error
        || data?.detail
        || error?.message
        || fallback;
};

const extractBackendErrors = (error) => {
    const data = error?.response?.data || {};
    return data.validationErrors || data.ValidationErrors || data.errors || data.Errors || {};
};

const deriveFieldErrorsFromMessage = (message = "") => {
    const text = String(message || "");
    const lower = text.toLowerCase();

    if ((lower.includes("username") || lower.includes("user name")) && (lower.includes("exist") || lower.includes("duplicate"))) {
        return { username: text };
    }

    if (lower.includes("email") && (lower.includes("exist") || lower.includes("duplicate"))) {
        return { email: text };
    }

    return {};
};

const extractItems = (response) => {
    const data = response?.data?.data ?? response?.data ?? {};
    return data?.items ?? data ?? [];
};

const extractPagination = (response, fallbackPerPage = 10) => {
    const data = response?.data?.data ?? {};

    return {
        current_page: data.pageNumber || 1,
        last_page: data.totalPages || 1,
        per_page: data.pageSize || fallbackPerPage,
        total: data.totalCount || 0,
    };
};

const defaultFilters = () => ({
    SearchTerm: "",
    SortColumn: "username",
    SortDirection: "asc",
    CompanyId: 0,
    RoleId: null,
});

const cleanParams = (params = {}) => {
    return Object.fromEntries(
        Object.entries(params).filter(([, value]) => value !== "" && value !== null && value !== undefined)
    );
};

const normalizeText = (value) => String(value ?? "").trim().replace(/\s+/g, " ").toLowerCase();
const getUserId = (user = {}) => user.id ?? user.userId ?? user.UserId ?? user.uId ?? user.UId ?? null;
const getUserCompanyIds = (user = {}) => {
    const ids = [];
    const directIds = user.companyIds ?? user.CompanyIds ?? user.company_ids;

    if (Array.isArray(directIds)) {
        ids.push(...directIds);
    }

    const companies = user.companies ?? user.Companies ?? user.assign_users ?? user.assignUsers ?? [];
    if (Array.isArray(companies)) {
        ids.push(...companies.map(company => company.id ?? company.companyId ?? company.CompanyId ?? company.cId ?? company.CId));
    }

    const directCompanyId = user.companyId ?? user.CompanyId ?? user.cmnCompanyId ?? user.CmnCompanyId ?? null;
    if (directCompanyId) ids.push(directCompanyId);

    return ids
        .map(id => Number(id))
        .filter(id => Number.isFinite(id) && id > 0);
};

const userBelongsToCompany = (user = {}, companyId = null) => {
    const normalizedCompanyId = Number(companyId);
    if (!normalizedCompanyId) return true;

    const userCompanyIds = getUserCompanyIds(user);
    return userCompanyIds.includes(normalizedCompanyId);
};

const getSortableValue = (user = {}, key = "id") => {
    if (key === "id") return getUserId(user);
    if (key === "username") return user.username ?? user.userName ?? user.UserName ?? "";
    if (key === "email") return user.email ?? user.Email ?? "";
    if (key === "roleName") return user.roleName ?? user.roles?.[0]?.name ?? "";
    if (key === "status") return user.uStatus ?? user.status ?? user.is_active ?? "";
    return user[key] ?? "";
};

const sortUsers = (users = [], sortColumn = "id", sortDirection = "desc") => {
    const column = sortColumn || "id";
    const direction = String(sortDirection || "desc").toLowerCase();

    return [...users].sort((a, b) => {
        const aValue = getSortableValue(a, column);
        const bValue = getSortableValue(b, column);
        const result = String(aValue ?? "").localeCompare(String(bValue ?? ""), undefined, {
            numeric: true,
            sensitivity: "base",
        });

        return direction === "desc" ? -result : result;
    });
};

export const useUserStore = defineStore("userStore", {
    state: () => ({
        users: [],
        filterUsers: [],
        user_profile: null,
        filters: defaultFilters(),
        filterRoles: [],
        pagination: {
            current_page: 1,
            last_page: 1,
            per_page: 10,
            total: 0,
        },
        loading: false,
        saving: false,
        error: null,
        errors: {},
    }),

    actions: {
        clearErrors() {
            this.errors = {};
            this.error = null;
        },

        setErrors(backendErrors) {
            this.errors = normalizeValidationErrors(backendErrors);
        },

        async fetchUsers(page = 1) {
            this.loading = true;
            this.error = null;
            const selectedCompanyId = Number(this.filters.CompanyId ?? 0);
            const filterCompanyId = Number.isFinite(selectedCompanyId) && selectedCompanyId > 0 ? selectedCompanyId : 0;
            const isActive = this.filters.uStatus === "" ? null : this.filters.uStatus;

            try {
                const response = await userService.getUsers(cleanParams({
                    PageNumber: page,
                    PageSize: this.pagination.per_page,
                    ...this.filters,
                    CompanyId: filterCompanyId,
                    IsActive: isActive,
                }), { skipCompanyContext: true });

                this.users = sortUsers(
                    extractItems(response).filter(user => userBelongsToCompany(user, filterCompanyId)),
                    this.filters.SortColumn,
                    this.filters.SortDirection
                );
                this.pagination = extractPagination(response, this.pagination.per_page);
            } catch (error) {
                this.error = error.response?.data?.message || "Failed to fetch users";
                console.error("fetchUsers failed:", error);
                toastr.error(this.error);
                throw error;
            } finally {
                this.loading = false;
            }
        },

        async userExists({ username = "", email = "", excludeId = null, companyId = null } = {}) {
            const normalizedUsername = normalizeText(username);
            const normalizedEmail = normalizeText(email);
            if (!normalizedUsername && !normalizedEmail) return false;

            const isDuplicateUser = (user = {}) => {
                const sameId = excludeId !== null && excludeId !== undefined && String(getUserId(user)) === String(excludeId);
                const sameCompany = !normalizedUsername && normalizedEmail
                    ? userBelongsToCompany(user, companyId)
                    : true;
                const sameUsername = normalizedUsername && normalizeText(user.username ?? user.userName ?? user.UserName) === normalizedUsername;
                const sameEmail = normalizedEmail && normalizeText(user.email ?? user.Email) === normalizedEmail;

                return sameCompany && !sameId && (sameUsername || sameEmail);
            };

            if (this.users.some(isDuplicateUser)) {
                return true;
            }

            const searchTerm = username || email;
            try {
                const response = await userService.getUsers(cleanParams({
                    SearchTerm: searchTerm,
                    PageNumber: 1,
                    PageSize: 1000,
                    SortColumn: "id",
                    SortDirection: "desc",
                    CompanyId: companyId,
                }));

                return extractItems(response).some(isDuplicateUser);
            } catch (error) {
                console.warn("User uniqueness check failed; allowing save to continue.", extractErrorMessage(error), error);
                return false;
            }
        },

        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                return this.fetchUsers(page);
            }

            return Promise.resolve();
        },

        async fetchUserFilter(query = "") {
            this.loading = true;
            this.error = null;

            try {
                const response = await userService.getUserFilter(query);
                this.filterUsers = extractItems(response);
            } catch (error) {
                this.error = error.response?.data?.message || "Failed to fetch user filter";
                this.filterUsers = [];
                console.error("fetchUserFilter failed:", error);
                toastr.error(this.error);
                throw error;
            } finally {
                this.loading = false;
            }
        },

        async fetchRoleFilter() {
            this.loading = true;
            this.error = null;

            try {
                const response = await userService.getRoleFilter();
                this.filterRoles = response?.data?.data ?? response?.data ?? [];
            } catch (error) {
                this.error = error.response?.data?.message || "Failed to fetch roles";
                this.filterRoles = [];
                console.error("fetchRoleFilter failed:", error);
                toastr.error(this.error);
                throw error;
            } finally {
                this.loading = false;
            }
        },

        async createUser(payload) {
            this.saving = true;
            this.clearErrors();

            try {
                const response = await userService.createUser(payload);
                const newUser = response?.data?.data ?? response?.data;

                await this.fetchUsers(this.pagination.current_page);
                toastr.success("User created successfully");

                return newUser;
            } catch (error) {
                this.error = extractErrorMessage(error, "Failed to create user");
                const backendErrors = extractBackendErrors(error);
                this.setErrors(Object.keys(backendErrors).length ? backendErrors : deriveFieldErrorsFromMessage(this.error));
                toastr.error(this.error);
                throw error;
            } finally {
                this.saving = false;
            }
        },

        async updateUser(payload) {
            this.saving = true;
            this.clearErrors();

            try {
                const response = await userService.updateUser(payload.id, payload);
                const updatedUser = response?.data?.data ?? response?.data;
                const index = this.users.findIndex((user) => user.id === payload.id);

                if (index !== -1) {
                    this.users.splice(index, 1, updatedUser);
                }

                await this.fetchUsers(this.pagination.current_page);
                toastr.success("User updated successfully");

                return updatedUser;
            } catch (error) {
                this.error = extractErrorMessage(error, "Failed to update user");
                const backendErrors = extractBackendErrors(error);
                this.setErrors(Object.keys(backendErrors).length ? backendErrors : deriveFieldErrorsFromMessage(this.error));
                toastr.error(this.error);
                throw error;
            } finally {
                this.saving = false;
            }
        },

        async deleteUser(id) {
            this.loading = true;
            this.error = null;

            try {
                await userService.deleteUser(id);
                await this.fetchUsers(this.pagination.current_page);
                toastr.success("User deleted successfully");
            } catch (error) {
                this.error = error.response?.data?.message || "Failed to delete user";
                console.error("deleteUser failed:", error);
                toastr.error(this.error);
                throw error;
            } finally {
                this.loading = false;
            }
        },

        async applyFilters(filters = {}) {
            this.filters = { ...this.filters, ...filters };
            await this.fetchUsers(1);
        },

        resetFilters() {
            Object.assign(this.filters, defaultFilters());
        },
    },
});
