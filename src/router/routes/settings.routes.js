export default [
  {
    path: '/settings',
    name: 'Settings',
    component: () => import('../../views/SettingView.vue'),
    meta: {
      title: 'Settings - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'setting'
    }
  },
  {
    path: '/geo-settings',
    name: 'geoSetting',
    component: () => import('../../views/GeoSettingView.vue'),
    meta: {
      title: 'Create - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'territory-mapp-list'
    }
  }
];