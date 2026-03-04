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
                current_page: page,
                per_page: this.pagination.per_page,
            };
            try {
                const res = await api.get('/market/currencies', { params })

                // console.log('fetch data companies', res)
                this.currencies = res.data.currencies?.data
                this.pagination = {
                    current_page: res.data.currencies?.current_page || 1,
                    last_page: res.data.currencies?.last_page || 1,
                    per_page: res.data.currencies?.per_page || 10,
                    total: res.data.currencies?.total || 0,
                };
                // console.log('fetch companyslist', res.data.companies?.data);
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
                const res = await api.post("/market/currency", payload);

                const newCurrency = res.data.currency || res.data.data; // depends on your API response

                // Add new currencies at the beginning of the array reactively
                this.currencies.unshift(newCurrency);

                toastr.success('currencies created successfully');

                // Optional: refetch first page only if needed for pagination consistency
                // await this.fetchCompanies(1);
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create currencies");
            }
        },


        async updateCurrency(payload) {
            // console.log('Payload data:', payload);

            try {
                const res = await api.patch(`/market/currency/${payload.id}`, payload);

                const updatedCurrency = res.data.currency || res.data.data; // depends on your API response

                // Update the company in the local array
                const index = this.currencies.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.currencies.splice(index, 1, updatedCurrency); // reactive replacement
                }

                // Optional: refetch first page if needed
                await this.fetchCurrencies(1);

                toastr.success('item groups updated successfully');
            } catch (err) {
                console.error('Update failed:', err);

                // Optional: show toast for error
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deleteCurrency(id) {
            try {
                await api.delete(`/market/currency/${id}`);
                this.currencies = this.currencies.filter(t => t.id !== id);
                toastr.success('Currency deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
            }
        },
    },
});
