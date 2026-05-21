export default [
  {
    path: '/setup-records/:entityName/:id/view',
    name: 'SetupRecordView',
    component: () => import('../../views/inventory/setup/SetupRecordView.vue'),
    meta: {
      title: 'Setup Details - Aman Group Ltd.',
      requiresAuth: true,
    },
  },
  {
    path: '/inventory-setup/:entityName/:id/view',
    name: 'InventorySetupRecordView',
    component: () => import('../../views/inventory/setup/SetupRecordView.vue'),
    meta: {
      title: 'Inventory Setup Details - Aman Group Ltd.',
      requiresAuth: true,
    },
  },
  {
    path: '/approval-list',
    name: 'approvalList',
    component: () => import('../../views/user/setup/ApprovalMatrixList.vue'),
    meta: {
      title: 'Approval List - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'approvalToolStripMenuItem',
      action: 'readOnly'
    },
  },
  {
    path: '/setup/approval/approval-processes',
    name: 'ApprovalProcessList',
    component: () => import('../../views/setup/approval/ApprovalProcessList.vue'),
    meta: {
      title: 'Approval Processes - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'approvalToolStripMenuItem',
      action: 'readOnly'
    },
  },
  {
    path: '/company-group-list',
    name: 'companyGroupList',
    component: () => import('../../views/user/setup/CompanyGroupList.vue'),
    meta: {
      title: 'Company Group List - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'groupToolStripMenuItem',
      action: 'readOnly'
    },
  },
  {
    path: '/company-lists',
    name: 'companyList',
    component: () => import('../../views/user/setup/CompanyList.vue'),
    meta: {
      title: 'Company List - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'companyToolStripMenuItem',
      action: 'readOnly'
    },
  },
  {
    path: '/user-company-mapping',
    name: 'UserCompanyMapping',
    component: () => import('../../views/user/setup/UserCompanyMappingList.vue'),
    meta: {
      title: 'User-Company Mapping - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'userAccountToolStripMenuItem',
      action: 'readOnly'
    },
  },
  {
    path: '/department-company-mapping',
    name: 'DepartmentCompanyMapping',
    component: () => import('../../views/user/setup/CompanyDepartmentMappingList.vue'),
    meta: {
      title: 'Department-Company Mapping - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'companyDepartmentToolStripMenuItem',
      action: 'readOnly'
    },
  },
  {
    path: '/department-lists',
    name: 'DepartmentList',
    component: () => import('../../views/user/setup/DepartmentList.vue'),
    meta: {
      title: 'Departemnt List - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'departmentToolStripMenuItem',
      action: 'readOnly'
    },
  },
  {
    path: '/warehouse-type-lists',
    name: 'WarehouseType',
    component: () => import('../../views/inventory/setup/WarehouseTypeList.vue'),
    meta: {
      title: 'Warehouse Type List - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'warehouseTypeToolStripMenuItem',
      action: 'readOnly'
    },
  },
  {
    path: '/warehouse-lists',
    name: 'Warehouse',
    component: () => import('../../views/inventory/setup/WarehouseList.vue'),
    meta: {
      title: 'Warehouse List - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'warehouseToolStripMenuItem',
      action: 'readOnly'
    },
  },
  {
    path: '/location-lists',
    name: 'Location',
    component: () => import('../../views/inventory/setup/LocationList.vue'),
    meta: {
      title: 'Location List - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'locationToolStripMenuItem',
      action: 'readOnly'
    },
  },
  {
    path: '/rack-lists',
    name: 'Rack',
    component: () => import('../../views/inventory/setup/RackList.vue'),
    meta: {
      title: 'Rack List - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'rackToolStripMenuItem',
      action: 'readOnly'
    },
  },
  {
    path: '/rack-type-lists',
    name: 'RackType',
    component: () => import('../../views/inventory/setup/RackTypeList.vue'),
    meta: {
      title: 'Rack Type List - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'rackTypeToolStripMenuItem',
      action: 'readOnly'
    },
  },
  {
    path: '/financial-lists',
    name: 'Financial',
    component: () => import('../../views/inventory/setup/FinancialYearList.vue'),
    meta: {
      title: 'Financial year List - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'financialYearToolStripMenuItem',
      action: 'readOnly'
    },
  },
  {
    path: '/supplier-lists',
    name: 'Supplier',
    component: () => import('../../views/inventory/setup/SupplierList.vue'),
    meta: {
      title: 'Supplier List - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'supplierToolStripMenuItem',
      action: 'readOnly'
    },
  },
  {
    path: '/item-group-lists',
    name: 'ItemGroup',
    component: () => import('../../views/inventory/setup/ItemGroupList.vue'),
    meta: {
      title: 'Item Group List - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'itemMasterToolStripMenuItem',
      action: 'readOnly'
    },
  },
  {
    path: '/item-unit-lists',
    name: 'unit-of-measurement',
    component: () => import('../../views/inventory/setup/ItemUnitList.vue'),
    meta: {
      title: 'unit-of-measurement- Aman Group Ltd.',
      requiresAuth: true,
      permission: 'unitOfMeasurementToolStripMenuItem',
      action: 'readOnly'
    },
  },
  {
    path: '/currency-lists',
    name: 'Currency',
    component: () => import('../../views/inventory/setup/CurrencyList.vue'),
    meta: {
      title: 'Currency - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'curToolStripMenuItem',
      action: 'readOnly'
    },
  },
  {
    path: '/item-lists',
    name: 'Item',
    component: () => import('../../views/inventory/setup/ItemList.vue'),
    meta: {
      title: 'Item List - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'itemToolStripMenuItem',
      action: 'readOnly'
    },
  },
  {
    path: '/item-create',
    name: 'ItemCreate',
    component: () => import('../../views/inventory/setup/ItemCreate.vue'),
    meta: {
      title: 'Add New Item - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'itemToolStripMenuItem',
      action: 'add'
    },
  },
  {
    path: '/item-category-lists',
    name: 'ItemCategory',
    component: () => import('../../views/inventory/setup/ItemCategoryList.vue'),
    meta: {
      title: 'Item category List - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'itemMasterToolStripMenuItem',
      action: 'readOnly'
    },
  },
  {
    path: '/brand-lists',
    name: 'brand',
    component: () => import('../../views/inventory/setup/BrandList.vue'),
    meta: {
      title: 'Brand List - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'styleDetailToolStripMenuItem',
      action: 'readOnly'
    },
  },
  {
    path: '/color-lists',
    name: 'color',
    component: () => import('../../views/inventory/setup/ColorList.vue'),
    meta: {
      title: 'Color List - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'styleDetailToolStripMenuItem',
      action: 'readOnly'
    },
  },
  {
    path: '/grade-lists',
    name: 'grade',
    component: () => import('../../views/inventory/setup/GradeList.vue'),
    meta: {
      title: 'Grade List - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'styleDetailToolStripMenuItem',
      action: 'readOnly'
    },
  },
  {
    path: '/model-lists',
    name: 'model',
    component: () => import('../../views/inventory/setup/ModelList.vue'),
    meta: {
      title: 'Model List - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'styleDetailToolStripMenuItem',
      action: 'readOnly'
    },
  },
  {
    path: '/vehical-lists',
    name: 'vehical',
    component: () => import('../../views/inventory/setup/VehicalList.vue'),
    meta: {
      title: 'Vehical List - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'styleDetailToolStripMenuItem',
      action: 'readOnly'
    },
  },
  {
    path: '/origin-lists',
    name: 'origin',
    component: () => import('../../views/inventory/setup/OriginList.vue'),
    meta: {
      title: 'Origin List - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'styleDetailToolStripMenuItem',
      action: 'readOnly'
    },
  },
  {
    path: '/size-lists',
    name: 'size',
    component: () => import('../../views/inventory/setup/SizeList.vue'),
    meta: {
      title: 'Size List - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'styleDetailToolStripMenuItem',
      action: 'readOnly'
    },
  },
  {
    path: '/style-lists',
    name: 'style',
    component: () => import('../../views/inventory/setup/StyleList.vue'),
    meta: {
      title: 'Style List - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'styleDetailToolStripMenuItem',
      action: 'readOnly'
    },
  },
   {
    path: '/term-condition-lists',
    name: 'terms',
    component: () => import('../../views/inventory/setup/TermConditionList.vue'),
    meta: {
      title: 'Terms & Condition - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'styleDetailToolStripMenuItem',
    },
  },
  {
    path: '/smodule-lists',
    name: 'SModules',
    component: () => import('../../views/user/setup/SModuleList.vue'),
    meta: {
      title: 'S-Module List - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'styleDetailToolStripMenuItem',
    },
  },
  {
    path: '/an-fcost-center-lists',
    name: 'AnFCostCenterList',
    component: () => import('../../views/inventory/setup/AnFCostCenterList.vue'),
    meta: {
      title: 'AnF Cost Center List - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'costCenterToolStripMenuItem',
    },
  },
  {
    path: '/setup/approval/process-levels',
    name: 'ApprovalProcessLevelList',
    component: () => import('../../views/setup/approval/ApprovalProcessLevelList.vue'),
    meta: {
      title: 'Approval Process Levels - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'approvalToolStripMenuItem',
    },
  },
  {
    path: '/setup/approval/stages',
    name: 'ApprovalStageList',
    component: () => import('../../views/setup/approval/ApprovalStageList.vue'),
    meta: {
      title: 'Approval Stages - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'approvalToolStripMenuItem',
    },
  },
  {
    path: '/setup/approval/unified-setup',
    name: 'ApprovalUnifiedSetup',
    component: () => import('../../views/setup/approval/ApprovalUnifiedSetup.vue'),
    meta: {
      title: 'Approval Unified Setup - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'approvalToolStripMenuItem',
    },
  },
]
