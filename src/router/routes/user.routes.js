export default [
  {
    path: '/user-lists',
    name: 'userList',
    component: () => import('../../views/user/UserListView.vue'),
    meta: {
      title: 'Create - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'user-list'
    }
  },
  {
    path: '/profile',
    name: 'profile',
    component: () => import('../../views/user/ProfileView.vue'),
    meta: {
      title: 'Create - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'profile-view'
    }
  },
  {
    path: '/change-password',
    name: 'changePassword',
    component: () => import('../../views/user/ChangePasswordView.vue'),
    meta: {
      title: 'Create - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'user-password-change'
    }
  },
  {
    path: '/user-profile/:username',
    name: 'user-profile',
    component: () => import('../../views/user/UserProfileView.vue'),
    meta: {
      title: 'User Profile - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'user-profile-view'
    }
  },
  {
    path: '/permissions',
    name: 'Permissions',
    component: () => import('../../views/user/PermissionView.vue'),
    meta: {
      title: 'Permission - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'permission-list'
    }
  },
  {
    path: '/roles',
    name: 'Roles',
    component: () => import('../../views/user/RoleView.vue'),
    meta: {
      title: 'Roles - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'role-list'
    }
  },
  {
    path: '/assign-user-permission',
    name: 'AssignUserPermission',
    component: () => import('../../views/user/AssignRoleByUsers.vue'),
    meta: {
      title: 'AssignUserPermission - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'assign-user-permission'
    }
  }
];