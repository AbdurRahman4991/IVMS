import { defineStore } from "pinia";
import api from "@/plugins/axios";

export const useOterStore = defineStore("oterStore", {
    state: () => ({
        oters: [],
        loading: false,
        error: null,
        meta: {
            current_page: 1,
            last_page: 1,
            per_page: 10,
            total: 0,
        },
    }),

    actions: {
        async fetchOters() {
            this.loading = true;
            this.error = null;
            try {
                const res = await api.get("/market/oters");
                this.oters = res.data.oters?.data || [];
                this.meta = {
                    current_page: res.data.oters?.current_page || 1,
                    last_page: res.data.oters?.last_page || 1,
                    per_page: res.data.oters?.per_page || 10,
                    total: res.data.oters?.total || 0,
                };
                // console.log('Oterssc ', this.meta)

            } catch (err) {
                this.error = err.response?.data?.message || "Failed to load data";
            } finally {
                this.loading = false;
            }
        },

        async pullFromSap() {

            this.loading = true;
            this.error = null;
            try {
                const res = await api.get("/market/oters/transfer");
                // console.log("SAP Pull Response:", res.data);
                await this.fetchOters()
            } catch (err) {
                this.error = err.response?.data?.message || "Failed to pull data from SAP";
            } finally {
                this.loading = false;
            }
        },

        async addOter(payload) {
            try {
                const res = await api.post("/market/oters", payload);
                this.oters.unshift(res.data.data);
            } catch (err) {
                console.error("Add failed:", err);
            }
        },

        async updateOter(id, payload) {
            try {
                const res = await api.patch(`/market/oters/${id}`, payload);

                this.oters = res.data.oters;
                return this.oters;
            } catch (err) {
                console.error("Update failed:", err);
            }
        },

        async deleteOter(id) {
            try {
                await api.delete(`/market/oters/${id}`);
                this.oters = this.oters.filter(t => t.id !== id);
            } catch (err) {
                console.error("Delete failed:", err);
            }
        },

        /**
     * 📄 Change page
     */
        async changePage(page) {
            this.filters.page = page;
            await this.fetchOters();
        },
    },
});
