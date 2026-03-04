import { defineStore } from "pinia";
import api from "../../../plugins/axios"; // তোমার axios instance (baseURL, headers সহ)
import toastr from "toastr";

export const useGradeStore = defineStore("grade", {
    state: () => ({
        grades: [],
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
        async fetchGrades(page = 1) {

            this.loading = true
            const params = {
                current_page: page,
                per_page: this.pagination.per_page,
            };
            try {
                const res = await api.get('/market/grades', { params })

                // console.log('fetch data companies', res)
                this.grades = res.data.grades?.data
                this.pagination = {
                    current_page: res.data.grades?.current_page || 1,
                    last_page: res.data.grades?.last_page || 1,
                    per_page: res.data.grades?.per_page || 10,
                    total: res.data.grades?.total || 0,
                };
                // console.log('fetch companyslist', res.data.companies?.data);
            } finally {
                this.loading = false
            }
        },
        goToPage(page) {
            if (page >= 1 && page <= this.pagination.last_page) {
                this.fetchGrades(page);
            }
        },
       

        async addGrade(payload) {
            try {
                const res = await api.post("/market/grade", payload);

                const newGrade = res.data.grade || res.data.data; // depends on your API response

                // Add new grades at the beginning of the array reactively
                this.grades.unshift(newGrade);

                toastr.success('grades created successfully');

                // Optional: refetch first page only if needed for pagination consistency
                // await this.fetchCompanies(1);
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create grades");
            }
        },


        async updateGrade(payload) {
            // console.log('Payload data:', payload);

            try {
                const res = await api.patch(`/market/grade/${payload.id}`, payload);

                const updatedGrade = res.data.grade || res.data.data; // depends on your API response

                // Update the company in the local array
                const index = this.grades.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.grades.splice(index, 1, updatedGrade); // reactive replacement
                }

                // Optional: refetch first page if needed
                await this.fetchGrades(1);

                toastr.success('Grade updated successfully');
            } catch (err) {
                console.error('Update failed:', err);

                // Optional: show toast for error
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deleteGrade(id) {
            try {
                await api.delete(`/market/grade/${id}`);
                this.grades = this.grades.filter(t => t.id !== id);
                toastr.success('Grade deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
            }
        },
    },
});
