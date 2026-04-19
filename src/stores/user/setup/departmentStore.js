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
            PageNumber: page,
            PageSize: this.pagination.per_page,
        }

        try {
            const res = await api.get('hrm-departments', { params })

            // ✅ FIX HERE
            this.departments = Array.isArray(res.data.data.items)
            ? res.data.data.items
            : []

            // ✅ FIX pagination
            this.pagination = {
            current_page: res.data.data.pageNumber || 1,
            last_page: res.data.data.totalPages || 1,
            per_page: res.data.data.pageSize || 10,
            total: res.data.data.totalCount || 0,
            }

        } catch (err) {
            console.error('Fetch failed:', err)
            toastr.error('Failed to fetch departments')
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
                const res = await api.post("hrm-departments", payload);

                const newDepartment = res.data.data;

                this.departments.unshift(newDepartment);

                toastr.success('Department created successfully');
                
                return newDepartment;
            } catch (err) {
                console.error("Add failed:", err);
                toastr.error(err.response?.data?.message || "Failed to create department");
                throw err;
            }
        },


        async updateDepartment(payload) {
            try {
                const res = await api.patch(`hrm-departments/${payload.id}`, payload);

                const updatedDepartment = res.data.data;

                const index = this.departments.findIndex(b => b.id === payload.id);
                if (index !== -1) {
                    this.departments.splice(index, 1, updatedDepartment);
                }

                toastr.success('Department updated successfully');
            } catch (err) {
                console.error('Update failed:', err);
                toastr.error(err.response?.data?.message || 'Update failed');
            }
        },



        async deleteDepartment(id) {
            try {
                await api.delete(`hrm-departments/${id}`);
                this.departments = this.departments.filter(t => t.id !== id);
                toastr.success('Department deleted successfully');
            } catch (err) {
                console.error("Delete failed:", err);
                toastr.error(err.response?.data?.message || 'Delete failed');
            }
        },
    },
});
