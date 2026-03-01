import { defineStore } from "pinia";
import api from "@/plugins/axios";
import toastr from "toastr";

export const useOcrdStore = defineStore("ocrd", {
    state: () => ({
        ocrds: [],
        loading: false,
        error: null,
        card_code: null,
        dealers: [],
        dealerTerritories: [],
        pagination: {
            current_page: 1,
            last_page: 1,
            per_page: 100,
            total: 0,
        },
    }),

    actions: {
        async fetchOcrds(page = 1) {

            this.loading = true;
            this.error = null;
            const params = {
                current_page: page,
                per_page: this.pagination.per_page,
            };
            try {
                const res = await api.get("/market/ocrds", { params });
                // console.log('pluull dsd:', res)
                this.ocrds = res.data.ocrds?.data || [];
                this.pagination = {
                    current_page: res.data.ocrds?.current_page || 1,
                    last_page: res.data.ocrds?.last_page || 1,
                    per_page: res.data.ocrds?.per_page || 10,
                    total: res.data.ocrds?.total || 0,
                };

            } catch (err) {
                this.error = err.response?.data?.message || "Failed to load data";
            } finally {
                this.loading = false;
            }
        },
        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                this.fetchOcrds(page);
            }
        },

        async fetchCodeGenerate(existingCode = null) {
            this.loading = true;
            this.error = null;

            try {
                if (existingCode) {
                    // Edit scenario: keep existing code
                    this.card_code = existingCode;
                } else {
                    // Create scenario: fetch new code from backend
                    const response = await api.get('market/ocrds/code-generate');
                    this.card_code = response.data; // backend returns new code
                    // console.log('Generated CardCode:', this.card_code);
                }
                return this.card_code; // return code for .then() in component
            } catch (error) {
                this.error = error.response?.data?.message || 'Failed to fetch code.';
                console.error(this.error);
                return null;
            } finally {
                this.loading = false;
            }
        },
        async pullFromSap() {

            this.loading = true;
            this.error = null;
            try {
                const res = await api.get("/market/ocrds/transfer");
                // console.log("SAP Pull Response:", res.data);
                // ✅ Refresh list after update
                await this.fetchOcrds(1);
            } catch (err) {
                this.error = err.response?.data?.message || "Failed to pull data from SAP";
            } finally {
                this.loading = false;
            }
        },

        async addOcrd(payload) {
            try {
                const res = await api.post("/market/ocrds", payload);
                this.ocrds.unshift(res.data.data);
                await this.fetchOcrds(1);
                toastr.success(res.data.message)
            } catch (err) {
                if (err.response && err.response.status === 422) {
                    // Laravel validation errors
                    const errors = err.response.data.errors;
                    // Optional: show all errors in toast or save to reactive variable
                    for (const key in errors) {
                        toastr.error(errors[key][0]); // show first error for each field
                    }
                } else {
                    toastr.error("Something went wrong");
                    console.error("Add failed:", err);
                }
            }
        },

        async updateOcrd(id, payload) {
            try {
                const res = await api.patch(`/market/ocrds/${id}`, payload);
                // ✅ Refresh list after update
                await this.fetchOcrds(1);
                toastr.success(res.data.message)
            } catch (err) {
                console.error("Update failed:", err);
            }
        },

        async deleteOcrd(id) {
            try {
                await api.delete(`/market/ocrds/${id}`);
                this.ocrds = this.ocrds.filter(t => t.id !== id);
            } catch (err) {
                console.error("Delete failed:", err);
            }
        },

        async fetchDealersByTerritory(territory_id = null, page = 1, per_page = 500) {
            try {
                this.loading = true;
                const params = {
                    territory_id,
                    page,
                    per_page
                };
                const res = await api.get("/market/ocrds/dealer-maps", { params });

                // Handle paginated response
                if (res.data && res.data.data) {
                    this.dealers = res.data.data; // The actual array of dealers
                    this.pagination = {
                        current_page: res.data.current_page || 1,
                        last_page: res.data.last_page || 1,
                        per_page: res.data.per_page || 500,
                        total: res.data.total || 0,
                    };
                } else if (Array.isArray(res.data)) {
                    // Fallback for non-paginated response (if any)
                    this.dealers = res.data;
                    this.pagination.total = res.data.length;
                } else {
                    this.dealers = [];
                }

            } catch (err) {
                if (err.response && err.response.status === 422) {
                    // Laravel validation errors
                    const errors = err.response.data.errors;
                    // Optional: show all errors in toast or save to reactive variable
                    for (const key in errors) {
                        toastr.error(errors[key][0]); // show first error for each field
                    }
                } else {
                    toastr.error("Something went wrong");
                    console.error("Failed to fetch dealer maps:", err);
                }
            } finally {
                this.loading = false;
            }
        },
        async fetchDealerTerritory() {
            try {
                const res = await api.get("/market/ocrds/dealer-territorys");
                // alert('Dealer Maps fetched successfully!');
                this.dealerTerritories = res.data.territories || [];
            } catch (err) {
                if (err.response && err.response.status === 422) {
                    // Laravel validation errors
                    const errors = err.response.data.errors;
                    // Optional: show all errors in toast or save to reactive variable
                    for (const key in errors) {
                        toastr.error(errors[key][0]); // show first error for each field
                    }
                } else {
                    toastr.error("Something went wrong");
                    console.error("Failed to fetch dealer maps:", err);
                }
            }
        },
    },
});
