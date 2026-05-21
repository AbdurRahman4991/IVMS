import api from "@/plugins/axios";

const userService = {
    async getUsers(params = {}, config = {}) {
        return await api.get("users", { params, ...config });
    },

    async getUserFilter(search = "") {
        return await api.get("users", {
            params: { search },
        });
    },

    async getRoleFilter() {
        return await api.get("sroles");
    },

    async createUser(payload) {
        return await api.post("users", payload);
    },

    async updateUser(id, payload) {
        return await api.patch(`users/${id}`, payload);
    },

    async deleteUser(id) {
        return await api.delete(`users/${id}`);
    },

    async switchCompany(companyId) {
        return await api.post("account/switch-company", {
            companyId: String(companyId),
        });
    },
};

export default userService;
