import { defineStore } from "pinia";
import api from "../../../plugins/axios";
import toastr from "toastr";

export const usePermissionStore = defineStore("permission", {
    state: () => ({

        permissions: [],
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
        async fetchPermissions(page = 1) {

            this.loading = true
            const params = {
                PageNumber: page,
                PageSize: this.pagination.per_page,
            };
            try {
                const res = await api.get('resources', { params })
                console.log("Fetch permissions response:", res.data);

                this.permissions = res.data.items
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
                this.fetchPermissions(page);
            }
        },


        async addPermission(payload) {
            this.loading = true;
            try {
                const res = await api.post("resources", payload);

                const newPermission = res.data.data ?? res.data;

                this.permissions.unshift(newPermission);

                toastr.success('Permission created successfully');

                return newPermission;
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create permission");
                throw err;
            } finally {
                this.loading = false;
            }
        },


        async updatePermission(payload) {
            this.loading = true;
            try {
                const id = payload.rId ?? payload.id;
                const res = await api.patch(`resources/${id}`, payload);

                await this.fetchPermissions();

                toastr.success('Permission updated successfully');
            } catch (err) {
                console.error('Update failed:', err);
                toastr.error(err.response?.data?.message || 'Update failed');
            } finally {
                this.loading = false;
            }
        },



        async deletePermission(id) {
            this.loading = true;
            try {
                await api.delete(`resources/${id}`);
                this.permissions = this.permissions.filter(t => (t.rId ?? t.id) !== id);
                toastr.success('Permission deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
                toastr.error(err.response?.data?.message || 'Delete failed');
            } finally {
                this.loading = false;
            }
        },
    },
});
