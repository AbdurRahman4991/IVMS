import { defineStore } from "pinia";
import api from "../../../plugins/axios";
import toastr from "toastr";
import { getApiErrorMessage, getApiValidationErrors } from "@/utils/errorHandler";

const ENDPOINT = "inv-items";

const LOOKUP_ENDPOINTS = {
    categories: "item-categories",
    groups: "inv-item-groups",
    units: "inv-units",
    brands: "inv-item-brands",
    typeStyles: "inv-item-styles",
    sizes: "inv-item-sizes",
    grades: "inv-item-grades",
    origins: "invitemorigins",
    models: "inv-item-models",
};

const getDefaultFilters = () => ({
    SearchTerm: "",
    CategoryId: "",
    GroupId: "",
    SortColumn: "name",
    SortDirection: "asc",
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

const toNullableNumber = (value) => {
    if (value === "" || value === null || value === undefined) return null;

    const numberValue = Number(value);
    return Number.isFinite(numberValue) && numberValue > 0 ? numberValue : null;
};

const normalizeStatus = (status) => {
    if (typeof status === "boolean") return status;
    return String(status ?? "1") === "1" || String(status).toLowerCase() === "true";
};

const cleanString = (value) => {
    if (value === null || value === undefined) return null;
    const stringValue = String(value).trim();
    return stringValue || null;
};

const cleanPayload = (payload = {}) => {
    return {
        name: cleanString(payload.name ?? payload.Name) ?? "",
        code: cleanString(payload.code ?? payload.Code),
        cmnCompanyId: toNullableNumber(payload.company_id ?? payload.companyId ?? payload.CompanyId ?? payload.cmnCompanyId ?? payload.CmnCompanyId),
        invItemCategoryId: toNullableNumber(payload.invItemCategoryId ?? payload.InvItemCategoryId ?? payload.category_id ?? payload.categoryId ?? payload.CategoryId),
        invItemGroupId: toNullableNumber(payload.invItemGroupId ?? payload.InvItemGroupId ?? payload.group_id ?? payload.groupId ?? payload.GroupId),
        invUnitId: toNullableNumber(payload.invUnitId ?? payload.InvUnitId ?? payload.unit_id ?? payload.unitId ?? payload.UnitId),
        brandId: toNullableNumber(payload.brandId ?? payload.BrandId ?? payload.brand_id ?? payload.itemBrandId ?? payload.ItemBrandId),
        itemColorId: toNullableNumber(payload.itemColorId ?? payload.ItemColorId ?? payload.color_id ?? payload.colorId),
        itemStyleId: toNullableNumber(payload.itemStyleId ?? payload.ItemStyleId ?? payload.style_id ?? payload.styleId ?? payload.type_style),
        itemModelId: toNullableNumber(payload.itemModelId ?? payload.ItemModelId ?? payload.model_id ?? payload.modelId ?? payload.model),
        itemSizeId: toNullableNumber(payload.itemSizeId ?? payload.ItemSizeId ?? payload.size_id ?? payload.sizeId ?? payload.size),
        itemGradeId: toNullableNumber(payload.itemGradeId ?? payload.ItemGradeId ?? payload.grade_id ?? payload.gradeId ?? payload.grade),
        originId: null,
        description: cleanString(payload.description ?? payload.Description),
        specification: cleanString(payload.specification ?? payload.Specification),
        barcode: cleanString(payload.barcode ?? payload.Barcode),
        salesPrice: payload.salesPrice ?? payload.SalesPrice ?? null,
        status: normalizeStatus(payload.status ?? payload.Status ?? payload.active),
        isServiceItem: payload.isServiceItem ?? payload.IsServiceItem ?? payload.is_service_item ?? false,
    };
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

const normalizeStatusLabel = (status) => normalizeStatus(status) ? "1" : "0";

const normalizeBoolean = (value) => value === true || String(value).toLowerCase() === "true" || String(value) === "1";

const normalizeItem = (item = {}) => ({
    ...item,
    id: item.id ?? item.Id ?? null,
    code: item.code ?? item.Code ?? item.custom_code ?? item.customCode ?? "",
    name: item.name ?? item.Name ?? item.item_name ?? item.itemName ?? item.ItemName ?? "",
    company_id: toNullableNumber(item.company_id ?? item.companyId ?? item.CompanyId ?? item.cmnCompanyId ?? item.CmnCompanyId),
    category_id: toNullableNumber(item.category_id ?? item.categoryId ?? item.CategoryId ?? item.invItemCategoryId ?? item.InvItemCategoryId),
    group_id: toNullableNumber(item.group_id ?? item.groupId ?? item.GroupId ?? item.invItemGroupId ?? item.InvItemGroupId),
    unit_id: toNullableNumber(item.unit_id ?? item.unitId ?? item.UnitId ?? item.invUnitId ?? item.InvUnitId),
    brand_id: toNullableNumber(item.brand_id ?? item.brandId ?? item.BrandId ?? item.itemBrandId ?? item.ItemBrandId ?? item.invItemBrandId ?? item.InvItemBrandId ?? item.brand?.id ?? item.brand?.Id),
    color_id: toNullableNumber(item.color_id ?? item.colorId ?? item.ColorId ?? item.itemColorId ?? item.ItemColorId),
    style_id: toNullableNumber(item.style_id ?? item.styleId ?? item.StyleId ?? item.itemStyleId ?? item.ItemStyleId ?? item.type_style),
    model_id: toNullableNumber(item.model_id ?? item.modelId ?? item.ModelId ?? item.itemModelId ?? item.ItemModelId),
    size_id: toNullableNumber(item.size_id ?? item.sizeId ?? item.SizeId ?? item.itemSizeId ?? item.ItemSizeId),
    grade_id: toNullableNumber(item.grade_id ?? item.gradeId ?? item.GradeId ?? item.itemGradeId ?? item.ItemGradeId),
    origin_id: null,
    company_name: item.company_name ?? item.companyName ?? item.CompanyName ?? item.company?.name ?? "",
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
    specification: item.specification ?? item.Specification ?? item.itemSpecification ?? item.ItemSpecification ?? "",
    description: item.description ?? item.Description ?? "",
    status: normalizeStatusLabel(item.status ?? item.Status ?? item.active ?? item.isActive),
    is_service_item: normalizeBoolean(item.is_service_item ?? item.isServiceItem ?? item.IsServiceItem),
});

const normalizeLookup = (item = {}, type = "") => ({
    ...item,
    id: item.id ?? item.Id ?? null,
    name:
        item.name ??
        item.Name ??
        item.groupName ??
        item.GroupName ??
        item.brand ??
        item.Brand ??
        item.brandName ??
        item.BrandName ??
        item.styleName ??
        item.StyleName ??
        item.sizeName ??
        item.SizeName ??
        item.gradeName ??
        item.GradeName ??
        item.modelName ??
        item.ModelName ??
        item.originName ??
        item.OriginName ??
        item.shortName ??
        item.ShortName ??
        `${type} #${item.id ?? item.Id ?? ""}`,
});

const extractEntity = (response) => normalizeItem(response?.data?.data || response?.data?.Data || response?.data || response);

const extractErrors = (err) => (
    getApiValidationErrors(err) || {}
);

export const useItemStore = defineStore("item", {
    state: () => ({
        items: [],
        loading: false,
        submitting: false,
        error: null,
        errors: {},
        categories: [],
        groups: [],
        units: [],
        brands: [],
        typeStyles: [],
        sizes: [],
        grades: [],
        origins: [],
        models: [],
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
                this.error = getApiErrorMessage(err, "Failed to load Items");
                toastr.error(this.error);
                throw err;
            } finally {
                this.loading = false;
            }
        },

        async fetchNextCode(categoryId) {
            try {
                if (!categoryId) return "";
                const res = await api.get(`${ENDPOINT}/next-code/${categoryId}`);
                return res?.data?.data || res?.data?.Data || res?.data || "";
            } catch (err) {
                console.error("Failed to fetch next code:", err);
                return "";
            }
        },

        async fetchItem(id) {
            this.loading = true;
            this.clearErrors();

            try {
                const res = await api.get(`${ENDPOINT}/${id}`);
                return extractEntity(res);
            } catch (err) {
                this.error = getApiErrorMessage(err, "Failed to load Item");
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
                this.errors = extractErrors(err);
                this.error = getApiErrorMessage(err, "Failed to create Item");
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
                this.errors = extractErrors(err);
                this.error = getApiErrorMessage(err, "Update failed");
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
                this.error = getApiErrorMessage(err, "Delete failed");
                toastr.error(this.error);
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        resetFilters() {
            this.filters = getDefaultFilters();
        },

        async fetchLookup(key, endpoint) {
            const res = await api.get(endpoint, {
                params: {
                    PageNumber: 1,
                    PageSize: 1000,
                },
            });
            this[key] = extractItems(res).map((item) => normalizeLookup(item, key));
            return this[key];
        },

        fetchCategories() {
            return this.fetchLookup("categories", LOOKUP_ENDPOINTS.categories);
        },

        fetchGroups() {
            return this.fetchLookup("groups", LOOKUP_ENDPOINTS.groups);
        },

        fetchUnits() {
            return this.fetchLookup("units", LOOKUP_ENDPOINTS.units);
        },

        fetchBrands() {
            return this.fetchLookup("brands", LOOKUP_ENDPOINTS.brands);
        },

        fetchTypeStyles() {
            return this.fetchLookup("typeStyles", LOOKUP_ENDPOINTS.typeStyles);
        },

        fetchSizes() {
            return this.fetchLookup("sizes", LOOKUP_ENDPOINTS.sizes);
        },

        fetchGrades() {
            return this.fetchLookup("grades", LOOKUP_ENDPOINTS.grades);
        },

        fetchOrigins() {
            return this.fetchLookup("origins", LOOKUP_ENDPOINTS.origins);
        },

        fetchModels() {
            return this.fetchLookup("models", LOOKUP_ENDPOINTS.models);
        },
    },
});
