import { defineStore } from "pinia";
import api from "../../../plugins/axios";
import toastr from "toastr";
import { useAuthStore } from "../auth";

export const useRoleStore = defineStore("role", {
    state: () => ({

        roles: [],
        allPermissions: [],
        assignUsers: [],
        allUsers: [],
        loading: false,
        error: null,
        pagination: {
            current_page: 1,
            last_page: 1,
            per_page: 100,
            total: 0,
        },
    }),

    actions: {
        async fetchRoles(page = 1) {

            this.loading = true
            const params = {
                current_page: page,
                per_page: this.pagination.per_page,
            };
            try {
                const res = await api.get('/market/roles', { params })

                // console.log('fetch data role', res)
                this.roles = res.data.roles?.data
                this.allPermissions = res.data.allPermissions
                this.allUsers = res.data.allUsers
                // console.log(res.data.permissions)
                this.pagination = {
                    current_page: res.data.roles?.current_page || 1,
                    last_page: res.data.roles?.last_page || 1,
                    per_page: res.data.roles?.per_page || 10,
                    total: res.data.roles?.total || 0,
                };

            } finally {
                this.loading = false
            }
        },

        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                this.fetchroles(page);
            }
        },
        async fetchAssignUsers(roleId) {

            this.loading = true

            try {
                const res = await api.get(`/market/roles/${roleId}/assign-users`)

                // console.log('fetch data role', res)

                this.assignUsers = res.data.assignUsers

            } finally {
                this.loading = false
            }
        },

        async addRole(payload) {
            try {
                const auth = useAuthStore()
                const res = await api.post("/market/roles", payload);

                const newRole = res.data.role || res.data.data; // depends on your API response

                // Add new role at the beginning of the array reactively
                this.roles.unshift(newRole);

                toastr.success('Role created successfully');
                // Optional: refetch first page if needed
                await this.fetchRoles(1);
                

                // Optional: refetch first page only if needed for pagination consistency
                // await this.fetchroles(1);
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create role");
            }
        },


        async updateRole(payload) {
            // console.log('Payload data:', payload);

            try {
                const auth = useAuthStore()

                const res = await api.patch(`/market/roles/${payload.id}`, payload);


                const updatedRole = res.data.role || res.data.data; // depends on your API response

                // Update the role in the local array
                const index = this.roles.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.roles.splice(index, 1, updatedRole); // reactive replacement
                }

                // Optional: refetch first page if needed
                await this.fetchRoles(1);
                
                toastr.success('Role updated successfully');

            } catch (err) {
                console.error('Update failed:', err);

                // Optional: show toast for error
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deleteRole(id) {
            try {
                const auth = useAuthStore()
                await api.delete(`/market/roles/${id}`);
                this.roles = this.roles.filter(t => t.id !== id);
                toastr.success(res.data.message)
            } catch (err) {
                console.error("Delete failed:", err);
            }
        },
    },
});
