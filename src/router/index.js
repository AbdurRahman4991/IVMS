import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/user/auth'

import authRoutes from './routes/auth.routes'
import userRoutes from './routes/user.routes'
import inventoryRoutes from './routes/inventory.routes'
import approvalRoutes from './routes/approval.routes'
import approvalSetupRoutes from '../router/modules/approvalSetup'
import settingsRoutes from './routes/settings.routes'
import setupRoutes from './routes/setup.routes'
import reportRoute from './routes/report.route'

const baseRoutes = [
  {
    path: '/',
    name: 'launchpad',
    component: () => import('../views/inventory/ModuleLaunchpad.vue'),
    meta: {
      title: 'Module Launchpad - Aman Group Ltd.',
      requiresAuth: true
    }
  },
  {
    path: '/dashboard',
    name: 'dashboard',
    component: () => import('../views/DashboardView.vue'),
    meta: {
      title: 'Dashboard - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'dashboard'
    }
  },
  {
    path: '/access-denied',
    name: 'AccessDenied',
    component: () => import('../views/AccessDenied.vue'),
    meta: { title: 'AccessDenied - Aman Group Ltd.' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes: [
    ...authRoutes,
    ...baseRoutes,
    ...userRoutes,
    ...inventoryRoutes,
    ...approvalRoutes,
    ...settingsRoutes,
    ...setupRoutes,
    ...approvalSetupRoutes,
    ...reportRoute,
  ],
   scrollBehavior(to, from, savedPosition) {
    return { top: 0 }
  }
})

router.beforeEach((to, from, next) => {
  const auth = useAuthStore()

  document.title = to.meta.title || 'Aman Group Ltd.'

  const isLoggedIn = auth.isAuthenticated
  // 1) Not logged in → redirect to login
  if (to.meta.requiresAuth && !isLoggedIn) return next('/login')

  // 2) Logged in but block login
  if (to.path === '/login' && isLoggedIn) return next('/')

  // permission check 
  const requiredPermission = to.meta.permission
  const requiredModule = to.meta.moduleId
  const requiredAction = to.meta.action || 'readOnly' // Default to readOnly access

  if (to.meta.requiresAuth) {
    // 1. Check Module-level permission (e.g. PR, PO, etc.)
    if (requiredModule && auth.modulePermissions[requiredModule] === false) {
      console.warn(`[Router] Access denied: Module ${requiredModule} is locked.`);
      return next('/access-denied')
    }

    // 2. Check Resource-level permission (e.g. 'purchase-order', 'user')
    if (requiredPermission) {
      if (!auth.can(requiredPermission, requiredAction)) {
        console.warn(`[Router] Access denied: Permission '${requiredPermission}' with action '${requiredAction}' required.`);
        return next('/access-denied');
      }
    }
  }

  next()
})

router.onError((error) => {
  const isChunkError =
    error.message.includes('Failed to fetch dynamically imported module') ||
    error.message.includes('Loading chunk') ||
    error.message.includes('ChunkLoadError')

  if (isChunkError) {
    console.warn('Chunk load failed. Reloading...')
    window.location.reload()
  }
})

export default router