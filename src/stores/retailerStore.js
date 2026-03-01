import { defineStore } from "pinia";
import api from "../plugins/axios"; // তোমার axios instance (baseURL, headers সহ)
import toastr from "toastr";

export const useRetailerStore = defineStore("retailerStore", {
  state: () => ({
    retailers: [],
    thanas: [],
    filters: {},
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
     * 📄 Fetch retailers (with filters & pagination)
     */
    async fetchRetailers(page = 1) {
      this.loading = true;
      this.error = null;

      try {
        // ফিল্টারগুলোর মধ্যে যেগুলো ফাঁকা থাকবে সেগুলো প্যারামিটার হিসেবে পাঠাবেন না
        const params = {
          current_page: page,
          per_page: this.pagination.per_page,
          filters: this.filters,
        };

        // console.log("Fetching retailers with params:", params);

        const res = await api.get("/market/retailers", { params });

        // console.log("API response:", res.data);

        if (res.data.status) {
          this.retailers = res.data.retailers?.data || [];
          // console.log('retailerdde', res.data.retailers)
          this.pagination = {
            current_page: res.data.retailers?.current_page || 1,
            last_page: res.data.retailers?.last_page || 1,
            per_page: res.data.retailers?.per_page || 10,
            total: res.data.retailers?.total || 0,
          };
        } else {
          this.error = "Invalid API response format";
          // console.warn("Invalid response format", res.data);
        }
      } catch (err) {
        console.error("Axios catch triggered", err);
        if (err.response) {
          this.error = err.response.data.message || "API responded with an error";
        } else if (err.request) {
          this.error = "No response from server";
        } else {
          this.error = err.message;
        }
      } finally {
        this.loading = false;
      }
    },
    goToPage(page) {
      if (page >= 1 && page <= this.pagination.last_page) {
        this.fetchRetailers(page);
      }
    },

    async fetchThana() {
      this.loading = true;
      this.error = null;

      try {
        const res = await api.get("/market/setting/thana");
        // console.log("API response thana:", res.data);

        if (res.data) {

          this.thanas = res.data;
        } else {
          this.error = "Invalid API response format";
          this.thanas = [];
        }
      } catch (err) {
        this.error = err.response?.data?.message || err.message || "Error fetching thanas";
        this.thanas = [];
      } finally {
        this.loading = false;
      }
    },

    async pullFromSap() {

      this.loading = true;
      this.error = null;
      try {
        const res = await api.get("/market/retailers/transfer");
        // console.log("SAP Pull Response:", res.data);
        // ✅ Refresh list after update
        await this.fetchRetailers();
      } catch (err) {
        this.error = err.response?.data?.message || "Failed to pull data from SAP";
      } finally {
        this.loading = false;
      }
    },

    /**
     * ➕ Create retailer
     */
    async createRetailer(data) {
      try {
        const res = await api.post("/market/retailers", data);
        if (res.data.status) {
          this.fetchRetailers(); // refresh list
        }
        return res.data;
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
        console.error("Failed to create retailer:", error);
        throw error;
      }
    },


    /**
     * ✏️ Update retailer
     */
    async updateRetailer(id, data) {
      try {
        const res = await api.patch(`/market/retailers/${id}`, data);
        if (res.data.status) {
          this.fetchRetailers();
        }
        return res.data;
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
        console.error("Failed to update retailer:", error);
        throw error;
      }
    },


    /**
     * ❌ Delete retailer
     */
    async deleteRetailer(id) {
      try {
        const res = await api.delete(`/market/retailers/${id}`);
        if (res.data.status) {
          this.fetchRetailers();
        }
        return res.data;
      } catch (err) {
        console.error("Failed to delete retailer:", err);
        throw err.response?.data || err;
      }
    },

    /**
     * 🔍 Update filters & reload data
     */
    async applyFilters(filters = {}) {
      this.filters = { ...this.filters, ...filters, page: 1 };
      await this.fetchRetailers();
    },

    /**
     * 📄 Change page
     */
    async changePage(page) {
      this.filters.page = page;
      await this.fetchRetailers();
    },
  },
});
