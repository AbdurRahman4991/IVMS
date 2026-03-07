export default [
  {
    path: '/purchase-requisition-lists',
    name: 'purchaseRequisitionList',
    component: () => import('../../views/inventory/transaction/PurchaseRequisitionList.vue'),
    meta: {
      title: 'PR List - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'user-list',
    },
  },
  {
    path: '/purchase-order-lists',
    name: 'purchaseOrderList',
    component: () => import('../../views/inventory/transaction/PurchaseOrderList.vue'),
    meta: {
      title: 'PO List - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'user-list',
    },
  },
  {
    path: '/purchase-order-create',
    name: 'purchaseOrderCreate',
    component: () => import('../../views/inventory/transaction/PurchaseOrderForm.vue'),
    meta: {
      title: 'Create PO - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'user-list',
    },
  },
  {
    path: '/purchase-order-edit/:id',
    name: 'purchaseOrderEdit',
    component: () => import('../../views/inventory/transaction/PurchaseOrderForm.vue'),
    meta: {
      title: 'Edit PO - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'user-list',
    },
  },
  {
    path: '/purchase-order-view/:id',
    name: 'purchaseOrderView',
    component: () => import('../../views/inventory/transaction/PurchaseOrderView.vue'),
    meta: {
      title: 'View PO - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'user-list',
    },
  },
  {
    path: '/material-received-lists',
    name: 'materialReceivedList',
    component: () => import('../../views/inventory/transaction/MaterialReceivedList.vue'),
    meta: { title: 'MRR List - Aman Group Ltd.', requiresAuth: true, permission: 'user-list' },
  },
  {
    path: '/material-received-create',
    name: 'materialReceivedCreate',
    component: () => import('../../views/inventory/transaction/MaterialReceivedForm.vue'),
    meta: { title: 'Create MRR - Aman Group Ltd.', requiresAuth: true, permission: 'user-list' },
  },
  {
    path: '/material-received-edit/:id',
    name: 'materialReceivedEdit',
    component: () => import('../../views/inventory/transaction/MaterialReceivedForm.vue'),
    meta: { title: 'Edit MRR - Aman Group Ltd.', requiresAuth: true, permission: 'user-list' },
  },
  {
    path: '/material-received-view/:id',
    name: 'materialReceivedView',
    component: () => import('../../views/inventory/transaction/MaterialReceivedView.vue'),
    meta: { title: 'View MRR - Aman Group Ltd.', requiresAuth: true, permission: 'user-list' },
  },
  {
    path: '/quality-certificate-lists',
    name: 'qualityCertificateList',
    component: () => import('../../views/inventory/transaction/QualityCertificateList.vue'),
    meta: { title: 'QC List - Aman Group Ltd.', requiresAuth: true, permission: 'user-list' },
  },
  {
    path: '/quality-certificate-create',
    name: 'qualityCertificateCreate',
    component: () => import('../../views/inventory/transaction/QualityCertificateForm.vue'),
    meta: { title: 'Create QC - Aman Group Ltd.', requiresAuth: true, permission: 'user-list' },
  },
  {
    path: '/quality-certificate-edit/:id',
    name: 'qualityCertificateEdit',
    component: () => import('../../views/inventory/transaction/QualityCertificateForm.vue'),
    meta: { title: 'Edit QC - Aman Group Ltd.', requiresAuth: true, permission: 'user-list' },
  },
  {
    path: '/quality-certificate-view/:id',
    name: 'qualityCertificateView',
    component: () => import('../../views/inventory/transaction/QualityCertificateView.vue'),
    meta: { title: 'View QC - Aman Group Ltd.', requiresAuth: true, permission: 'user-list' },
  },
  {
    path: '/store-received-lists',
    name: 'storeReceivedList',
    component: () => import('../../views/inventory/transaction/StoreReceivedList.vue'),
    meta: { title: 'SR List - Aman Group Ltd.', requiresAuth: true, permission: 'user-list' },
  },
  {
    path: '/store-received-create',
    name: 'storeReceivedCreate',
    component: () => import('../../views/inventory/transaction/StoreReceivedForm.vue'),
    meta: { title: 'Create SR - Aman Group Ltd.', requiresAuth: true, permission: 'user-list' },
  },
  {
    path: '/store-received-edit/:id',
    name: 'storeReceivedEdit',
    component: () => import('../../views/inventory/transaction/StoreReceivedForm.vue'),
    meta: { title: 'Edit SR - Aman Group Ltd.', requiresAuth: true, permission: 'user-list' },
  },
  {
    path: '/store-received-view/:id',
    name: 'storeReceivedView',
    component: () => import('../../views/inventory/transaction/StoreReceivedView.vue'),
    meta: { title: 'View SR - Aman Group Ltd.', requiresAuth: true, permission: 'user-list' },
  },
  {
    path: '/purchase-requisition-create',
    name: 'purchaseRequisitionCreate',
    component: () => import('../../views/inventory/transaction/PurchaseRequisitionForm.vue'),
    meta: {
      title: 'Create PR - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'user-list',
    },
  },
  {
    path: '/purchase-requisition-edit/:id',
    name: 'purchaseRequisitionEdit',
    component: () => import('../../views/inventory/transaction/PurchaseRequisitionForm.vue'),
    meta: {
      title: 'Edit PR - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'user-list',
    },
  },
  {
    path: '/purchase-requisition-view/:id',
    name: 'purchaseRequisitionView',
    component: () => import('../../views/inventory/transaction/PurchaseRequisitionView.vue'),
    meta: {
      title: 'View PR - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'user-list',
    },
  },
  {
    path: '/issue-requisition-lists',
    name: 'issueRequisitionList',
    component: () => import('../../views/inventory/transaction/IssueRequisitionList.vue'),
    meta: { title: 'IR List - Aman Group Ltd.', requiresAuth: true, permission: 'user-list' },
  },
  {
    path: '/issue-requisition-create',
    name: 'issueRequisitionCreate',
    component: () => import('../../views/inventory/transaction/IssueRequisitionForm.vue'),
    meta: { title: 'Create IR - Aman Group Ltd.', requiresAuth: true, permission: 'user-list' },
  },
  {
    path: '/issue-requisition-edit/:id',
    name: 'issueRequisitionEdit',
    component: () => import('../../views/inventory/transaction/IssueRequisitionForm.vue'),
    meta: { title: 'Edit IR - Aman Group Ltd.', requiresAuth: true, permission: 'user-list' },
  },
  {
    path: '/issue-requisition-view/:id',
    name: 'issueRequisitionView',
    component: () => import('../../views/inventory/transaction/IssueRequisitionView.vue'),
    meta: { title: 'View IR - Aman Group Ltd.', requiresAuth: true, permission: 'user-list' },
  },
  // add more inventory pages here...
];