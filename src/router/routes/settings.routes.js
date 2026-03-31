export default [
  {
    path: '/settings',
    name: 'Settings',
    component: () => import('../../views/SettingView.vue'),
    meta: {
      title: 'Settings - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'GlobalMenu'
    }
  }
];