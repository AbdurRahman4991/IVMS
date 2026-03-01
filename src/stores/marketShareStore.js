import { defineStore } from "pinia";
import api from '../plugins/axios'
import toastr from "toastr";

export const useMarketShareStore = defineStore("marketShare", {
  state: () => ({
    loading: false,
    error: null,
    success: false,
    validationErrors: null,
    errorMsg: null,
    brandWiseQty: [],
  }),

  actions: {

    async submitMarketShare(payload) {
      this.loading = true;
      this.error = null;
      this.success = false;
      this.validationErrors = null; // store detailed field errors
      this.errorMsg = null; // general error message


      try {
        const response = await api.post("/market/geography-data-manage/store", payload);

        this.success = true;
        return response.data;


      } catch (err) {
        // Laravel validation errors (HTTP 422)
        if (err.response && err.response.status === 422) {
          const errors = err.response.data.errors || {};
          this.validationErrors = errors;
          this.errorMsg = err.response.data.message;
          for (const key in errors) {
            toastr.error(errors[key][0]); // show first error for each field
          }


          // Combine first error message for display
          const firstError = Object.values(errors)[0]?.[0] || "Validation failed.";
          this.error = firstError;



        } else {
          // Other types of errors (500, network, etc.)
          this.error = err.response?.data?.message || "Failed to save data";
        }

        throw err; // Re-throw for component handling if needed
      } finally {
        this.loading = false;
      }
    },
    async clearMarketShareData() {
      this.brandWiseQty = [];
    },
    async clearErrors() {
      this.error = null;
      this.success = false;
      this.validationErrors = null;
      this.errorMsg = null;
    },
    async clearSuccess() {
      this.success = false;
    },
    async clearValidationErrors() {
      this.validationErrors = null;
    },
    async clearErrorMsg() {
      this.errorMsg = null;
    },
    async clearAll() {
      this.error = null;
      this.success = false;
      this.validationErrors = null;
      this.errorMsg = null;
      this.brandWiseQty = [];
    },
    async pullFromSap(month_year) {
      this.loading = true;
      this.error = null;
      this.success = false;

      try {
        const params = new URLSearchParams()
        params.append('month_year', month_year)
        const res = await api.get(`market/geography-data-manage/pull-sap-do-qty-data?${params.toString()}`)
        this.success = true;
        return res.data;
      } catch (error) {
        this.error = error.response?.data?.message || "Failed to pull data from SAP";
        throw error;
      } finally {
        this.loading = false;
      }
    },
    async fetchBrandWiseQty(params) {

      // console.log(params)
      this.loading = true;
      this.error = null;
      this.errorMsg = null;

      try {
        const response = await api.get("/market/geography-data-manage/brand-wise-qty", { params });
        this.brandWiseQty = [];
        this.brandWiseQty = response.data.brand_details || [];
        // console.log('brand wise qty', response.data.brand_details);
      } catch (error) {
        this.error = error.response?.data?.message || "Failed to fetch data";
        this.brandWiseQty = [];
      } finally {
        this.loading = false;
      }
    },
  },

});

