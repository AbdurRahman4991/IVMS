import { defineStore } from "pinia";
import api from "../../../plugins/axios";
import toastr from "toastr";
import { useAuthStore } from "../auth";

const normalizeRole = (role = {}) => ({
    ...role,
    id: role.id ?? role.roleId ?? null,
    name: role.name ?? role.roleName ?? "",
});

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
                PageNumber: page,
                PageSize: this.pagination.per_page,
            };
            try {
                const res = await api.get('roles', { params })

                this.roles = Array.isArray(res.data.data)
                    ? res.data.data.map(normalizeRole)
                    : []
                this.allPermissions = res.data.allPermissions
                this.allUsers = res.data.allUsers
                this.pagination = {
                    current_page: res.data.pageNumber || 1,
                    last_page: res.data.totalPages || 1,
                    per_page: res.data.pageSize || 10,
                    total: res.data.totalCount || 0,
                };

            } finally {
                this.loading = false
            }
        },

        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                this.fetchRoles(page);
            }
        },
        async fetchAssignUsers(roleId) {

            this.loading = true

            try {
                const res = await api.get(`roles/${roleId}/assign-users`)

                this.assignUsers = res.data.assignUsers

            } finally {
                this.loading = false
            }
        },

        async addRole(payload) {
            try {
                const res = await api.post("roles", payload);

                const newRole = normalizeRole(res.data.data);

                this.roles.unshift(newRole);

                toastr.success('Role created successfully');
                
                return newRole;
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create role");
                throw err;
            }
        },


        async updateRole(payload) {
            try {
                const res = await api.patch(`roles/${payload.id}`, payload);

                const updatedRole = normalizeRole(res.data.data);

                const index = this.roles.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.roles.splice(index, 1, updatedRole);
                }

                toastr.success('Role updated successfully');

            } catch (err) {
                console.error('Update failed:', err);
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deleteRole(id) {
            try {
                await api.delete(`roles/${id}`);
                this.roles = this.roles.filter(t => t.id !== id);
                toastr.success('Role deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
                toastr.error(err.response?.data?.message || 'Delete failed');
            }
        },
    },
});
