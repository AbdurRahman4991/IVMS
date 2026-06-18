import { defineStore } from "pinia";
import api from "../../../plugins/axios";
import toastr from "toastr";
import { getApiErrorMessage, getApiValidationErrors } from '../../../utils/errorHandler';

const getDefaultFilters = () => ({
    SearchTerm: "",
    SortColumn: "locationName",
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

const normalizeCountry = (country = {}) => {
    const name = country.name
        ?? country.Name
        ?? country.countryName
        ?? country.CountryName
        ?? country.country
        ?? country.Country
        ?? "";

    return {
        ...country,
        id: country.id ?? country.Id ?? country.countryId ?? country.CountryId ?? null,
        name,
        code: country.code ?? country.Code ?? country.countryCode ?? country.CountryCode ?? "",
        value: name,
        label: name,
    };
};

const normalizeLocation = (location = {}) => ({
    ...location,
    id: location.id ?? location.Id ?? null,
    locationName: location.locationName ?? location.LocationName ?? location.location ?? location.name ?? "",
    locationAddress: location.locationAddress ?? location.LocationAddress ?? location.address ?? "",
    vatnumber: location.vatnumber ?? location.Vatnumber ?? location.vat_number ?? "",
    tinnumber: location.tinnumber ?? location.Tinnumber ?? location.tin_number ?? "",
    street: location.street ?? location.Street ?? "",
    block: location.block ?? location.Block ?? "",
    zipCode: location.zipCode ?? location.ZipCode ?? location.Zipcode ?? location.ZIPCode ?? location.zipcode ?? location.zip_code ?? location.zip ?? location.Zip ?? null,
    thana: location.thana ?? location.Thana ?? "",
    city: location.city ?? location.City ?? "",
    district: location.district ?? location.District ?? "",
    division: location.division ?? location.Division ?? "",
    countryId: location.countryId ?? location.CountryId ?? location.country ?? null,
    isActive: location.isActive ?? location.IsActive ?? location.status ?? location.Status ?? true,
});

export const useLocationStore = defineStore("location", {
    state: () => ({
        locations: [],
        countries: [],
        loading: false,
        countriesLoading: false,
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
        async fetchLocations(page = 1) {
            this.loading = true;
            this.error = null;

            const params = {
                PageNumber: page,
                PageSize: this.pagination.per_page,
                ...buildFilterParams(this.filters),
            };

            try {
                const res = await api.get("cmn-locations", { params });
                this.locations = extractItems(res).map(normalizeLocation);
                this.pagination = extractPagination(res, this.pagination.per_page);
            } catch (err) {
                this.error = "Failed to load locations";
                toastr.error(getApiErrorMessage(err, "Failed to load Locations"));
                throw err;
            } finally {
                this.loading = false;
            }
        },

        async fetchLocation(id) {
            this.loading = true;
            this.error = null;

            try {
                const res = await api.get(`cmn-locations/${id}`);
                return normalizeLocation(res.data?.data || res.data?.Data || res.data);
            } catch (err) {
                this.error = "Failed to load location";
                toastr.error(getApiErrorMessage(err, "Failed to load Location"));
                throw err;
            } finally {
                this.loading = false;
            }
        },

        async fetchCountries() {
            this.countriesLoading = true;

            try {
                const res = await api.get("cmn-countries", {
                    params: { PageNumber: 1, PageSize: 1000 },
                });
                this.countries = extractItems(res)
                    .map(normalizeCountry)
                    .filter((country) => country.name);
                return this.countries;
            } catch (err) {
                console.error("Fetch countries failed:", err);
                toastr.error(getApiErrorMessage(err, "Failed to load Countries"));
                return [];
            } finally {
                this.countriesLoading = false;
            }
        },

        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                this.fetchLocations(page);
            }
        },

        async addLocation(payload) {
            this.errors = {};
            try {
                const res = await api.post("cmn-locations", payload);
                const newLocation = normalizeLocation(res.data?.data || res.data?.Data || res.data);

                this.locations.unshift(newLocation);
                toastr.success("Location created successfully");

                return newLocation;
            } catch (err) {
                console.error("Add failed:", err);
                this.errors = getApiValidationErrors(err) || {};
                toastr.error(getApiErrorMessage(err, "Failed to create Location"));
                throw err;
            }
        },

        async updateLocation(payload) {
            this.errors = {};
            try {
                const res = await api.patch(`cmn-locations/${payload.id}`, payload);
                const updatedLocation = normalizeLocation(res.data?.data || res.data?.Data || res.data);

                const index = this.locations.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.locations.splice(index, 1, updatedLocation);
                }

                toastr.success("Location updated successfully");
            } catch (err) {
                console.error("Update failed:", err);
                this.errors = getApiValidationErrors(err) || {};
                toastr.error(getApiErrorMessage(err, "Update failed"));
                throw err;
            }
        },

        async deleteLocation(id) {
            try {
                await api.delete(`cmn-locations/${id}`);
                this.locations = this.locations.filter(t => t.id !== id);
                toastr.success("Location deleted successfully");
            } catch (err) {
                console.error("Delete failed:", err);
                toastr.error(getApiErrorMessage(err, "Delete failed"));
                throw err;
            }
        },

        resetFilters() {
            this.filters = getDefaultFilters();
        },
    },
});
