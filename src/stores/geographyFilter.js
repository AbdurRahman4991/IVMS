import { defineStore } from "pinia";
import api from "../plugins/axios";
import toastr from "toastr";

export const useGeograpyFilter = defineStore("geographyFilter", {
    state: () => ({
        zones: [],
        wings: [],
        divisions: [],
        regions: [],
        areas: [],
        territories: [],

        thanas: [],
        user_thanas: [],
        retailers: [],
        retailerFilters: [],
        dealers: [],
        loading: false,
        error: null,
    }),

    actions: {
        async fetchZoneFilter(query = "") {
            this.loading = true;
            this.error = null;

            try {
                const response = await api.get("market/geography-filter/zoneFilter", {
                    params: { search: query },
                });
                this.zones = response.data;

                // reset children
                this.wings = [];
                this.divisions = [];
                this.regions = [];
                this.areas = [];
                this.territories = [];
                this.thanas = [];
                this.retailers = [];
            } catch (error) {
                this.error =
                    error.response?.data?.message || "Failed to fetch zone data.";
            } finally {
                this.loading = false;
            }
        },

        async fetchWingFilter(query = "", zone = "") {
            this.loading = true;
            this.error = null;

            try {
                const response = await api.get("market/geography-filter/wingByZoneFilter", {
                    params: { search: query, zone },
                });
                this.wings = response.data;

                // reset children
                this.divisions = [];
                this.regions = [];
                this.areas = [];
                this.territories = [];
                this.thanas = [];
                this.retailers = [];
            } catch (error) {
                this.error =
                    error.response?.data?.message || "Failed to fetch wing data.";
            } finally {
                this.loading = false;
            }
        },

        async fetchDivisionFilter(query = "", wing = "") {
            this.loading = true;
            this.error = null;

            try {

                const response = await api.get("market/geography-filter/divisionByWingFilter", {
                    params: { search: query, wing },
                });
                this.divisions = response.data;

                // reset children
                this.regions = [];
                this.areas = [];
                this.territories = [];
                this.thanas = [];

            } catch (error) {
                this.error =
                    error.response?.data?.message || "Failed to fetch division data.";
            } finally {
                this.loading = false;
            }
        },

        async fetchRegionFilter(query = "", division = "") {
            this.loading = true;
            this.error = null;

            try {
                const response = await api.get("market/geography-filter/regionByDivisionFilter", {
                    params: { search: query, division },
                });
                this.regions = response.data;

                // reset children
                this.areas = [];
                this.territories = [];
                this.thanas = [];

            } catch (error) {
                this.error =
                    error.response?.data?.message || "Failed to fetch region data.";
            } finally {
                this.loading = false;
            }
        },

        async fetchAreaFilter(query = "", region = "") {
            this.loading = true;
            this.error = null;

            try {
                const response = await api.get("market/geography-filter/areaByRegionFilter", {
                    params: { search: query, region },
                });
                // console.log('area list :', response.data)
                this.areas = response.data;

                // reset children
                this.territories = [];
                this.thanas = [];

            } catch (error) {
                this.error =
                    error.response?.data?.message || "Failed to fetch area data.";
            } finally {
                this.loading = false;
            }
        },

        async fetchTerritoryFilter(query = "", area = "") {
            this.loading = true;
            this.error = null;

            try {
                const response = await api.get("market/geography-filter/territoryByAreaFilter", {
                    params: { search: query, area },
                });
                this.territories = response.data;

                // reset children
                this.thanas = [];

            } catch (error) {
                this.error =
                    error.response?.data?.message || "Failed to fetch territory data.";
            } finally {
                this.loading = false;
            }
        },


        async fetchThanaFilter(query = "", territory = "", region = "") {
            this.loading = true;
            this.error = null;

            try {
                const response = await api.get("market/geography-filter/thanaByTerritoryFilter", {
                    params: { search: query, territory, region },
                });
                this.thanas = response.data;

                // reset children

            } catch (error) {
                this.error =
                    error.response?.data?.message || "Failed to fetch thana data.";
            } finally {
                this.loading = false;
            }
        },
        async fetchUserThanaFilter(query = "", territory = "", region = "") {

            this.loading = true;
            this.error = null;

            try {
                const response = await api.get("market/geography-filter/UserThana", {
                    params: { search: query, territory, region },
                });
                this.user_thanas = response.data.territory_map;

                // reset children

            } catch (error) {
                this.error =
                    error.response?.data?.message || "Failed to fetch thana data.";
            } finally {
                this.loading = false;
            }
        },

        async fetchRetailerFilter(query = "", thana = "", month = "") {
            // console.log('retailer search', query)
            this.loading = true;
            this.error = null;
            try {
                const response = await api.get("market/geography-filter/retailByThanaFilter", {
                    params: { search: query, thana, month },
                });
                // console.log('retailer data lissts', response.data)
                this.retailers = Array.isArray(response.data) ? response.data : [];
                if (this.retailers.length === 0 && thana) {
                    toastr.error('এই থানায় কোনো রিটেইলার পাওয়া যায়নি');
                } else if (this.retailers.length > 0 && thana) {
                    toastr.success('রিটেইলার সফলভাবে পাওয়া গেছে – তালিকা চেক করুন');
                }



            } catch (error) {
                this.error =
                    error.response?.data?.message || "Failed to fetch retailer data.";
            } finally {
                this.loading = false;
            }
        },

        async fetchRetailerWise(query = "", thana = "", territory = "", area = "", region = "", division = "", month = "") {
            // console.log('retailer search', query)
            this.loading = true;
            this.error = null;
            try {
                const response = await api.get("market/geography-filter/retailByThanaWise", {
                    params: { search: query, thana, territory, area, region, division, month },
                });
                // console.log('retailer data lissts', response.data)
                this.retailerFilters = response.data;
            } catch (error) {
                this.error =
                    error.response?.data?.message || "Failed to fetch retailer data.";
            } finally {
                this.loading = false;
            }
        },
        async fetchDealerFilter(query = "", thana = "", region = "", division = "") {
            this.loading = true;
            this.error = null;

            try {
                const response = await api.get("market/geography-filter/dealerByThanaFilter", {
                    params: { search: query, thana, region, division },
                });
                this.dealers = response.data;
            } catch (error) {
                this.error =
                    error.response?.data?.message || "Failed to fetch retailer data.";
            } finally {
                this.loading = false;
            }
        },
    },
});
