import { defineStore } from "pinia";
import api from "../../../plugins/axios";
import toastr from "toastr";
import { getApiErrorMessage, getApiValidationErrors } from '../../../utils/errorHandler';

const ENDPOINT = "invitemorigins";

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

const normalizeOrigin = (origin = {}) => ({
    ...origin,
    id: origin.id ?? origin.Id ?? null,
    origin: origin.origin ?? origin.Origin ?? origin.name ?? origin.Name ?? origin.originName ?? origin.OriginName ?? "",
    name: origin.name ?? origin.Name ?? origin.origin ?? origin.Origin ?? origin.originName ?? origin.OriginName ?? "",
    custom_code: origin.custom_code ?? origin.customCode ?? origin.CustomCode ?? origin.code ?? origin.Code ?? "",
});

const extractEntity = (response) => normalizeOrigin(response?.data?.data || response?.data?.Data || response?.data || response);

export const useOriginStore = defineStore("origin", {
    state: () => ({
        origins: [],
        loading: false,
        submitting: false,
        error: null,
        errors: {},
        pagination: {
            current_page: 1,
            last_page: 1,
            per_page: 100,
            total: 0,
        },
    }),

    actions: {
        clearErrors() {
            this.errors = {};
            this.error = null;
        },

        async fetchOrigins(page = 1) {
            this.loading = true;
            this.clearErrors();

            const params = {
                PageNumber: page,
                PageSize: this.pagination.per_page,
            };

            try {
                const res = await api.get(ENDPOINT, { params });
                this.origins = extractItems(res).map(normalizeOrigin);
                this.pagination = extractPagination(res, this.pagination.per_page);
                return this.origins;
            } catch (err) {
                this.error = getApiErrorMessage(err, "Failed to load Origins");
                toastr.error(this.error);
                throw err;
            } finally {
                this.loading = false;
            }
        },

        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                return this.fetchOrigins(page);
            }
        },

        async addOrigin(payload) {
            this.submitting = true;
            this.clearErrors();

            try {
                const res = await api.post(ENDPOINT, payload);
                const newOrigin = extractEntity(res);
                this.origins.unshift(newOrigin);
                this.pagination.total += 1;
                toastr.success("Origin created successfully");
                return newOrigin;
            } catch (err) {
                this.errors = getApiValidationErrors(err) || {};
                this.error = getApiErrorMessage(err, "Failed to create Origin");
                toastr.error(this.error);
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        async updateOrigin(payload) {
            this.submitting = true;
            this.clearErrors();

            try {
                const res = await api.patch(`${ENDPOINT}/${payload.id}`, payload);
                const updatedOrigin = extractEntity(res);
                const index = this.origins.findIndex((origin) => origin.id === payload.id);

                if (index !== -1) {
                    this.origins.splice(index, 1, updatedOrigin);
                }

                toastr.success("Origin updated successfully");
                return updatedOrigin;
            } catch (err) {
                this.errors = getApiValidationErrors(err) || {};
                this.error = getApiErrorMessage(err, "Update failed");
                toastr.error(this.error);
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        async deleteOrigin(id) {
            this.submitting = true;
            this.clearErrors();

            try {
                await api.delete(`${ENDPOINT}/${id}`);
                this.origins = this.origins.filter((origin) => origin.id !== id);
                this.pagination.total = Math.max((this.pagination.total || 1) - 1, 0);
                toastr.success("Origin deleted successfully");
            } catch (err) {
                this.error = getApiErrorMessage(err, "Delete failed");
                toastr.error(this.error);
                throw err;
            } finally {
                this.submitting = false;
            }
        },
    },
});
