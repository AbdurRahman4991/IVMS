import { defineStore } from "pinia";
import api from "../plugins/axios";
import toastr from "toastr";

export const useDashboardStore = defineStore("dashboard", {
    state: () => ({
        dashboards: [],
        loading: false,
        error: null
    }),

    actions: {
        async fetchDashboards(page = 1) {

            this.loading = true
            const params = {
                current_page: page,
                per_page: this.pagination.per_page,
            };
            try {
                const res = await api.get('/market/da', { params })

                // console.log('fetch data brands', res)
                this.dashboards = res.data.dashboards?.data
              
                // console.log('fetch brandlist', res.data.brands?.data);
            } finally {
                this.loading = false
            }
        },
      
     
   

      


    },
});
