import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/user/auth'

import authRoutes from './routes/auth.routes'
import userRoutes from './routes/user.routes'
import inventoryRoutes from './routes/inventory.routes'
import approvalSetupRoutes from '../router/modules/approvalSetup'
import settingsRoutes from './routes/settings.routes'
import setupRoutes from './routes/setup.routes'

const baseRoutes = [
  {
    path: '/',
    name: 'dashboard',
    component: () => import('../views/DashboardView.vue'),
    meta: {
      title: 'dashboard - Aman Group Ltd.',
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
    ...settingsRoutes,
    ...setupRoutes,
    ...approvalSetupRoutes,
  ],
   scrollBehavior(to, from, savedPosition) {
    return { top: 0 }
  }
})

router.beforeEach((to, from, next) => {
  const auth = useAuthStore()

  document.title = to.meta.title || 'Aman Group Ltd.'

  const isLoggedIn = auth.isAuthenticated
  const isFirstLogin = auth.user?.is_first_login == 1

  // 1) Not logged in → redirect to login
  if (to.meta.requiresAuth && !isLoggedIn) return next('/login')

  // 2) Logged in but block login
  if (to.path === '/login' && isLoggedIn) return next('/')

  // 3) First login → force change password
  if (isLoggedIn && isFirstLogin && to.path !== '/change-password') {
    return next('/change-password')
  }

  // 4) Password already changed → block change-password
  if (isLoggedIn && !isFirstLogin && to.path === '/change-password') {
    return next('/')
  }

  // Optional: permission check (তোমারটা চাইলে enable করবে)
  // const requiredPermission = to.meta.permission
  // if (to.meta.requiresAuth && requiredPermission) {
  //   if (!auth.hasPermission(requiredPermission)) return next('/access-denied')
  // }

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