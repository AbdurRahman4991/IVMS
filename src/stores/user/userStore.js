import { defineStore } from "pinia";
import toastr from "toastr";
import userService from "@/services/userService";

const normalizeValidationErrors = (backendErrors) => {
    if (!backendErrors || typeof backendErrors !== "object") {
        return {};
    }

    return Object.entries(backendErrors).reduce((acc, [key, value]) => {
        acc[key] = Array.isArray(value) ? value[0] : value;
        return acc;
    }, {});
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
    SortColumn: "",
    SortDirection: "",
});

const cleanParams = (params = {}) => {
    return Object.fromEntries(
        Object.entries(params).filter(([, value]) => value !== "" && value !== null && value !== undefined)
    );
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

            try {
                const response = await userService.getUsers(cleanParams({
                    PageNumber: page,
                    PageSize: this.pagination.per_page,
                    ...this.filters,
                }));

                this.users = extractItems(response);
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
                if (error.response?.status === 422) {
                    this.setErrors(error.response.data.validationErrors || error.response.data.errors);
                }

                this.error = error.response?.data?.message || "Failed to create user";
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
                if (error.response?.status === 422) {
                    this.setErrors(error.response.data.validationErrors || error.response.data.errors);
                }

                this.error = error.response?.data?.message || "Failed to update user";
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
