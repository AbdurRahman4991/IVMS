import { defineStore } from "pinia";
import api from "../plugins/axios"; // তোমার axios instance (baseURL, headers সহ)
import toastr, { clear } from "toastr";
import { useAuthStore } from "./auth";

export const useTerritoryUserStore = defineStore("TerritoryUserMapStore", {
    state: () => ({
        users: [],
        filterUsers: [],
        user_profile: null,
        thanas: [],
        filters: {},
        filterRoles: [],
        pagination: {
            current_page: 1,
            last_page: 1,
            per_page: 100,
            total: 0,
        },

        loading: false,
        error: null,
        errors: {},
    }),

    actions: {

        clearErrors() {
            this.errors = {};
        },
        setErrors(backErrors) {
            this.errors = {}
            for (const key in backErrors) {
                this.errors[key] = backErrors[key][0];
            }
        },
        async transferPull() {


            this.Loading = true
            this.error = null
            try {
                const response = await api.get('transferPull')
                // console.log('ddddd', response);
                // start auto logout checks
                toastr.success(response.data.message);
                toastr.success('User Create :', response.data.inserted > 0 ? response.data.inserted : 0);
                // toastr.success('User Update :',response.data.updated ?? 0);
                // toastr.success('Total User:', response.data.total ?? 0);
                // authStore.startAutoLogout()

            } catch (err) {
                this.error = err.response?.data?.message || 'login Failed'
            } finally {
                this.Loading = false
            }
        },
        /**
         * 📄 Fetch users (with filters & pagination)
         */
        async fetchUsers(page = 1) {
            this.loading = true;
            this.error = null;

            try {
                // ফিল্টারগুলোর মধ্যে যেগুলো ফাঁকা থাকবে সেগুলো প্যারামিটার হিসেবে পাঠাবেন না
                const params = {
                    current_page: page,
                    per_page: this.pagination.per_page,
                    filters: this.filters,
                };

                // console.log("Fetching users with params:", params);

                const res = await api.get("/market/territory-user-mappings", { params });

                // console.log("API response usrs:", res.data);

                if (res.data.status) {
                    this.users = res.data.users?.data || [];
                    // console.log('retailerdde', res.data.users)
                    this.pagination = {
                        current_page: res.data.users?.current_page || 1,
                        last_page: res.data.users?.last_page || 1,
                        per_page: res.data.users?.per_page || 10,
                        total: res.data.users?.total || 0,
                    };
                } else {
                    this.error = "Invalid API response format";
                    // console.warn("Invalid response format", res.data);
                }
            } catch (err) {
                console.error("Axios catch triggered", err);
                if (err.response) {
                    this.error = err.response.data.message || "API responded with an error";
                } else if (err.request) {
                    this.error = "No response from server";
                } else {
                    this.error = err.message;
                }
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

            // console.log('user search', query)
            this.loading = true;
            this.error = null;
            try {
                const response = await api.get("market/territory-user-mappings/userByThanaFilter", {
                    params: { search: query },
                });
                // console.log('user data lissts', response.data.users)
                this.filterUsers = response.data.users;
            } catch (error) {
                this.error =
                    error.response?.data?.message || "Failed to fetch retailer data.";
            } finally {
                this.loading = false;
            }
        },
        async fetchRoleFilter(query = "") {

            // console.log('user search', query)
            this.loading = true;
            this.error = null;
            try {
                const response = await api.get("market/territory-user-mappings/userByRoleFilter");
                console.log('role data lissts', response.data.roles)
                this.filterRoles = response.data.roles;
            } catch (error) {
                this.error =
                    error.response?.data?.message || "Failed to fetch retailer data.";
            } finally {
                this.loading = false;
            }
        },



        /**
         * ➕ Create retailer
         */
        async createUser(data) {

            try {
                this.loading = true
                this.clearErrors()

                const res = await api.post("/market/territory-user-mappings", data);
                // console.log("Create user response:ccccdf", res.data);
                if (res.data.status) {
                    this.fetchUsers(); // refresh list
                    toastr.success(res.data.message || "User created successfully");
                }
                // success message
            } catch (error) {
                if (error.response && error.response.status === 422) {
                    // Laravel validation errors
                    const errors = error.response.data.errors;
                    this.setErrors(errors);
                    // Optional: show all errors in toast or save to reactive variable
                    for (const key in errors) {
                        toastr.error(errors[key][0]); // show first error for each field
                    }
                } else {
                    toastr.error("Something went wrong");
                    console.error("Add failed:", error);
                }
                console.error("Failed to create retailer:", error);
                throw error;
            } finally {
                this.loading = false
            }
        },
        async userProfileShow(username) {

            try {
                const response = await api.get(`market/territory-user-mappings/user-profile/${username}`)
                // console.log('User Profile Response:', response.data)
                this.user_profile = response.data
                return this.user_profile
            } catch (err) {
                this.error = err.response?.data?.message || 'Fetch User Profile Failed'
                throw err
            }
        },

        async singleUserUpdate(id, data) {
            try {
                this.loading = true
                this.clearErrors()
                const res = await api.patch(`/market/territory-user-mappings/user-Update/${id}`, data);
                if (res.data.status) {
                    this.fetchUsers();
                    toastr.success(res.data.message || "User updated successfully");
                }
                return res.data;
            } catch (error) {
                if (error.response && error.response.status === 422) {
                    // Laravel validation errors
                    const errors = error.response.data.errors;
                    this.setErrors(errors);
                    // Optional: show all errors in toast or save to reactive variable
                    for (const key in errors) {
                        toastr.error(errors[key][0]); // show first error for each field
                    }
                } else {
                    toastr.error("Something went wrong");
                    console.error("Add failed:", error);
                }
                console.error("Failed to update retailer:", error);
                throw error;
            } finally {
                this.loading = false
            }
        },


        /**
         * ✏️ Update retailer
         */
        async updateUser(id, data) {
            try {
                this.loading = true
                this.clearErrors()
                const res = await api.patch(`/market/territory-user-mappings/${id}`, data);
                if (res.data.status) {
                    this.fetchUsers();
                    toastr.success(res.data.message || "User updated successfully");
                }
                return res.data;
            } catch (error) {
                if (error.response && error.response.status === 422) {
                    // Laravel validation errors
                    const errors = error.response.data.errors;
                    this.setErrors(errors);
                    // Optional: show all errors in toast or save to reactive variable
                    for (const key in errors) {
                        toastr.error(errors[key][0]); // show first error for each field
                    }
                } else {
                    toastr.error("Something went wrong");
                    console.error("Add failed:", error);
                }
                console.error("Failed to update retailer:", error);
                throw error;
            } finally {
                this.loading = false
            }
        },


        /**
         * ❌ Delete retailer
         */
        async deleteUser(id) {
            try {
                const res = await api.delete(`/market/territory-user-mappings/${id}`);
                if (res.data.status) {
                    this.fetchUsers();
                }
                return res.data;
            } catch (err) {
                console.error("Failed to delete retailer:", err);
                throw err.response?.data || err;
            }
        },

        /**
         * 🔍 Update filters & reload data
         */
        async applyFilters(filters = {}) {
            this.filters = { ...this.filters, ...filters, page: 1 };
            await this.fetchUsers();
        },

        /**
         * 📄 Change page
         */
        async changePage(page) {
            this.filters.page = page;
            await this.fetchUsers();
        },
    },
});
