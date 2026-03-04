export default [
  {
    path: '/inventory',
    name: 'inventory',
    component: () => import('../../views/user/setup/ApprovalMatrixList.vue'),
    meta: {
      title: 'Inventory - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'inventory-list'
    }
  },
  // add more inventory pages here...
];