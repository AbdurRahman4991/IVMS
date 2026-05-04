import { defineStore } from "pinia";
import api from "../../../plugins/axios";
import toastr from "toastr";
import { getApiErrorMessage, getApiValidationErrors } from '../../../utils/errorHandler';

const ENDPOINT = "cmn-project-segments";

const extractItems = (response) => {
    const root = response?.data || {};
    const data = root?.data || root?.Data;

    if (Array.isArray(data?.items)) return data.items;
    if (Array.isArray(data?.Items)) return data.Items;
    if (Array.isArray(root?.items)) return root.items;
    if (Array.isArray(root?.Items)) return root.Items;
    if (Array.isArray(data)) return data;
    if (Array.isArray(root)) return root;

    return [];
};

const extractPagination = (response, fallbackPerPage = 100) => {
    const root = response?.data || {};
    const data = root?.data || root?.Data || {};

    return {
        current_page: data.pageNumber || data.PageNumber || root.pageNumber || root.PageNumber || 1,
        last_page: data.totalPages || data.TotalPages || root.totalPages || root.TotalPages || 1,
        per_page: data.pageSize || data.PageSize || root.pageSize || root.PageSize || fallbackPerPage,
        total: data.totalCount || data.TotalCount || root.totalCount || root.TotalCount || extractItems(response).length || 0,
    };
};

const extractEntity = (response) => response?.data?.data || response?.data?.Data || response?.data || response;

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
                const res = await api.get(ENDPOINT, { params });
                this.projectSegments = extractItems(res);
                this.pagination = extractPagination(res, this.pagination.per_page);
                return this.projectSegments;
            } catch (err) {
                this.error = getApiErrorMessage(err, "Failed to load Project Segments");
                toastr.error(this.error);
                throw err;
            } finally {
                this.loading = false;
            }
        },

        async addProjectSegment(payload) {
            try {
                const res = await api.post(ENDPOINT, payload);
                const newItem = extractEntity(res);
                this.projectSegments.unshift(newItem);
                toastr.success('Project Segment created successfully');
                return newItem;
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(getApiErrorMessage(err, "Failed to create Project Segment"));
                throw err;
            }
        },

        async updateProjectSegment(payload) {
            try {
                const res = await api.patch(`${ENDPOINT}/${payload.id}`, payload);
                const updatedItem = extractEntity(res);
                const index = this.projectSegments.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.projectSegments.splice(index, 1, updatedItem);
                }
                toastr.success('Project Segment updated successfully');
            } catch (err) {
                console.error('Update failed:', err);
                toastr.error(getApiErrorMessage(err, 'Update failed'));
            }
        },

        async deleteProjectSegment(id) {
            try {
                await api.delete(`${ENDPOINT}/${id}`);
                this.projectSegments = this.projectSegments.filter(t => t.id !== id);
                toastr.success('Project Segment deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
                toastr.error(getApiErrorMessage(err, 'Delete failed'));
            }
        },
    },
});
