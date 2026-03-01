import { defineStore } from "pinia";
import api from "@/plugins/axios";
import toastr from "toastr";
import { useLoader } from '@/composables/useLoader'

export const useTerritoryMappingStore = defineStore("territoryMapping", {
    state: () => ({
        territories: [], // all levels data with pagination
        treeTerritories: [], // all levels data with pagination
        loading: false,
        error: null,

    }),

    actions: {
        /**
         * Fetch territories (optionally by level, search, and pagination)
         */
        async fetchTerritories(level = null, page = 1, perPage = 10, search_id = "", parent_id = null) {
            this.loading = true;
            this.error = null;
            const { show, hide } = useLoader()
            try {
                const params = { page, per_page: perPage };
                if (level) params.level = level;
                if (search_id) params.search_id = search_id;
                if (parent_id) params.parent_id = parent_id;
                show('Loading territories...')
                const res = await api.get("/market/territory-mapping", { params });

                // Expecting response like:
                // { message: "✅ Territories fetched successfully", grouped: [...] }
                this.territories = res.data?.grouped || [];
            } catch (err) {
                this.error = err.response?.data?.message || "❌ Failed to load territories.";
            } finally {
                this.loading = false;
                hide()
            }
        },

        async fetchTreeTerritories() {
            this.loading = true;
            this.error = null;

            try {
                const res = await api.get("/market/territory-mapping/tree");
                // Expecting response like:
                // { message: "✅ Territories fetched successfully", grouped: [...] }

                // 1. Get the data from the response
                const territoriesData = res.data?.data || [];

                // 2. Assign the data to your component's property
                this.treeTerritories = territoriesData;

                // 3. Save the data to localStorage
                // You must use JSON.stringify() because localStorage can only store strings.
                localStorage.setItem('trees', JSON.stringify(territoriesData));

            } catch (err) {
                this.error = err.response?.data?.message || "❌ Failed to load territories.";
            } finally {
                this.loading = false;
            }
        },

        async pullFromSap() {

            this.loading = true;
            this.error = null;
            try {
                const res = await api.get("/market/territory-mapping/transfer");
                // console.log("SAP Pull Response:", res.data);
                // ✅ Refresh list after update
                // await this.fetchTerritories();
            } catch (err) {
                this.error = err.response?.data?.message || "Failed to pull data from SAP";
            } finally {
                this.loading = false;
            }
        },

        /**
         * Save (create or update) a territory
         */
        async saveTerritory(level, payload) {
            try {
                // console.log('Saving payload:', payload);


                // Keep track of current page for pagination
                const currentPage = payload.page || 1;

                // Save data: update if editing, otherwise create
                if (payload.isEdit && payload.id) {
                    await api.patch(`/market/territory-mapping/${payload.id}`, payload);
                    toastr.success("updated Successfully")

                } else {
                    await api.post(`/market/territory-mapping`, payload);
                    toastr.success("Saved Successfully")
                }


                // Refresh table/UI for the current level & page
                await this.fetchTerritories(level, currentPage);

                console.log('Territory saved successfully');
            } catch (error) {
                if (error.response && error.response.status === 422) {
                    // Laravel validation errors
                    const errors = error.response.data.errors;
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

        /**
         * Delete a territory by ID
         */
        async deleteTerritory(level, id) {
            try {
                await api.delete(`/market/territory-mapping/${id}`);

                // Reload the same level after deletion
                const levelData = this.territories.find((l) => l.level === level);
                const currentPage = levelData?.pagination?.current_page || 1;
                await this.fetchTerritories(level, currentPage);
            } catch (err) {
                this.error = err.response?.data?.message || "❌ Failed to delete territory.";
            }
        },
    },
});
