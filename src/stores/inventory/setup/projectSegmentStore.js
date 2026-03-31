import { defineStore } from "pinia";
import api from "../../../plugins/axios";
import toastr from "toastr";

export const useProjectSegmentStore = defineStore("projectSegment", {
    state: () => ({
        projectSegments: [],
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
        async fetchProjectSegments(page = 1) {
            this.loading = true;
            const params = {
                PageNumber: page,
                PageSize: this.pagination.per_page,
            };
            try {
                const res = await api.get('cmnprojectsegments', { params });
                this.projectSegments = res.data.data;
                this.pagination = {
                    current_page: res.data.pageNumber || 1,
                    last_page: res.data.totalPages || 1,
                    per_page: res.data.pageSize || 10,
                    total: res.data.totalCount || 0,
                };
            } finally {
                this.loading = false;
            }
        },

        async addProjectSegment(payload) {
            try {
                const res = await api.post("cmnprojectsegments", payload);
                const newItem = res.data.data;
                this.projectSegments.unshift(newItem);
                toastr.success('Project Segment created successfully');
                return newItem;
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create Project Segment");
                throw err;
            }
        },

        async updateProjectSegment(payload) {
            try {
                const res = await api.patch(`cmnprojectsegments/${payload.id}`, payload);
                const updatedItem = res.data.data;
                const index = this.projectSegments.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.projectSegments.splice(index, 1, updatedItem);
                }
                toastr.success('Project Segment updated successfully');
            } catch (err) {
                console.error('Update failed:', err);
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },

        async deleteProjectSegment(id) {
            try {
                await api.delete(`cmnprojectsegments/${id}`);
                this.projectSegments = this.projectSegments.filter(t => t.id !== id);
                toastr.success('Project Segment deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
                toastr.error(err.response?.data?.message || 'Delete failed');
            }
        },
    },
});
