import { defineStore } from "pinia"
import api from '../../plugins/axios'
import router from '@/router'
import toastr from "toastr"

export const useAuthStore = defineStore('auth', {
    state: () => ({
        user: JSON.parse(localStorage.getItem('user')) || null,
        ActiveAccountCompanies: [],
        roleId: localStorage.getItem('roleId') || null,
        roleName: localStorage.getItem('roleName') || null,
        companyId: localStorage.getItem('companyId') || null,
        companyName: localStorage.getItem('companyName') || null,
        token_type: null,
        token: localStorage.getItem('token') || null,
        Loading: false,
        permissions: JSON.parse(localStorage.getItem('permissions')) || [],
        error: null,
        autoLogoutInterval: null,
        loginTime: localStorage.getItem('loginTime') || null,
        isLoadingPermissions: false,
        hasLoadedPermissions: false,
        errors: {},
    }),
    getters: {
        isAuthenticated: (state) => !!state.token,
    },

    actions: {
        clearErrors() {
            this.errors = {};
        },
        setErrors(backErrors) {
            this.errors = {}
            for (const key in backErrors) {
                this.errors[key] = backErrors[key][0];
            }
        },
        // active account/companies
        async ActiveAccountCompany() {
            try {
                const response = await api.get('account/companies')
                this.ActiveAccountCompanies = response.data || []
            } catch (err) {
                this.error = err.response?.data?.message || 'Failed to activate company'
            }
        },
        async login(username, password, company_id) {
            this.Loading = true
            this.error = null
            // "companyId": 0,
 
            try {
                const response = await api.post('account/login', { username, password, companyId: company_id })
                this.token = response.data.token
                this.token_type = response.data.token_type
                this.companyId = response.data.companyId
                this.companyName = response.data.companyName
                this.user = response.data.user
                this.roleId = response.data.roleId
                this.roleName = response.data.roleName
                this.permissions = response.data.permissions || []
             

                api.defaults.headers.common['Authorization'] = `${this.token_type} ${this.token}`
                localStorage.setItem('token', this.token)
                localStorage.setItem('user', JSON.stringify(this.user))
                localStorage.setItem('roleId', this.roleId)
                localStorage.setItem('roleName', this.roleName)
                localStorage.setItem('permissions', JSON.stringify(this.permissions))
                localStorage.setItem('companyName', this.companyName)
                localStorage.setItem('companyId', this.companyId)


                // store login timestamp
                const now = Date.now()
                this.loginTime = now
                localStorage.setItem('loginTime', now)

                    await router.push('/');
                this.startAutoCheck()
            } catch (err) {
                this.error = err.response?.data?.message || 'Login Failed'
            } finally {
                this.Loading = false
            }
        },
        async UserUpdate(user_id, name, email, password, old_password, password_confirmation) {
            try {
                this.error = null
                this.clearErrors();
                const response = await api.patch('account/profile', {
                    user_id,
                    name,
                    email,
                    password,
                    old_password,
                    password_confirmation
                })
                this.user = response.data.user
                localStorage.setItem('user', JSON.stringify(this.user))
                toastr.success('User profile updated successfully.')
                return response.data
            } catch (err) {
                this.error = err.response?.data?.message || 'User Update Failed'
                const seterrors = err.response.data.errors;
                this.setErrors(seterrors);
                toastr.error(this.error)

                throw err
            }
        },
        async ChangePassword(user_id, old_password, password, password_confirmation) {
            this.Loading = true
            this.error = null
            try {
                const response = await api.patch('account/profile', {
                    user_id,
                    old_password,
                    password,
                    password_confirmation
                })
                toastr.success('Password changed successfully. Please login again.')
                this.logout()
            } catch (err) {
                this.error = err.response?.data?.message || 'Change Password Failed'
            } finally {
                this.Loading = false
            }
        },

        startAutoCheck() {
            if (this.autoLogoutInterval) clearInterval(this.autoLogoutInterval)
            this.autoLogoutInterval = setInterval(() => {
                const maxSessionDuration = 60 * 60 * 1000 // 1 hour
                const currentTime = Date.now()
                if (this.loginTime && (currentTime - this.loginTime) > maxSessionDuration) {
                    toastr.info('Session expired. Please login again.')
                    this.logout()
                }
            }, 5 * 60 * 1000) // check every 5 minutes
        },


        async fetchPermissions() {
            try {
                this.isLoadingPermissions = true
                const res = await api.post('account/permissions')
                this.permissions = res.data.permissions || []
                localStorage.setItem('permissions', JSON.stringify(this.permissions))
                this.hasLoadedPermissions = true
                return this.permissions
            } catch (err) {
                console.error('Permission fetch failed', err)
                throw err
            } finally {
                this.isLoadingPermissions = false
            }
        },

        async logout() {
            try {
                await api.post('account/logout')
            } catch (err) {
                console.error('Logout API call failed', err)
            }
            this.user = null
            this.token = null
            this.token_type = null
            this.permissions = []
            api.defaults.headers.common['Authorization'] = ''
            localStorage.removeItem('token')
            localStorage.removeItem('user')
            localStorage.removeItem('loginTime')
            localStorage.removeItem('permissions')

            if (this.autoLogoutInterval) clearInterval(this.autoLogoutInterval)
            router.push('/login')
        },
        hasPermission(permission) {
            if (!permission) return true  // No permission required = access granted

            if (!this.permissions.length) return false

            // If permission is a string, check directly
            if (typeof permission === 'string') {
                return this.permissions.includes(permission)
            }

            // If permission is an array (for backward compatibility)
            if (Array.isArray(permission)) {
                return permission.some(p => this.permissions.includes(p))
            }

            return false
        },

        // ✅ Initialize user & permissions
        async initialize() {
            if (!this.token) return
            api.defaults.headers.common['Authorization'] = `${this.token_type} ${this.token}`

            try {
                const res = await api.get('account/profile')
                if (res.data.status === true) {
                    this.user = res.data.user
                    this.permissions = res.data.permissions || []
                    

                    localStorage.setItem('user', JSON.stringify(this.user))
                    localStorage.setItem('permissions', JSON.stringify(this.permissions))

                    if (!localStorage.getItem('loginTime')) {
                        const now = Date.now()
                        this.loginTime = now
                        localStorage.setItem('loginTime', now)
                    }
                } else {
                    this.logout()
                }
            } catch (err) {
                this.logout()
            }
        },

    }
})
