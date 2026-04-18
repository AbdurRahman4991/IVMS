import { defineStore } from "pinia";
import costCenterService from "@/services/costCenterService";
import toastr from "toastr";

export const useCostCenterStore = defineStore("costCenter", {
    state: () => ({
        costCenters: [],
        selectedCostCenter: null,
        loading: false,
        submitting: false,
        error: null,
        pagination: {
            current_page: 1,
            last_page: 1,
            per_page: 10,
            total: 0,
        },
    }),

    getters: {
        costCenterList: (state) => state.costCenters,
        isLoading: (state) => state.loading,
        isSubmitting: (state) => state.submitting,
    },

    actions: {
        /**
         * Fetch all cost centers with pagination.
         */
        async fetchCostCenters(page = 1) {
            this.loading = true;
            this.error = null;
            try {
                const params = {
                    PageNumber: page,
                    PageSize: this.pagination.per_page,
                };
                const res = await costCenterService.getCostCenters(params);
                
                // standardizing response mapping
                this.costCenters = res.data.data?.items || res.data.data.items || [];
                this.pagination = {
                    current_page: res.data.data?.pageNumber || res.data.pageNumber || 1,
                    last_page: res.data.data?.totalPages || res.data.totalPages || 1,
                    per_page: res.data.data?.pageSize || res.data.pageSize || 10,
                    total: res.data.data?.totalCount || res.data.totalCount || 0,
                };
            } catch (err) {
                this.error = "Failed to load cost centers";
                console.error(err);
                toastr.error("Failed to load cost centers");
            } finally {
                this.loading = false;
            }
        },

        /**
         * Get single cost center detail.
         */
        async fetchCostCenterById(id) {
            this.loading = true;
            try {
                const res = await costCenterService.getCostCenterById(id);
                this.selectedCostCenter = res.data.data;
                return res.data.data;
            } finally {
                this.loading = false;
            }
        },

        /**
         * Create a new cost center.
         */
        async addCostCenter(payload) {
            this.submitting = true;
            try {
                const res = await costCenterService.createCostCenter(payload);
                toastr.success("Cost Center created successfully");
                await this.fetchCostCenters(this.pagination.current_page);
                return res.data.data;
            } catch (err) {
                const msg = err.response?.data?.message || "Failed to create cost center";
                toastr.error(msg);
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        /**
         * Update an existing cost center.
         */
        async updateCostCenter(id, payload) {
            this.submitting = true;
            try {
                const res = await costCenterService.updateCostCenter(id, payload);
                toastr.success("Cost Center updated successfully");
                await this.fetchCostCenters(this.pagination.current_page);
                return res.data.data;
            } catch (err) {
                const msg = err.response?.data?.message || "Update failed";
                toastr.error(msg);
                throw err;
            } finally {
                this.submitting = false;
            }
        },

        /**
         * Delete a cost center.
         */
        async deleteCostCenter(id) {
            this.loading = true;
            try {
                await costCenterService.deleteCostCenter(id);
                toastr.success("Cost Center deleted successfully");
                await this.fetchCostCenters(this.pagination.current_page);
            } catch (err) {
                const msg = err.response?.data?.message || "Delete failed";
                toastr.error(msg);
            } finally {
                this.loading = false;
            }
        },

        resetSelectedCostCenter() {
            this.selectedCostCenter = null;
        }
    },
});
