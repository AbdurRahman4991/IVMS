import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = createRouter({
  history: createWebHistory(),
  routes: [

    {
      path: '/login',
      name: 'login',
      component: () => import('../components/Login.vue'),
      meta: {
        title: 'dashboard - Aman Group Ltd.'

      }
    },
    {
      path: '/',
      name: 'dashboard',
      component: () => import('../views/DashboardView.vue'),
      meta: {
        title: 'dashboard - Aman Group Ltd.',
        requiresAuth: true,
        permission: 'dashboard' // Example permission


      }
    },

  
  
    {
      path: '/geo-settings',
      name: 'geoSetting',
      component: () => import('../views/GeoSettingView.vue'),
      meta: {
        title: 'Create - Aman Group Ltd.',
        requiresAuth: true, // Add this to routes that need auth
        permission: 'territory-mapp-list' // Example permission
      }
    },
    {
      path: '/user-lists',
      name: 'userList',
      component: () => import('../views/user/UserListView.vue'),
      meta: {
        title: 'Create - Aman Group Ltd.',
        requiresAuth: true, // Add this to routes that need auth
        permission: 'user-list' // Example permission
      }
    },
    {
      path: '/profile',
      name: 'profile',
      component: () => import('../views/user/ProfileView.vue'),
      meta: {
        title: 'Create - Aman Group Ltd.',
        requiresAuth: true, // Add this to routes that need auth
        permission: 'profile-view' // Example permission
      }
    },
    {
      path: '/change-password',
      name: 'changePassword',
      component: () => import('../views/user/ChangePasswordView.vue'),
      meta: {
        title: 'Create - Aman Group Ltd.',
        requiresAuth: true, // Add this to routes that need auth
        permission: 'user-password-change' // Example permission
      }
    },

    {
      path: '/user-profile/:username',
      name: 'user-profile',
      component: () => import('../views/user/UserProfileView.vue'),
      meta: {
        title: 'User Profile - Aman Group Ltd.',
        requiresAuth: true, // Add this to routes that need auth
        permission: 'user-profile-view' // Example permission
      }
    },

 
    {
      path: '/brand',
      name: 'Brand',
      component: () => import('../views/BrandView.vue'),
      meta: {
        title: 'Create - Aman Group Ltd.',
        requiresAuth: true, // Add this to routes that need auth
        permission: 'brand-list' // Example permission
      }
    },
   
    {
      path: '/retailers',
      name: 'Retailers',
      component: () => import('../views/Retailers.vue'),
      meta: {
        title: 'Create - Aman Group Ltd.',
        requiresAuth: true, // Add this to routes that need auth
        permission: 'retailer-list' // Example permission
      }
    },
  
    
   
    {
      path: '/settings',
      name: 'Settings',
      component: () => import('../views/SettingView.vue'),
      meta: {
        title: 'Settings - Aman Group Ltd.',
        requiresAuth: true, // Add this to routes that need auth
        permission: 'setting' // Example permission
      }
    },
    {
      path: '/permissions',
      name: 'Permissions',
      component: () => import('../views/user/PermissionView.vue'),
      meta: {
        title: 'Permission - Aman Group Ltd.',
        requiresAuth: true, // Add this to routes that need auth
        permission: 'permission-list' // Example permission
      }
    },
    {
      path: '/roles',
      name: 'Roles',
      component: () => import('../views/user/RoleView.vue'),
      meta: {
        title: 'Roles - Aman Group Ltd.',
        requiresAuth: true, // Add this to routes that need auth
        permission: 'role-list' // Example permission
      }
    },
    {
      path: '/assign-user-permission',
      name: 'AssignUserPermission',
      component: () => import('../views/user/AssignRoleByUsers.vue'),
      meta: {
        title: 'AssignUserPermission - Aman Group Ltd.',
        requiresAuth: true, // Add this to routes that need auth
        permission: 'assign-user-permission' // Example permission
      }
    },
    {
      path: '/access-denied',
      name: 'AccessDenied',
      component: () => import('../views/AccessDenied.vue'),
      meta: {
        title: 'AccessDenied - Aman Group Ltd.',
        permission: '' // Example permission

      }
    },

  ],
})



router.beforeEach((to, from, next) => {
  const auth = useAuthStore();
  const requiredPermission = to.meta.permission;

  // if (to.meta.requiresAuth) {
  //   // If route requires a specific permission
  //   if (requiredPermission) {
  //     const userHasAccess = auth.hasPermission(requiredPermission);
  //     alert(userHasAccess)
  //     if (!userHasAccess) {

  //       // alert(`Missing permission: ${requiredPermission}`);
  //       return next('/access-denied');
  //     }
  //   }
  //   // If no specific permission but just requires authentication
  //   // Add your general auth check here if needed
  //   // Example: if (!auth.isAuthenticated) return next('/login')
  // }
  document.title = to.meta.title || 'Aman Group Ltd.';


  const isLoggedIn = auth.isAuthenticated;
  const isFirstLogin = auth.user?.is_first_login == 1;

  // 1️⃣ Not logged in → redirect to login
  if (to.meta.requiresAuth && !isLoggedIn) {
    return next('/login');
  }

  // 2️⃣ Logged in but NOT allowed to visit login page
  if (to.path === '/login' && isLoggedIn) {
    return next('/');
  }

  // 3️⃣ If FIRST LOGIN → Force change password (block everything)
  if (isLoggedIn && isFirstLogin) {
    if (to.path !== '/change-password') {
      return next('/change-password');
    }
  }

  // 4️⃣ If password already changed → block /change-password page
  if (isLoggedIn && !isFirstLogin && to.path === '/change-password') {
    return next('/');
  }


  next();
});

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
