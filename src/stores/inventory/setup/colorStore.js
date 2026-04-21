import { defineStore } from "pinia";
import api from "../../../plugins/axios";
import toastr from "toastr";

const getDefaultFilters = () => ({
    SearchTerm: "",
    SortColumn: "",
    SortDirection: "",
});

const buildFilterParams = (filters = {}) => {
    const params = {};
    Object.entries(filters).forEach(([key, value]) => {
        const isEmptyString = typeof value === "string" && value.trim() === "";
        const isNullish = value === null || value === undefined;
        if (!isEmptyString && !isNullish) {
            params[key] = value;
        }
    });

    if (params.SortDirection) {
        params.SortDirection = String(params.SortDirection).toLowerCase();
    }

    return params;
};

const cleanPayload = (payload = {}) => {
    const data = {};
    Object.entries(payload).forEach(([key, value]) => {
        const isEmptyString = typeof value === "string" && value.trim() === "";
        const isNullish = value === null || value === undefined;
        if (!isEmptyString && !isNullish) {
            data[key] = value;
        }
    });

    return data;
};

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

export const useColorStore = defineStore("color", {
    state: () => ({
        colors: [],
        loading: false,
        error: null,
        errors: {},
        pagination: {
            current_page: 1,
            last_page: 1,
            per_page: 100,
            total: 0,
        },
        filters: getDefaultFilters(),
    }),

    actions: {
        async fetchColors(page = 1) {
            this.loading = true;
            this.error = null;

            const params = {
                PageNumber: page,
                PageSize: this.pagination.per_page,
                ...buildFilterParams(this.filters),
            };

            try {
                const res = await api.get("inv-item-colors", { params });
                this.colors = extractItems(res);
                this.pagination = extractPagination(res, this.pagination.per_page);
            } catch (err) {
                this.error = "Failed to load colors";
                toastr.error(err.response?.data?.message || "Failed to load Colors");
                throw err;
            } finally {
                this.loading = false;
            }
        },

        async fetchColor(id) {
            this.loading = true;
            this.error = null;

            try {
                const res = await api.get(`inv-item-colors/${id}`);
                return res.data?.data || res.data?.Data || res.data;
            } catch (err) {
                this.error = "Failed to load color";
                toastr.error(err.response?.data?.message || "Failed to load Color");
                throw err;
            } finally {
                this.loading = false;
            }
        },

        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                this.fetchColors(page);
            }
        },

        async addColor(payload) {
            this.errors = {};
            try {
                const res = await api.post("inv-item-colors", cleanPayload(payload));
                const newColor = res.data?.data || res.data?.Data || res.data;

                this.colors.unshift(newColor);
                toastr.success("Color created successfully");

                return newColor;
            } catch (err) {
                console.error("Add failed:", err);
                this.errors = err.response?.data?.errors || {};
                toastr.error(err.response?.data?.message || "Failed to create Color");
                throw err;
            }
        },

        async updateColor(payload) {
            this.errors = {};
            try {
                const res = await api.patch(`inv-item-colors/${payload.id}`, cleanPayload(payload));
                const updatedColor = res.data?.data || res.data?.Data || res.data;

                const index = this.colors.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.colors.splice(index, 1, updatedColor);
                }

                toastr.success("Color updated successfully");
            } catch (err) {
                console.error("Update failed:", err);
                this.errors = err.response?.data?.errors || {};
                toastr.error(err.response?.data?.message || "Update failed");
                throw err;
            }
        },

        async deleteColor(id) {
            try {
                await api.delete(`inv-item-colors/${id}`);
                this.colors = this.colors.filter(t => t.id !== id);
                toastr.success("Color deleted successfully");
            } catch (err) {
                console.error("Delete failed:", err);
                toastr.error(err.response?.data?.message || "Delete failed");
                throw err;
            }
        },

        resetFilters() {
            this.filters = getDefaultFilters();
        },
    },
});
