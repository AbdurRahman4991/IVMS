import { defineStore } from "pinia";
import api from "@/plugins/axios";

export const useTerritoryLevelStore = defineStore("territoryLevel", {
    state: () => ({
        territoryLevels: [],
        loading: false,
        error: null,
    }),

    actions: {
        async fetchTerritoryLevels() {
            this.loading = true;
            this.error = null;
            try {
                const res = await api.get("/market/territory-levels");
                this.territoryLevels = res.data.data || [];
            } catch (err) {
                this.error = err.response?.data?.message || "Failed to load data";
            } finally {
                this.loading = false;
            }
        },

        async addTerritoryLevel(payload) {
            try {
                const res = await api.post("/market/territory-levels", payload);
                this.territoryLevels.unshift(res.data.data);
            } catch (err) {
                console.error("Add failed:", err);
            }
        },

        async updateTerritoryLevel(id, payload) {
            try {
                const res = await api.patch(`/market/territory-levels/${id}`, payload);
                const index = this.territoryLevels.findIndex(t => t.id === id);
                if (index !== -1) this.territoryLevels[index] = res.data.data;
            } catch (err) {
                console.error("Update failed:", err);
            }
        },

        async deleteTerritoryLevel(id) {
            try {
                await api.delete(`/market/territory-levels/${id}`);
                this.territoryLevels = this.territoryLevels.filter(t => t.id !== id);
            } catch (err) {
                console.error("Delete failed:", err);
            }
        },
    },
});
