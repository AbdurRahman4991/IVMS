import { defineStore } from "pinia";
import api from "../plugins/axios";

export const useTerritoryGetStore = defineStore("TerritoryGetStore", {
    state: () => ({
        territory_map: [],
        dealer_counts: null,
        retailer_counts: null,
        loading: false,
        error: null,
    }),

    actions: {
        async fetchGetUserTerritories(user_id = null) {
            this.loading = true;
            this.error = null;

            try {
                // 1️⃣ Get user from localStorage
                if (user_id == null) {

                    const user = JSON.parse(localStorage.getItem("user") || "{}");
                     user_id = user?.id;
                }

                if (!user_id) {
                    this.error = "User not found in localStorage";
                    return;
                }

                // 2️⃣ API call with user_id as param or query
                const res = await api.get('/market/territory-user-mappings/user-wise');

                if (res.data?.status) {
                    this.territory_map = res.data.data.territory_map || [];
                    this.dealer_counts = res.data.data.dealer_counts || null;
                    this.retailer_counts = res.data.data.retailer_counts || null;
                } else {
                    this.error = "Invalid response format from server.";
                }
            } catch (err) {
                if (err.response) {
                    this.error = err.response.data.message || "API responded with an error.";
                } else if (err.request) {
                    this.error = "No response from server.";
                } else {
                    this.error = err.message;
                }
            } finally {
                this.loading = false;
            }
        },
    },
});
