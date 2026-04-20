import api from '@/plugins/axios'

const roleService = {
  getRoles(params = {}) {
    return api.get('roles', { params })
  },

  getRole(id) {
    return api.get(`roles/${id}`)
  },

  createRole(payload) {
    return api.post('roles', payload)
  },

  updateRole(id, payload) {
    return api.patch(`roles/${id}`, payload)
  },

  deleteRole(id) {
    return api.delete(`roles/${id}`)
  },

  syncRoleUsers(payload) {
    return api.post('roles/users/sync', payload)
  },
}

export default roleService
