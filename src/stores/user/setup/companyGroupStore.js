import { defineStore } from "pinia";
import api from "../../../plugins/axios";
import toastr from "toastr";

export const useCompanyGroupStore = defineStore("companyGroup", {
    state: () => ({
        groups: [],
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
        async fetchGroups(page = 1) {

            this.loading = true
            const params = {
                current_page: page,
                per_page: this.pagination.per_page,
            };
            try {
                const res = await api.get('/market/company-groups', { params })

                // console.log('fetch data groups', res)
                this.groups = res.data.groups?.data
                this.pagination = {
                    current_page: res.data.groups?.current_page || 1,
                    last_page: res.data.groups?.last_page || 1,
                    per_page: res.data.groups?.per_page || 10,
                    total: res.data.groups?.total || 0,
                };
                // console.log('fetch grouplist', res.data.groups?.data);
            } finally {
                this.loading = false
            }
        },
        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                this.fetchGroups(page);
            }
        },
     

        async addGroup(payload) {
            try {
                const res = await api.post("/market/company-groups", payload);

                const newGroup = res.data.group || res.data.data; // depends on your API response

                // Add new group at the beginning of the array reactively
                this.groups.unshift(newGroup);

                toastr.success('Company Group created successfully');

                // Optional: refetch first page only if needed for pagination consistency
                // await this.fetchGroups(1);
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create company group");
            }
        },


        async updateGroup(payload) {
            // console.log('Payload data:', payload);

            try {
                const res = await api.patch(`/market/company-groups/${payload.id}`, payload);

                const updatedGroup = res.data.group || res.data.data; // depends on your API response

                // Update the group in the local array
                const index = this.groups.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.groups.splice(index, 1, updatedGroup); // reactive replacement
                }

                // Optional: refetch first page if needed
                await this.fetchGroups(1);

                toastr.success('Company Group updated successfully');
            } catch (err) {
                console.error('Update failed:', err);

                // Optional: show toast for error
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deleteGroup(id) {
            try {
                await api.delete(`/market/company-groups/${id}`);
                this.groups = this.groups.filter(t => t.id !== id);
                toastr.success('Company Group deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
            }
        },
    },
});
