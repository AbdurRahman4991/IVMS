import { defineStore } from "pinia";
import api from "../../plugins/axios";
import toastr from "toastr";
import userService from "../../services/userService";


export const useUserStore = defineStore("userStore", {
    state: () => ({
        users: [],
        filterUsers: [],
        user_profile: null,
        filters: {},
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
        },

        setErrors(backErrors) {
            this.errors = {};
            if (typeof backErrors === 'object') {
                for (const key in backErrors) {
                    this.errors[key] = Array.isArray(backErrors[key]) ? backErrors[key][0] : backErrors[key];
                }
            }
        },
       
        async fetchUsers(page = 1) {
            this.loading = true;
            this.error = null;
            try {
                const params = {
                    PageNumber: page,
                    PageSize: this.pagination.per_page,
                    ...this.filters
                };
                const res = await userService.getUsers(params);
                
                // Mapping according to the sample response structure: data { items: [...] }
                const responseData = res.data.data;
                if (responseData && responseData.items) {
                    this.users = responseData.items;
                    this.pagination = {
                        current_page: responseData.pageNumber || 1,
                        last_page: responseData.totalPages || 1,
                        per_page: responseData.pageSize || 10,
                        total: responseData.totalCount || 0,
                    };
                } else {
                    this.users = Array.isArray(responseData) ? responseData : [];
                }
            } catch (err) {
                console.error("Fetch users failed", err);
                toastr.error("Failed to fetch users");
            } finally {
                this.loading = false;
            }
        },

        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                this.fetchUsers(page);
            }
        },

        async createUser(data) {
            this.saving = true;
            this.clearErrors();
            try {
                const res = await userService.createUser(data);
                const newUser = res.data.data;
                // Add to list or refresh
                await this.fetchUsers(this.pagination.current_page);
                toastr.success("User created successfully");
                return newUser;
            } catch (error) {
                if (error.response && error.response.status === 422) {
                    this.setErrors(error.response.data.validationErrors || error.response.data.errors);
                }
                toastr.error(error.response?.data?.message || "Something went wrong");
                throw error;
            } finally {
                this.saving = false;
            }
        },

        async updateUser(payload) {
            this.saving = true;
            this.clearErrors();
            try {
                // Remove password if empty to avoid changing it
                const data = { ...payload };
                if (!data.password) {
                    delete data.password;
                }

                const res = await userService.updateUser(payload.id, data);
                toastr.success("User updated successfully");
                await this.fetchUsers(this.pagination.current_page);
                return res.data.data;
            } catch (error) {
                if (error.response && error.response.status === 422) {
                    this.setErrors(error.response.data.validationErrors || error.response.data.errors);
                }
                toastr.error(error.response?.data?.message || "Something went wrong");
                throw error;
            } finally {
                this.saving = false;
            }
        },

        async deleteUser(id) {
            try {
                await userService.deleteUser(id);
                toastr.success("User deleted successfully");
                await this.fetchUsers(this.pagination.current_page);
            } catch (err) {
                console.error("Failed to delete user:", err);
                toastr.error(err.response?.data?.message || "Delete failed");
                throw err;
            }
        },

        async fetchUserFilter(query = "") {
            this.loading = true;
            try {
                // Adjusting to the project's expectation for filter search
                const response = await userService.getUsers({ search: query });
                this.filterUsers = response.data.data?.items || response.data.data || [];
            } catch (error) {
                console.error("Fetch user filter failed", error);
            } finally {
                this.loading = false;
            }
        },

        async fetchRoleFilter() {
            this.loading = true;
            try {
                // Assuming sroles is the endpoint for role filter based on original code
                const response = await api.get("sroles");
                this.filterRoles = response.data.data || [];
            } catch (error) {
                console.error("Fetch role filter failed", error);
            } finally {
                this.loading = false;
            }
        },

        async applyFilters(filters = {}) {

            this.filters = { ...this.filters, ...filters };
            await this.fetchUsers(1);
        },
    },
});
