import { defineStore } from "pinia"
import api from '../../plugins/axios'
import router from '@/router'
import toastr from "toastr"
import userService from "../../services/userService"

export const useAuthStore = defineStore('auth', {
    state: () => ({
        user: JSON.parse(localStorage.getItem('user')) || null,
        userCompanies: JSON.parse(localStorage.getItem('userCompanies')) || [],
        activeCompanies: [],
        roleId: localStorage.getItem('roleId') || null,
        roleName: localStorage.getItem('roleName') || null,
        companyId: localStorage.getItem('companyId') || null,
        companyName: localStorage.getItem('companyName') || null,
        selectedCompanyId: localStorage.getItem('selectedCompanyId') || null,
        token_type: localStorage.getItem('token_type') || null,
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
        selectedCompany: (state) => {
            if (!state.userCompanies || !state.userCompanies.length) return null;
            if (!state.selectedCompanyId) return state.userCompanies[0];
            return state.userCompanies.find(c => String(c.id) === String(state.selectedCompanyId)) || state.userCompanies[0];
        },
        modulePermissions: (state) => {
            const company = state.userCompanies.find(c => String(c.id) === String(state.selectedCompanyId)) || state.userCompanies[0];
            
            // Collect all granted resource names from granular permissions
            const grantedResources = state.permissions.map(p => String(p.resourceName).toLowerCase());

            // 1. Get module-level flags from company object (if any)
            const companyModuleFlags = (company && company.permissions && Array.isArray(company.permissions)) 
              ? company.permissions.map(p => String(p).toUpperCase()) 
              : [];
            
            // 2. Logic: A module is enabled if the company has the flag OR we have specific TSMI resources
            return {
                PR: companyModuleFlags.includes('PR') || grantedResources.includes('purchaserequisitiontsmi'),
                PO: companyModuleFlags.includes('PO') || grantedResources.includes('purchaseordertsmi'),
                MMR: companyModuleFlags.includes('MMR') || companyModuleFlags.includes('MRR') || grantedResources.includes('materialreceivereporttsmi'),
                IIS: companyModuleFlags.includes('IIS') || companyModuleFlags.includes('IR') || grantedResources.includes('issuetsmi') || grantedResources.includes('issuetoolstripmenuitem'),
                SR: companyModuleFlags.includes('SR') || grantedResources.includes('storerequisitiontoolstripmenuitem'),
                Return: companyModuleFlags.includes('RETURN') || grantedResources.includes('toolstripmenuitemreturntoparty')
            };
        }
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
        async fetchUserCompanies() {
            try {
                this.Loading = true
                const response = await api.get('account/companies')
                const companies = response.data.companies || response.data || []
                
                this.activeCompanies = companies
                // ✅ Strictly DO NOT update userCompanies here. 
                // userCompanies should only come from profile/login (authorized only).
            } catch (err) {
                this.error = err.response?.data?.message || 'Failed to fetch companies'
            } finally {
                this.Loading = false
            }
        },

        async switchCompany(id) {
            console.log(`[Auth] Switching to company ID: ${id}`)
            if (!id) return;
            
            const oldCompanyId = this.selectedCompanyId;
            try {
                this.Loading = true
                toastr.info('Switching company context...')
                
                // Optimistically update
                this.selectedCompanyId = String(id)
                localStorage.setItem('selectedCompanyId', this.selectedCompanyId)

                // 1. Call the backend
                const res = await userService.switchCompany(id)
                console.log('[Auth] Switch Response:', res.data)
                
                // 2. Rebuild session using API response as Source of Truth
                const { token, tokenType, companyId, companyName, roleId, roleName, permissions, user, companies } = res.data;
                
                this.token = token;
                this.token_type = tokenType || 'Bearer';

                // ✅ STRICTLY update companyId ONLY if it exists in response.
                // Do NOT fall back to res.data.id (User ID).
                if (companyId !== undefined && companyId !== null) {
                    this.companyId = companyId;
                    this.selectedCompanyId = String(companyId);
                    localStorage.setItem('companyId', this.companyId);
                    localStorage.setItem('selectedCompanyId', this.selectedCompanyId);
                }

                this.companyName = companyName;
                this.roleId = roleId;
                this.roleName = roleName;
                this.permissions = permissions || [];
                this.user = user;

                // 2.1 Update accessible companies if provided
                if (companies && companies.length > 0) {
                    this.userCompanies = companies;
                    localStorage.setItem('userCompanies', JSON.stringify(this.userCompanies));
                }

                // 3. Update localStorage to persist the NEW session context
                localStorage.setItem('token', this.token);
                localStorage.setItem('token_type', this.token_type);
                localStorage.setItem('companyId', this.companyId);
                localStorage.setItem('selectedCompanyId', this.selectedCompanyId);
                localStorage.setItem('companyName', this.companyName);
                localStorage.setItem('roleId', this.roleId);
                localStorage.setItem('roleName', this.roleName);
                localStorage.setItem('permissions', JSON.stringify(this.permissions));
                localStorage.setItem('user', JSON.stringify(this.user));
                
                toastr.success(`Switched to ${this.companyName} successfully`);
                console.log('[Auth] Session Rebuild Complete. Redirecting for clean context...');
                
                // 4. Force a hard redirect to ensure all module stores (Inventory, etc.) are 
                // fully wiped and re-initialized with the new company's context.
                window.location.href = '/';

            } catch (err) {
                console.error('Switch Company Detailed Error:', err.response || err)
                const errorMsg = err.response?.data?.error || err.response?.data?.message || err.message || 'Unknown Error'
                toastr.error(`Switch Failed: ${errorMsg}. Reverting...`)
                
                // Rollback logic
                this.selectedCompanyId = oldCompanyId
                localStorage.setItem('selectedCompanyId', oldCompanyId)
            } finally {
                this.Loading = false
            }
        },
        async login(username, password, company_id) {
            this.Loading = true
            this.error = null

            try {
                const response = await api.post('account/login', { username, password, companyId: company_id })
                this.token = response.data.token
                this.token_type = response.data.tokenType
                this.companyId = response.data.companyId
                this.companyName = response.data.companyName
                this.user = response.data.user
                this.roleId = response.data.roleId
                this.roleName = response.data.roleName
                this.permissions = response.data.permissions || []
                this.userCompanies = response.data.companies || []
                
                // Auto-select the company used for login
                const targetId = company_id || response.data.companyId;
                const activeCompany = this.userCompanies.find(c => String(c.id) === String(targetId)) || this.userCompanies[0];
                
                if (activeCompany) {
                    this.selectedCompanyId = String(activeCompany.id)
                    localStorage.setItem('selectedCompanyId', this.selectedCompanyId)
                }

                api.defaults.headers.common['Authorization'] = `${this.token_type} ${this.token}`
                localStorage.setItem('token', this.token)
                localStorage.setItem('token_type', this.token_type)
                localStorage.setItem('user', JSON.stringify(this.user))
                localStorage.setItem('roleId', this.roleId)
                localStorage.setItem('roleName', this.roleName)
                localStorage.setItem('permissions', JSON.stringify(this.permissions))
                localStorage.setItem('companyName', this.companyName)
                localStorage.setItem('companyId', this.companyId)
                localStorage.setItem('userCompanies', JSON.stringify(this.userCompanies))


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
                const res = await api.get('account/profile')
                this.permissions = res.data.permissions || []
                localStorage.setItem('permissions', JSON.stringify(this.permissions))

                // Also update other profile data while we're at it
                if (res.data.roleId !== undefined) {
                    this.roleId = res.data.roleId
                    localStorage.setItem('roleId', this.roleId)
                }
                if (res.data.roleName !== undefined) {
                    this.roleName = res.data.roleName
                    localStorage.setItem('roleName', this.roleName)
                }
                if (res.data.companies && Array.isArray(res.data.companies)) {
                    this.userCompanies = res.data.companies
                    localStorage.setItem('userCompanies', JSON.stringify(this.userCompanies))
                }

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
            localStorage.removeItem('selectedCompanyId')
            localStorage.removeItem('userCompanies')
            this.userCompanies = []
           
            localStorage.removeItem('token_type')
            localStorage.removeItem('companyId')
            localStorage.removeItem('companyName')

            if (this.autoLogoutInterval) clearInterval(this.autoLogoutInterval)
            router.push('/login')
        },
        hasPermission(permission) {
            if (!permission) return true;
            if (!this.permissions || !this.permissions.length) return false;

            const permissionsToCheck = Array.isArray(permission) ? permission : [permission];

            return permissionsToCheck.some(pName => {
                const parts = String(pName).split('.');
                const resourceName = parts[0].toLowerCase();
                const specificFlag = parts.length > 1 ? parts[1] : null;

                // 🌟 Special Case: Always allow basic navigation like 'dashboard' 
                if (resourceName === 'dashboard') return true;

                const perm = this.permissions.find(p => String(p.resourceName).toLowerCase() === resourceName);
                if (!perm) return false;

                if (specificFlag) {
                    // Map shorthand names (add, edit) to backend property names
                    const mapping = {
                        'add': 'canAdd',
                        'edit': 'canEdit',
                        'delete': 'canDelete',
                        'print': 'canPrint',
                        'readOnly': 'isReadOnly'
                    };
                    const field = mapping[specificFlag] || specificFlag;
                    
                    if (field === 'isReadOnly') {
                        return perm.isReadOnly === true || perm.show === true;
                    }
                    return perm[field] === true;
                }

                // Default: any positive flag counts as general "view" or "list" access
                return perm.isReadOnly === true || perm.show === true || perm.canAdd === true || perm.canEdit === true;
            });
        },

        // Helper for specific actions like 'add', 'edit', 'delete', etc.
        can(resource, action) {
            if (!this.permissions || !this.permissions.length) return false;
            
            // Allow combined "Resource.Action" string in the resource argument
            let targetResource = resource;
            let targetAction = action;
            
            if (resource.includes('.') && !action) {
                const parts = resource.split('.');
                targetResource = parts[0];
                targetAction = parts[1];
            }

            const searchName = String(targetResource).toLowerCase();
            if (searchName === 'dashboard') return true;

            const perm = this.permissions.find(p => String(p.resourceName).toLowerCase() === searchName);
            if (!perm) return false;

            const mapping = {
                'add': 'canAdd',
                'edit': 'canEdit',
                'delete': 'canDelete',
                'print': 'canPrint',
                'readOnly': 'isReadOnly',
                'show': 'show'
            };

            const field = mapping[targetAction] || targetAction;
            
            if (field === 'isReadOnly') {
                return perm.isReadOnly === true || perm.show === true;
            }

            return perm[field] === true;
        },

        // ✅ Initialize user & permissions
        async initialize() {
            if (!this.token) return

            try {
                const res = await api.get('account/profile')
                
                // Handle multiple possible response shapes from the backend
                const userData = res.data?.user || (res.data?.id ? res.data : null)
                const serverPerms = res.data?.permissions

                if (userData) {
                    this.user = userData
                    localStorage.setItem('user', JSON.stringify(this.user))

                    // Map additional fields from profile response if available
                    if (res.data.roleId !== undefined) {
                        this.roleId = res.data.roleId
                        localStorage.setItem('roleId', this.roleId)
                    }
                    if (res.data.roleName !== undefined) {
                        this.roleName = res.data.roleName
                        localStorage.setItem('roleName', this.roleName)
                    }
                    
                    // ✅ Sync active company context STRICTLY from company fields.
                    // Do NOT fall back to res.data.id as that is the User ID.
                    if (res.data.companyId !== undefined && res.data.companyId !== null) {
                        this.companyId = res.data.companyId
                        this.selectedCompanyId = String(res.data.companyId)
                        localStorage.setItem('companyId', this.companyId)
                        localStorage.setItem('selectedCompanyId', this.selectedCompanyId)
                    }
                    if (res.data.companyName !== undefined) {
                      this.companyName = res.data.companyName
                      localStorage.setItem('companyName', this.companyName)
                    }

                    if (res.data.companies && Array.isArray(res.data.companies) && res.data.companies.length > 0) {
                        this.userCompanies = res.data.companies
                        localStorage.setItem('userCompanies', JSON.stringify(this.userCompanies))
                    }

                    // ✅ Only update permissions if the server actually returned them (non-empty)
                    // If the profile endpoint doesn't include permissions, keep the existing ones
                    if (serverPerms && serverPerms.length > 0) {
                        this.permissions = serverPerms
                        localStorage.setItem('permissions', JSON.stringify(this.permissions))
                        console.log(`[Auth] Permissions refreshed: ${serverPerms.length} rules loaded.`)
                    } else {
                        // Restore from localStorage if Pinia state is empty (e.g. after hot reload)
                        const stored = localStorage.getItem('permissions')
                        if (stored && this.permissions.length === 0) {
                            this.permissions = JSON.parse(stored)
                        }
                        console.log(`[Auth] Profile loaded, keeping ${this.permissions.length} existing permissions.`)
                    }

                    if (!localStorage.getItem('loginTime')) {
                        const now = Date.now()
                        this.loginTime = now
                        localStorage.setItem('loginTime', now)
                    }
                    console.log("[Auth] Session initialized successfully.");
                } else {
                    // Profile response missing user — keep existing localStorage session
                    console.warn("[Auth] Profile response shape unexpected, keeping existing session from localStorage.");
                    // Restore permissions from localStorage into Pinia state if empty
                    const stored = localStorage.getItem('permissions')
                    if (stored && this.permissions.length === 0) {
                        this.permissions = JSON.parse(stored)
                    }
                }
            } catch (err) {
                console.error("[Auth] Initialization failed:", err);
                // Only force logout on explicit auth errors (401/403), NOT on 500 server errors
                if (err.response?.status === 401 || err.response?.status === 403) {
                    this.logout()
                }
                // For any other error (500, network), restore permissions from localStorage
                const stored = localStorage.getItem('permissions')
                if (stored && this.permissions.length === 0) {
                    this.permissions = JSON.parse(stored)
                    console.log(`[Auth] Restored ${this.permissions.length} permissions from localStorage after error.`)
                }
            }
        },

    }
})
