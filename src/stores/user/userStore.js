import { defineStore } from "pinia";
import api from "../../plugins/axios"; // তোমার axios instance (baseURL, headers সহ)
import toastr, { clear } from "toastr";
import { useAuthStore } from "./auth";
import { mapUserResponse } from "@/models/userModel";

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
                    CompanyId:1,
                    PageSize: this.pagination.per_page,
                    ...this.filters
                };

                const res = await api.get("users", { params });
                console.log("FULL API RESPONSE:", res.data); // 🔥 add this
                this.users = res.data.data.items || [];
                    this.pagination = {
                      current_page: res.data.data.pageNumber || 1,
                      last_page: res.data.data.totalPages || 1,
                      per_page: res.data.data.pageSize || 10,
                      total: res.data.data.totalCount || 0,
                    };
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

        async fetchUserFilter(query = "") {
            this.loading = true;
            this.error = null;
            try {
                const response = await api.get("users", {
                    params: { search: query },
                });
                //this.filterUsers = response.data.data;
                this.filterUsers = response.data.items || [];
            } catch (error) {
                console.error("Fetch user filter failed", error);
            } finally {
                this.loading = false;
            }
        },
        async fetchRoleFilter() {
            this.loading = true;
            try {
                const response = await api.get("sroles");
                this.filterRoles = response.data.data;
            } catch (error) {
                console.error("Fetch role filter failed", error);
            } finally {
                this.loading = false;
            }
        },



        async createUser(data) {
        console.log("request data", data)

            try {
                this.loading = true
                this.clearErrors()


                const res = await api.post("users", data);
                console.log(res);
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
                console.log("Request data", payload)
                this.loading = true
                this.clearErrors()
                const res = await api.patch(`users/${payload.id}`, payload);
                const updatedUser = res.data.data;
                const index = this.users.findIndex(u => u.id === payload.id);
                if (index !== -1) {
                    this.users.splice(index, 1, updatedUser);
                }

               // const res = await userService.updateUser(payload.id, data);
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
