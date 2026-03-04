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
                current_page: page,
                per_page: this.pagination.per_page,
            };
            try {
                const res = await api.get('/market/permissions', { params })

                // console.log('fetch data brands', res)
                this.permissions = res.data.permissions?.data
                this.pagination = {
                    current_page: res.data.permissions?.current_page || 1,
                    last_page: res.data.permissions?.last_page || 1,
                    per_page: res.data.permissions?.per_page || 10,
                    total: res.data.permissions?.total || 0,
                };
                // console.log('fetch brandlist', res.data.brands?.data);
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
            try {
                const res = await api.post("/market/permissions", payload);

                const newPermission = res.data.permission || res.data.data; // depends on your API response

                // Add new brand at the beginning of the array reactively
                this.permissions.unshift(newPermission);

                toastr.success('Permission created successfully');

                // Optional: refetch first page only if needed for pagination consistency
                // await this.fetchPermissions(1);
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create brand");
            }
        },


        async updatePermission(payload) {
            // console.log('Payload data:', payload);

            try {
                const res = await api.patch(`/market/permissions/${payload.id}`, payload);

                const updatedPermission = res.data.brand || res.data.data; // depends on your API response

                // Update the brand in the local array
                const index = this.permissions.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.permissions.splice(index, 1, updatedPermission); // reactive replacement
                }

                // Optional: refetch first page if needed
                await this.fetchPermissions(1);

                toastr.success('Permission updated successfully');
            } catch (err) {
                console.error('Update failed:', err);

                // Optional: show toast for error
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deletePermission(id) {
            try {
                await api.delete(`/market/permissions/${id}`);
                this.permissions = this.permissions.filter(t => t.id !== id);
                toastr.success(res.data.message)
            } catch (err) {
                console.error("Delete failed:", err);
            }
        },
    },
});
