import { defineStore } from "pinia";
import api from "../../../plugins/axios";
import toastr from "toastr";

const ENDPOINT = "inv-items";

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
    const preparedPayload = {
        ...payload,
        status: payload.status ?? (payload.active === true ? "1" : payload.active === false ? "0" : undefined),
    };
    const data = {};

    Object.entries(preparedPayload).forEach(([key, value]) => {
        const isEmptyString = typeof value === "string" && value.trim() === "";
        const isNullish = value === null || value === undefined;

        if (!isEmptyString && !isNullish && key !== "active") {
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

const normalizeStatus = (status) => {
    if (typeof status === "boolean") return status ? "1" : "0";
    return String(status ?? "1") === "1" || String(status).toLowerCase() === "true" ? "1" : "0";
};

const normalizeBoolean = (value) => value === true || String(value).toLowerCase() === "true" || String(value) === "1";

const normalizeItem = (item = {}) => ({
    ...item,
    id: item.id ?? item.Id ?? null,
    code: item.code ?? item.Code ?? item.custom_code ?? item.customCode ?? "",
    name: item.name ?? item.Name ?? item.item_name ?? item.itemName ?? item.ItemName ?? "",
    category_id: item.category_id ?? item.categoryId ?? item.CategoryId ?? null,
    group_id: item.group_id ?? item.groupId ?? item.GroupId ?? null,
    unit_id: item.unit_id ?? item.unitId ?? item.UnitId ?? null,
    brand_id: item.brand_id ?? item.brandId ?? item.BrandId ?? null,
    color_id: item.color_id ?? item.colorId ?? item.ColorId ?? null,
    style_id: item.style_id ?? item.styleId ?? item.StyleId ?? item.type_style ?? null,
    model_id: item.model_id ?? item.modelId ?? item.ModelId ?? null,
    size_id: item.size_id ?? item.sizeId ?? item.SizeId ?? null,
    grade_id: item.grade_id ?? item.gradeId ?? item.GradeId ?? null,
    origin_id: item.origin_id ?? item.originId ?? item.OriginId ?? null,
    category_name: item.category_name ?? item.categoryName ?? item.CategoryName ?? item.category?.name ?? "",
    group_name: item.group_name ?? item.groupName ?? item.GroupName ?? item.group?.name ?? "",
    unit_name: item.unit_name ?? item.unitName ?? item.UnitName ?? item.unit?.name ?? "",
    brand_name: item.brand_name ?? item.brandName ?? item.BrandName ?? item.brand?.name ?? "",
    color_name: item.color_name ?? item.colorName ?? item.ColorName ?? item.color?.name ?? "",
    style_name: item.style_name ?? item.styleName ?? item.StyleName ?? item.style?.name ?? "",
    model_name: item.model_name ?? item.modelName ?? item.ModelName ?? item.model?.name ?? "",
    size_name: item.size_name ?? item.sizeName ?? item.SizeName ?? item.size?.name ?? "",
    grade_name: item.grade_name ?? item.gradeName ?? item.GradeName ?? item.grade?.name ?? "",
    origin_name: item.origin_name ?? item.originName ?? item.OriginName ?? item.origin?.name ?? "",
    barcode: item.barcode ?? item.Barcode ?? "",
    specification: item.specification ?? item.Specification ?? "",
    status: normalizeStatus(item.status ?? item.active ?? item.isActive),
    is_service_item: normalizeBoolean(item.is_service_item ?? item.isServiceItem ?? item.IsServiceItem),
});

const extractEntity = (response) => normalizeItem(response?.data?.data || response?.data?.Data || response?.data || response);

export const useItemStore = defineStore("item", {
    state: () => ({
        items: [],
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
        filters: getDefaultFilters(),
    }),

    actions: {
        clearErrors() {
            this.errors = {};
            this.error = null;
        },

        async fetchItems(page = 1) {
            this.loading = true;
            this.clearErrors();

            const params = {
                PageNumber: page,
                PageSize: this.pagination.per_page,
                ...buildFilterParams(this.filters),
            };

            try {
                const res = await api.get(ENDPOINT, { params });
                this.items = extractItems(res).map(normalizeItem);
                this.pagination = extractPagination(res, this.pagination.per_page);
                return this.items;
            } catch (err) {
                this.error = err.response?.data?.message || "Failed to load Items";
                toastr.error(this.error);
                throw err;
            } finally {
                this.loading = false;
            }
        },

        async fetchItem(id) {
            this.loading = true;
            this.clearErrors();

            try {
                const res = await api.get(`${ENDPOINT}/${id}`);
                return extractEntity(res);
            } catch (err) {
                this.error = err.response?.data?.message || "Failed to load Item";
                toastr.error(this.error);
                throw err;
            } finally {
                this.loading = false;
            }
        },

        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                return this.fetchItems(page);
            }
        },

        async addItem(payload) {
            this.submitting = true;
            this.clearErrors();

            try {
                const res = await api.post(ENDPOINT, cleanPayload(payload));
                const newItem = extractEntity(res);
                this.items.unshift(newItem);
                this.pagination.total += 1;
                toastr.success("Item created successfully");
                return newItem;
            } catch (err) {
                this.errors = err.response?.data?.errors || {};
                this.error = err.response?.data?.message || "Failed to create Item";
                toastr.error(this.error);
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        async updateItem(payload) {
            this.submitting = true;
            this.clearErrors();

            try {
                const res = await api.patch(`${ENDPOINT}/${payload.id}`, cleanPayload(payload));
                const updatedItem = extractEntity(res);
                const index = this.items.findIndex((item) => item.id === payload.id);

                if (index !== -1) {
                    this.items.splice(index, 1, updatedItem);
                }

                toastr.success("Item updated successfully");
                return updatedItem;
            } catch (err) {
                this.errors = err.response?.data?.errors || {};
                this.error = err.response?.data?.message || "Update failed";
                toastr.error(this.error);
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        async deleteItem(id) {
            this.submitting = true;
            this.clearErrors();

            try {
                await api.delete(`${ENDPOINT}/${id}`);
                this.items = this.items.filter((item) => item.id !== id);
                this.pagination.total = Math.max((this.pagination.total || 1) - 1, 0);
                toastr.success("Item deleted successfully");
            } catch (err) {
                this.error = err.response?.data?.message || "Delete failed";
                toastr.error(this.error);
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        resetFilters() {
            this.filters = getDefaultFilters();
        },
    },
});
