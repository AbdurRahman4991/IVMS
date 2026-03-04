export default [
  {
    path: '/approval-list',
    name: 'approvalList',
    component: () => import('../../views/user/setup/ApprovalMatrixList.vue'),
    meta: {
      title: 'Approval List - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'user-list',
    },
  },
  {
    path: '/company-group-list',
    name: 'companyGroupList',
    component: () => import('../../views/user/setup/CompanyGroupList.vue'),
    meta: {
      title: 'Company Group List - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'user-list',
    },
  },
  {
    path: '/company-lists',
    name: 'companyList',
    component: () => import('../../views/user/setup/CompanyList.vue'),
    meta: {
      title: 'Company List - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'user-list',
    },
  },
  {
    path: '/department-lists',
    name: 'DepartmentList',
    component: () => import('../../views/user/setup/DepartmentList.vue'),
    meta: {
      title: 'Departemnt List - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'user-list',
    },
  },
  {
    path: '/warehouse-type-lists',
    name: 'WarehouseType',
    component: () => import('../../views/inventory/setup/WarehouseTypeList.vue'),
    meta: {
      title: 'Warehouse Type List - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'user-list',
    },
  },
  {
    path: '/warehouse-lists',
    name: 'Warehouse',
    component: () => import('../../views/inventory/setup/WarehouseList.vue'),
    meta: {
      title: 'Warehouse List - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'user-list',
    },
  },
    {
    path: '/location-lists',
    name: 'Location',
    component: () => import('../../views/inventory/setup/LocationList.vue'),
    meta: {
      title: 'Location List - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'user-list',
    },
  },
  // add more inventory pages here...
]
