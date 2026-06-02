import api from '@/plugins/axios'

const roleService = {
  getRoles(params = {}, options = {}) {
    return api.get('roles', {
      params,
      skipCompanyContext: options.skipCompanyContext === true,
    })
  },

  getRole(id) {
    return api.get(`roles/${id}`, { skipCompanyContext: true })
  },

  createRole(payload) {
    return api.post('roles', payload, { skipCompanyContext: true })
  },

  updateRole(id, payload) {
    return api.patch(`roles/${id}`, payload, { skipCompanyContext: true })
  },

  deleteRole(id) {
    return api.delete(`roles/${id}`, { skipCompanyContext: true })
  },

  syncRoleUsers(payload) {
    return api.post('roles/users/sync', payload)
  },
}

export default roleService
