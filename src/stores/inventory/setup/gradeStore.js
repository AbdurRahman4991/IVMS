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
                PageNumber: page,
                PageSize: this.pagination.per_page,
            };
            try {
                const res = await api.get('invitemgrades', { params })

                this.grades = res.data.data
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
                this.fetchGrades(page);
            }
        },
       

        async addGrade(payload) {
            try {
                const res = await api.post("invitemgrades", payload);

                const newGrade = res.data.data;

                this.grades.unshift(newGrade);

                toastr.success('Grade created successfully');

                return newGrade;
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create Grade");
                throw err;
            }
        },


        async updateGrade(payload) {
            try {
                const res = await api.patch(`invitemgrades/${payload.id}`, payload);

                const updatedGrade = res.data.data;

                const index = this.grades.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.grades.splice(index, 1, updatedGrade);
                }

                toastr.success('Grade updated successfully');
            } catch (err) {
                console.error('Update failed:', err);
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deleteGrade(id) {
            try {
                await api.delete(`invitemgrades/${id}`);
                this.grades = this.grades.filter(t => t.id !== id);
                toastr.success('Grade deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
                toastr.error(err.response?.data?.message || 'Delete failed');
            }
        },
    },
});
