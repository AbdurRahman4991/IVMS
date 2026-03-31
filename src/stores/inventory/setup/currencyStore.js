import { defineStore } from "pinia";
import api from "../../../plugins/axios"; // তোমার axios instance (baseURL, headers সহ)
import toastr from "toastr";

export const useCurrencyStore = defineStore("currency", {
    state: () => ({
        currencies: [],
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
        async fetchCurrencies(page = 1) {

            this.loading = true
            const params = {
                PageNumber: page,
                PageSize: this.pagination.per_page,
            };
            try {
                const res = await api.get('cmncurrencies', { params })

                this.currencies = res.data.data
                this.pagination = {
                    current_page: res.data.pageNumber || 1,
                    last_page: res.data.totalPages || 1,
                    per_page: res.data.pageSize || 10,
                    total: res.data.totalCount || 0,
                };
            } finally {
                this.loading = false
            }
        },
        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                this.fetchCurrencies(page);
            }
        },
       

        async addCurrency(payload) {
            try {
                const res = await api.post("cmncurrencies", payload);

                const newCurrency = res.data.data;

                this.currencies.unshift(newCurrency);

                toastr.success('Currency created successfully');

                return newCurrency;
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create Currency");
                throw err;
            }
        },


        async updateCurrency(payload) {
            try {
                const res = await api.patch(`cmncurrencies/${payload.id}`, payload);

                const updatedCurrency = res.data.data;

                const index = this.currencies.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.currencies.splice(index, 1, updatedCurrency);
                }

                toastr.success('Currency updated successfully');
            } catch (err) {
                console.error('Update failed:', err);
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deleteCurrency(id) {
            try {
                await api.delete(`cmncurrencies/${id}`);
                this.currencies = this.currencies.filter(t => t.id !== id);
                toastr.success('Currency deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
                toastr.error(err.response?.data?.message || 'Delete failed');
            }
        },
    },
});
