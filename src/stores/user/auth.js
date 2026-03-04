import { defineStore } from "pinia"
import api from '../../plugins/axios'
import router from '@/router'
import toastr from "toastr"

export const useAuthStore = defineStore('auth', {
    state: () => ({
        user: JSON.parse(localStorage.getItem('user')) || null,
        role: JSON.parse(localStorage.getItem('role')) || null,
        setting: JSON.parse(localStorage.getItem('setting')) || null,
        dealer: JSON.parse(localStorage.getItem('dealer')) || 0,
        retailer: JSON.parse(localStorage.getItem('retailer')) || 0,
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
        async login(username, password) {
            this.Loading = true
            this.error = null
            try {
                const response = await api.post('login', { username, password })
                this.token = response.data.access_token
                this.token_type = response.data.token_type
                this.user = response.data.user
                this.role = response.data.roles
                this.setting = response.data.setting
                this.permissions = response.data.permissions
                this.dealer = response.data.user_territorys.dealer_counts
                this.retailer = response.data.user_territorys.retailer_counts

                api.defaults.headers.common['Authorization'] = `${this.token_type} ${this.token}`

                localStorage.setItem('token', this.token)
                localStorage.setItem('user', JSON.stringify(this.user))
                localStorage.setItem('setting', JSON.stringify(this.setting))
                localStorage.setItem('dealer', JSON.stringify(this.dealer))
                localStorage.setItem('retailer', JSON.stringify(this.retailer))
                localStorage.setItem('role', JSON.stringify(this.role))
                localStorage.setItem('permissions', JSON.stringify(this.permissions))


                // store login timestamp
                const now = Date.now()
                this.loginTime = now
                localStorage.setItem('loginTime', now)

                if (response.data.is_first_login == 1) {

                    await router.push('/change-password');
                } else {
                    await router.push('/');
                }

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
                const response = await api.patch('user/update', {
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
                const response = await api.patch('user/update', {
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
                const res = await api.post('/user/auth-permissions')
                this.permissions = res.data.permissions || []
                localStorage.setItem('permissions', JSON.stringify(this.permissions))
                this.hasLoadedPermissions = true
                return this.permissions
            } catch (err) {
                console.error('Permission fetch failed', err)
                throw error
            } finally {
                this.isLoadingPermissions = false
            }
        },

        logout() {
            this.user = null
            this.token = null
            this.token_type = null
            this.permissions = []
            api.defaults.headers.common['Authorization'] = ''
            localStorage.removeItem('token')
            localStorage.removeItem('user')
            localStorage.removeItem('setting')
            localStorage.removeItem('loginTime')
            localStorage.removeItem('dealer')
            localStorage.removeItem('retailer')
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
                // REMOVE: return next('/access-denied') - this doesn't belong here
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
                const res = await api.get('/user/check')
                if (res.data.status === true) {
                    this.user = res.data.user
                    this.permissions = res.data.permissions || []
                    this.setting = res.data.setting || null

                    localStorage.setItem('user', JSON.stringify(this.user))
                    localStorage.setItem('setting', JSON.stringify(this.setting))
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
