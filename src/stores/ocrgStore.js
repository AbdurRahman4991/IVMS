import { defineStore } from "pinia";
import api from "@/plugins/axios";
import toastr from "toastr";

export const useOcrgStore = defineStore("ocrg", {
    state: () => ({
        ocrgs: [],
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
        async fetchOcrgs(page = 1) {
            this.loading = true;
            this.error = null;
            const params = {
                current_page: page,
                per_page: this.pagination.per_page,
            };
            try {
                const res = await api.get("/market/ocrgs", { params });
                this.ocrgs = res.data.ocrgs?.data || [];
                this.pagination = {
                    current_page: res.data.ocrgs?.current_page || 1,
                    last_page: res.data.ocrgs?.last_page || 1,
                    per_page: res.data.ocrgs?.per_page || 10,
                    total: res.data.ocrgs?.total || 0,
                };
            } catch (err) {
                this.error = err.response?.data?.message || "Failed to load data";
            } finally {
                this.loading = false;
            }
        },

        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                this.fetchOcrgs(page);
            }
        },

        async pullFromSap() {

            this.loading = true;
            this.error = null;
            try {
                const res = await api.get("/market/ocrgs/transfer");
                // console.log("SAP Pull Response:", res.data);
                await this.fetchOcrgs(1)
            } catch (err) {
                this.error = err.response?.data?.message || "Failed to pull data from SAP";
            } finally {
                this.loading = false;
            }
        },
        async addOcrg(payload) {
            try {
                const res = await api.post("/market/ocrgs", payload);
                this.ocrgs.unshift(res.data.data);
                toastr.success(res.data.message)
            } catch (err) {
                console.error("Add failed:", err);
            }
        },

        async updateOcrg(id, payload) {
            try {
                const res = await api.patch(`/market/ocrgs/${id}`, payload);
                const index = this.ocrgs.findIndex(t => t.id === id);
                if (index !== -1) this.ocrgs[index] = res.data.data;
                toastr.success(res.data.message)
            } catch (err) {
                console.error("Update failed:", err);
            }
        },

        async deleteOcrg(id) {
            try {
                await api.delete(`/market/ocrgs/${id}`);
                this.ocrgs = this.ocrgs.filter(t => t.id !== id);
            } catch (err) {
                console.error("Delete failed:", err);
            }
        },
    },
});
