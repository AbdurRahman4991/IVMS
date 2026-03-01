import { defineStore } from "pinia";
import api from "../plugins/axios"; // axios instance
import toastr from "toastr";

export const useReportsStore = defineStore("reportsStore", {
    state: () => ({
        retailers: [],          // API data
        geoReports: [],          // API data
        thanaReports: [],          // API data
        territories: [],          // API data
        areas: [],          // API data
        regions: [],          // API data
        divisions: [],          // API data
        wings: [],          // API data
        // API data
        filters: {},            // filters object
        geoFilters: {},            // filters object
        pagination: {
            current_page: 1,
            last_page: 1,
            per_page: 100,
            total: 0,
        },
        loading: false,
        error: null,
    }),

    actions: {
        /**
         * Fetch retailers with current filters & pagination
         */
        async fetchRetailerReports(params = {}) {
            // Merge filters & params
            const queryParams = {
                ...this.filters,
                ...params,
            };
            this.loading = true;
            this.error = null;

            try {
                const res = await api.get("/market/reports/retailer-reports", {
                    params: queryParams,
                });


                if (res.data.status) {
                    this.retailers = res.data.data || [];

                    this.pagination = {
                        current_page: res.data?.page || 1,
                        last_page: res.data.last_page || 1,
                        per_page: res.data?.per_page || 100,
                        total: res.data?.total || 0,
                    };
                    return res.data;
                } else {
                    this.error = "Invalid API response format";
                    return { data: [], total: 0 };
                }
            } catch (err) {
                console.error("API fetchRetailerReports error:", err);
                if (err.response) {
                    this.error = err.response.data.message || "API responded with an error";
                } else if (err.request) {
                    this.error = "No response from server";
                } else {
                    this.error = err.message;
                }
                throw err;
            } finally {
                this.loading = false;
            }
        },


        /**
         * Download Excel
         */
        async downloadRetailerExcel(params = {}) {
            this.loading = true;
            this.error = null;

            // Merge store filters with passed params
            const queryParams = { ...this.filters, ...params };

            try {
                const res = await api.get("/market/reports/retailer-reports-download", {
                    params: queryParams,
                    responseType: "blob",
                });
                console.log('excel download')

                const contentType = res.headers["content-type"];
                if (contentType?.includes("application/json")) {
                    const text = await res.data.text();
                    const json = JSON.parse(text);
                    throw new Error(json.message || "Export failed");
                }

                // Filename
                let filename = "retailer_market_share.xlsx";
                const disposition = res.headers["content-disposition"];
                if (disposition && disposition.includes("filename=")) {
                    filename = disposition.split("filename=")[1].replace(/"/g, "").trim();
                }

                // Trigger download
                const blob = new Blob([res.data], {
                    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                });

                const url = window.URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.href = url;
                link.download = filename;
                document.body.appendChild(link);
                link.click();
                link.remove();
                window.URL.revokeObjectURL(url);

            } catch (err) {
                console.error("Excel download failed:", err);
                toastr.error(err.message || "Download failed");
                throw err;
            } finally {
                this.loading = false;
            }
        },
        async fetchGeoGraphyReports(params = {}) {
            // Merge filters & params
            const queryParams = {
                ...this.geoFilters,
                ...params,
            };
            this.loading = true;
            this.error = null;

            try {
                const res = await api.get("/market/reports/geography-wise-reports", {
                    params: queryParams,
                });


                this.geoReports = res.data || [];
                // console.log('geo reports:', res.data)
                return res.data;

            } catch (err) {
                console.error("API fetchgeoReports error:", err);
                if (err.response) {
                    this.error = err.response.data.message || "API responded with an error";
                } else if (err.request) {
                    this.error = "No response from server";
                } else {
                    this.error = err.message;
                }
                throw err;
            } finally {
                this.loading = false;
            }
        },
        async fetchGeoGraphyExcelReports(params = {}) {

            // Merge filters & params
            const queryParams = {
                ...this.geoFilters,
                ...params,
            };
            this.loading = true;
            this.error = null;

            try {
                const res = await api.get("/market/reports/geography-thana-wise-reports", {
                    params: queryParams,
                });


                console.log('geo reports:', res.data.data)
                this.thanaReports = res.data.data || [];
                return res.data.data;

            } catch (err) {
                console.error("API fetchgeoReports error:", err);
                if (err.response) {
                    this.error = err.response.data.message || "API responded with an error";
                } else if (err.request) {
                    this.error = "No response from server";
                } else {
                    this.error = err.message;
                }
                throw err;
            } finally {
                this.loading = false;
            }
        },
        async fetchGeoGraphyTerritoryReports(params = {}) {
            // Merge filters & params
            const queryParams = {
                ...this.geoFilters,
                ...params,
            };
            this.loading = true;
            this.error = null;

            try {
                const res = await api.get("/market/reports/geography-territory-wise-reports", {
                    params: queryParams,
                });


                this.territories = res.data || [];
                // console.log('geo reports:', res.data)
                return res.data;

            } catch (err) {
                console.error("API fetchgeoReports error:", err);
                if (err.response) {
                    this.error = err.response.data.message || "API responded with an error";
                } else if (err.request) {
                    this.error = "No response from server";
                } else {
                    this.error = err.message;
                }
                throw err;
            } finally {
                this.loading = false;
            }
        },
        async fetchGeoGraphyAreaReports(params = {}) {
            // Merge filters & params
            const queryParams = {
                ...this.geoFilters,
                ...params,
            };
            this.loading = true;
            this.error = null;

            try {
                const res = await api.get("/market/reports/geography-area-wise-reports", {
                    params: queryParams,
                });


                this.areas = res.data || [];
                // console.log('geo reports:', res.data)
                return res.data;

            } catch (err) {
                console.error("API fetchgeoReports error:", err);
                if (err.response) {
                    this.error = err.response.data.message || "API responded with an error";
                } else if (err.request) {
                    this.error = "No response from server";
                } else {
                    this.error = err.message;
                }
                throw err;
            } finally {
                this.loading = false;
            }
        },
        async fetchGeoGraphyRegionReports(params = {}) {
            // Merge filters & params
            const queryParams = {
                ...this.geoFilters,
                ...params,
            };
            this.loading = true;
            this.error = null;

            try {
                const res = await api.get("/market/reports/geography-region-wise-reports", {
                    params: queryParams,
                });


                this.regions = res.data || [];
                // console.log('geo reports:', res.data)
                return res.data;

            } catch (err) {
                console.error("API fetchgeoReports error:", err);
                if (err.response) {
                    this.error = err.response.data.message || "API responded with an error";
                } else if (err.request) {
                    this.error = "No response from server";
                } else {
                    this.error = err.message;
                }
                throw err;
            } finally {
                this.loading = false;
            }
        },
        async fetchGeoGraphyDivisionReports(params = {}) {
            // Merge filters & params
            const queryParams = {
                ...this.geoFilters,
                ...params,
            };
            this.loading = true;
            this.error = null;

            try {
                const res = await api.get("/market/reports/geography-division-wise-reports", {
                    params: queryParams,
                });


                console.log('geo reports divisions:', res.data)
                this.divisions = res.data || [];
                return res.data;

            } catch (err) {
                console.error("API fetchgeoReports error:", err);
                if (err.response) {
                    this.error = err.response.data.message || "API responded with an error";
                } else if (err.request) {
                    this.error = "No response from server";
                } else {
                    this.error = err.message;
                }
                throw err;
            } finally {
                this.loading = false;
            }
        },
        async fetchGeoGraphyWingReports(params = {}) {
            // Merge filters & params
            const queryParams = {
                ...this.geoFilters,
                ...params,
            };
            this.loading = true;
            this.error = null;

            try {
                const res = await api.get("/market/reports/geography-wing-wise-reports", {
                    params: queryParams,
                });


                this.wings = res.data || [];
                // console.log('geo reports:', res.data)
                return res.data;

            } catch (err) {
                console.error("API fetchgeoReports error:", err);
                if (err.response) {
                    this.error = err.response.data.message || "API responded with an error";
                } else if (err.request) {
                    this.error = "No response from server";
                } else {
                    this.error = err.message;
                }
                throw err;
            } finally {
                this.loading = false;
            }
        },
        async fetchGeoGraphyAllReports(params = {}) {
            // Merge filters & params
            const queryParams = {
                ...this.geoFilters,
                ...params,
            };
            this.loading = true;
            this.error = null;

            try {
                const res = await api.get("/market/reports/geography-zone-to-thana-wise-reports", {
                    params: queryParams,
                });


                this.wings = res.data || [];
                // console.log('geo reports:', res.data)
                return res.data;

            } catch (err) {
                console.error("API fetchgeoReports error:", err);
                if (err.response) {
                    this.error = err.response.data.message || "API responded with an error";
                } else if (err.request) {
                    this.error = "No response from server";
                } else {
                    this.error = err.message;
                }
                throw err;
            } finally {
                this.loading = false;
            }
        },

        /**
         * Apply filters and reset to first page
         */
        async applyFilters(filters = {}) {
            this.filters = { ...filters, page: 1 }; // reset to first page
            await this.fetchRetailerReports();
        },

        /**
         * Change page
         */
        async changePage(page) {
            this.filters.page = page;
            await this.fetchRetailerReports();
        },

        /**
         * Change per-page limit
         */
        async changePerPage(perPage) {
            this.filters.per_page = perPage;
            this.filters.page = 1; // reset page
            await this.fetchRetailerReports();
        },
    },
});
