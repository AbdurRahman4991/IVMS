import { defineStore } from "pinia";
import api from "../../../plugins/axios"; // তোমার axios instance (baseURL, headers সহ)
import toastr from "toastr";

export const useDepartmentStore = defineStore("department", {
    state: () => ({
        departments: [],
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
        async fetchDepartments(page = 1) {

            this.loading = true
            const params = {
                current_page: page,
                per_page: this.pagination.per_page,
            };
            try {
                const res = await api.get('/market/departments', { params })

                // console.log('fetch data companies', res)
                this.departments = res.data.departments?.data
                this.pagination = {
                    current_page: res.data.departments?.current_page || 1,
                    last_page: res.data.departments?.last_page || 1,
                    per_page: res.data.departments?.per_page || 10,
                    total: res.data.departments?.total || 0,
                };
                // console.log('fetch companyslist', res.data.companies?.data);
            } finally {
                this.loading = false
            }
        },
        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                this.fetchDepartments(page);
            }
        },
       

        async addDepartment(payload) {
            try {
                const res = await api.post("/market/departments", payload);

                const newDepartment = res.data.department || res.data.data; // depends on your API response

                // Add new newDepartment at the beginning of the array reactively
                this.departments.unshift(newDepartment);

                toastr.success('Departments created successfully');

                // Optional: refetch first page only if needed for pagination consistency
                // await this.fetchCompanies(1);
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create departments");
            }
        },


        async updateDepartment(payload) {
            // console.log('Payload data:', payload);

            try {
                const res = await api.patch(`/market/departments/${payload.id}`, payload);

                const updatedCompany = res.data.company || res.data.data; // depends on your API response

                // Update the company in the local array
                const index = this.companies.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.companies.splice(index, 1, updatedCompany); // reactive replacement
                }

                // Optional: refetch first page if needed
                await this.fetchDepartments(1);

                toastr.success('Departments updated successfully');
            } catch (err) {
                console.error('Update failed:', err);

                // Optional: show toast for error
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deleteDepartment(id) {
            try {
                await api.delete(`/market/departments/${id}`);
                this.departments = this.departments.filter(t => t.id !== id);
                toastr.success('Department deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
            }
        },
    },
});
