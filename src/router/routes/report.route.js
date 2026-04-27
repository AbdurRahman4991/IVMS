export default [
  {
    path: '/supplier-list-reports',
    name: 'supplierListReports',
    component: () => import('../../views/reports/SupplierListReports.vue'),
    meta: {
      title: 'Supplier List Reports - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'tsProcurement',
      action: 'readOnly'
    }
  },
  {
    path: '/list-of-items-reports',
    name: 'listOfItemsReports',
    component: () => import('../../views/reports/ListOfItemsReports.vue'),
    meta: {
      title: 'List of Items Reports - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'tsProcurement',
      action: 'readOnly'
    }
  },
  
];