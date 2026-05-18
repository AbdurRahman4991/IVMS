export default [
  {
    path: '/launchpad',
    name: 'inventoryLaunchpad',
    component: () => import('../../views/inventory/ModuleLaunchpad.vue'),
    meta: { title: 'Module Launchpad - Aman Group Ltd.', requiresAuth: true },
  },
  {
    path: '/procurement-summary',
    name: 'procurementSummary',
    component: () => import('../../views/inventory/ProcurementSummary.vue'),
    meta: { title: 'Procurement Summary - Aman Group Ltd.', requiresAuth: true, permission: 'tsProcurement' },
  },
  {
    path: '/purchase-requisition-lists',
    name: 'purchaseRequisitionList',
    component: () => import('../../views/inventory/transaction/PurchaseRequisitionList.vue'),
    meta: {
      title: 'PR List - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'purchaseRequisitionTSMI',
      moduleId: 'PR'
    },
  },
  {
    path: '/purchase-order-lists',
    name: 'purchaseOrderList',
    component: () => import('../../views/inventory/transaction/PurchaseOrderList.vue'),
    meta: {
      title: 'PO List - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'purchaseOrderTSMI',
      moduleId: 'PO'
    },
  },
  {
    path: '/purchase-order-create',
    name: 'purchaseOrderCreate',
    component: () => import('../../views/inventory/transaction/PurchaseOrderForm.vue'),
    meta: {
      title: 'Create PO - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'purchaseOrderTSMI',
      moduleId: 'PO',
      action: 'add'
    },
  },
  {
    path: '/purchase-order-edit/:id',
    name: 'purchaseOrderEdit',
    component: () => import('../../views/inventory/transaction/PurchaseOrderForm.vue'),
    meta: {
      title: 'Edit PO - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'purchaseOrderTSMI',
      moduleId: 'PO',
      action: 'edit'
    },
  },
  {
    path: '/purchase-order-view/:id',
    name: 'purchaseOrderView',
    component: () => import('../../views/inventory/transaction/PurchaseOrderView.vue'),
    meta: {
      title: 'View PO - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'purchaseOrderTSMI',
      moduleId: 'PO',
      action: 'readOnly'
    },
  },
  {
    path: '/material-received-lists',
    name: 'materialReceivedList',
    component: () => import('../../views/inventory/transaction/MaterialReceivedList.vue'),
    meta: { title: 'MRR List - Aman Group Ltd.', requiresAuth: true, permission: 'materialReceiveReportTSMI', moduleId: 'MMR' },
  },
  {
    path: '/material-received-create',
    name: 'materialReceivedCreate',
    component: () => import('../../views/inventory/transaction/MaterialReceivedForm.vue'),
    meta: { title: 'Create MRR - Aman Group Ltd.', requiresAuth: true, permission: 'materialReceiveReportTSMI', moduleId: 'MMR', action: 'add' },
  },
  {
    path: '/material-received-edit/:id',
    name: 'materialReceivedEdit',
    component: () => import('../../views/inventory/transaction/MaterialReceivedForm.vue'),
    meta: { title: 'Edit MRR - Aman Group Ltd.', requiresAuth: true, permission: 'materialReceiveReportTSMI', moduleId: 'MMR', action: 'edit' },
  },
  {
    path: '/material-received-view/:id',
    name: 'materialReceivedView',
    component: () => import('../../views/inventory/transaction/MaterialReceivedView.vue'),
    meta: { title: 'View MRR - Aman Group Ltd.', requiresAuth: true, permission: 'materialReceiveReportTSMI', moduleId: 'MMR', action: 'readOnly' },
  },
  {
    path: '/quality-control-lists',
    name: 'qualityControlList',
    component: () => import('../../views/inventory/transaction/QualityControlList.vue'),
    meta: { title: 'QC List - Aman Group Ltd.', requiresAuth: true, permission: 'qualityControlToolStripMenuItem' },
  },
  {
    path: '/quality-control-create',
    name: 'qualityControlCreate',
    component: () => import('../../views/inventory/transaction/QualityControlForm.vue'),
    meta: { title: 'Create QC - Aman Group Ltd.', requiresAuth: true, permission: 'qualityControlToolStripMenuItem' },
  },
  {
    path: '/quality-control-edit/:id',
    name: 'qualityControlEdit',
    component: () => import('../../views/inventory/transaction/QualityControlForm.vue'),
    meta: { title: 'Edit QC - Aman Group Ltd.', requiresAuth: true, permission: 'qualityControlToolStripMenuItem' },
  },
  {
    path: '/quality-control-view/:id',
    name: 'qualityControlView',
    component: () => import('../../views/inventory/transaction/QualityControlView.vue'),
    meta: { title: 'View QC - Aman Group Ltd.', requiresAuth: true, permission: 'qualityControlToolStripMenuItem' },
  },
  {
    path: '/store-requisition-lists',
    name: 'storeRequisitionList',
    component: () => import('../../views/inventory/transaction/StoreRequisitionList.vue'),
    meta: { title: 'Store Requisition List - Aman Group Ltd.', requiresAuth: true, permission: 'storeRequisitionToolStripMenuItem', moduleId: 'SR' },
  },
  {
    path: '/store-requisition-create',
    name: 'storeRequisitionCreate',
    component: () => import('../../views/inventory/transaction/StoreRequisitionForm.vue'),
    meta: { title: 'Create Store Requisition - Aman Group Ltd.', requiresAuth: true, permission: 'storeRequisitionToolStripMenuItem', moduleId: 'SR' },
  },
  {
    path: '/store-requisition-edit/:id',
    name: 'storeRequisitionEdit',
    component: () => import('../../views/inventory/transaction/StoreRequisitionForm.vue'),
    meta: { title: 'Edit Store Requisition - Aman Group Ltd.', requiresAuth: true, permission: 'storeRequisitionToolStripMenuItem', moduleId: 'SR' },
  },
  {
    path: '/store-requisition-view/:id',
    name: 'storeRequisitionView',
    component: () => import('../../views/inventory/transaction/StoreRequisitionView.vue'),
    meta: { title: 'View Store Requisition - Aman Group Ltd.', requiresAuth: true, permission: 'storeRequisitionToolStripMenuItem', moduleId: 'SR' },
  },
  {
    path: '/purchase-requisition-create',
    name: 'purchaseRequisitionCreate',
    component: () => import('../../views/inventory/transaction/PurchaseRequisitionForm.vue'),
    meta: {
      title: 'Create PR - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'purchaseRequisitionTSMI',
      moduleId: 'PR',
      action: 'add'
    },
  },
  {
    path: '/purchase-requisition-edit/:id',
    name: 'purchaseRequisitionEdit',
    component: () => import('../../views/inventory/transaction/PurchaseRequisitionForm.vue'),
    meta: {
      title: 'Edit PR - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'purchaseRequisitionTSMI',
      moduleId: 'PR',
      action: 'edit'
    },
  },
  {
    path: '/purchase-requisition-view/:id',
    name: 'purchaseRequisitionView',
    component: () => import('../../views/inventory/transaction/PurchaseRequisitionView.vue'),
    meta: {
      title: 'View PR - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'purchaseRequisitionTSMI',
      moduleId: 'PR',
      action: 'readOnly'
    },
  },
  {
    path: '/issue-requisition-lists',
    name: 'issueRequisitionList',
    component: () => import('../../views/inventory/transaction/IssueRequisitionList.vue'),
    meta: { title: 'IR List - Aman Group Ltd.', requiresAuth: true, permission: 'issueToolStripMenuItem', moduleId: 'IIS' },
  },
  {
    path: '/issue-requisition-create',
    name: 'issueRequisitionCreate',
    component: () => import('../../views/inventory/transaction/IssueRequisitionForm.vue'),
    meta: { title: 'Create IR - Aman Group Ltd.', requiresAuth: true, permission: 'issueToolStripMenuItem', moduleId: 'IIS' },
  },
  {
    path: '/issue-requisition-edit/:id',
    name: 'issueRequisitionEdit',
    component: () => import('../../views/inventory/transaction/IssueRequisitionForm.vue'),
    meta: { title: 'Edit IR - Aman Group Ltd.', requiresAuth: true, permission: 'issueToolStripMenuItem', moduleId: 'IIS' },
  },
  {
    path: '/issue-requisition-view/:id',
    name: 'issueRequisitionView',
    component: () => import('../../views/inventory/transaction/IssueRequisitionView.vue'),
    meta: { title: 'View IR - Aman Group Ltd.', requiresAuth: true, permission: 'issueToolStripMenuItem', moduleId: 'IIS' },
  },
  {
    path: '/approval-dashboard',
    name: 'documentApprovalDashboard',
    component: () => import('../../views/inventory/transaction/ApprovalDashboard.vue'),
    meta: { title: 'Approval Dashboard - Aman Group Ltd.', requiresAuth: true, permission: 'approvalToolStripMenuItem' },
  },
  {
    path: '/document-approvals',
    name: 'documentApproval',
    component: () => import('../../views/inventory/transaction/DocumentApproval.vue'),
    meta: { title: 'Document Approval - Aman Group Ltd.', requiresAuth: true, permission: 'approvalToolStripMenuItem' },
  },
  {
    path: '/document-cancels',
    name: 'documentCancel',
    component: () => import('../../views/inventory/transaction/DocumentCancel.vue'),
    meta: { title: 'Document Cancel - Aman Group Ltd.', requiresAuth: true, permission: 'approvalToolStripMenuItem' },
  },
  {
    path: '/theme-settings',
    name: 'themeSettings',
    component: () => import('../../views/settings/ThemeSettings.vue'),
    meta: { title: 'Theme Settings - Aman Group Ltd.', requiresAuth: true, permission: 'userInfoToolStripMenuItem' },
  },
  // add more inventory pages here...
  {
    path: '/material-received-return-lists',
    name: 'materialReceivedReturnList',
    component: () => import('../../views/inventory/transaction/MaterialReceivedReturnList.vue'),
    meta: { title: 'MRR Return List - Aman Group Ltd.', requiresAuth: true, permission: 'toolStripMenuItemReturnToParty', moduleId: 'Return' },
  },
  {
    path: '/material-received-return-create',
    name: 'materialReceivedReturnCreate',
    component: () => import('../../views/inventory/transaction/MaterialReceivedReturnForm.vue'),
    meta: { title: 'Create MRR Return - Aman Group Ltd.', requiresAuth: true, permission: 'toolStripMenuItemReturnToParty', moduleId: 'Return' },
  },
  {
    path: '/material-received-return-edit/:id',
    name: 'materialReceivedReturnEdit',
    component: () => import('../../views/inventory/transaction/MaterialReceivedReturnForm.vue'),
    meta: { title: 'Edit MRR Return - Aman Group Ltd.', requiresAuth: true, permission: 'toolStripMenuItemReturnToParty', moduleId: 'Return' },
  },
  {
    path: '/quality-control-return-lists',
    name: 'qualityControlReturnList',
    component: () => import('../../views/inventory/transaction/QualityControlReturnList.vue'),
    meta: { title: 'QC Return List - Aman Group Ltd.', requiresAuth: true, permission: 'qualityControlToolStripMenuItem', moduleId: 'Return' },
  },
  {
    path: '/quality-control-return-create',
    name: 'qualityControlReturnCreate',
    component: () => import('../../views/inventory/transaction/QualityControlReturnForm.vue'),
    meta: { title: 'Create QC Return - Aman Group Ltd.', requiresAuth: true, permission: 'qualityControlToolStripMenuItem', moduleId: 'Return' },
  },
  {
    path: '/quality-control-return-edit/:id',
    name: 'qualityControlReturnEdit',
    component: () => import('../../views/inventory/transaction/QualityControlReturnForm.vue'),
    meta: { title: 'Edit QC Return - Aman Group Ltd.', requiresAuth: true, permission: 'qualityControlToolStripMenuItem', moduleId: 'Return' },
  },
  {
    path: '/issue-return-lists',
    name: 'issueReturnList',
    component: () => import('../../views/inventory/transaction/IssueReturnList.vue'),
    meta: { title: 'Issue Return List - Aman Group Ltd.', requiresAuth: true, permission: 'returnToStoreToolStripMenuItem', moduleId: 'Return' },
  },
  {
    path: '/issue-return-create',
    name: 'issueReturnCreate',
    component: () => import('../../views/inventory/transaction/IssueReturnForm.vue'),
    meta: { title: 'Create Issue Return - Aman Group Ltd.', requiresAuth: true, permission: 'returnToStoreToolStripMenuItem', moduleId: 'Return' },
  },
  {
    path: '/issue-return-edit/:id',
    name: 'issueReturnEdit',
    component: () => import('../../views/inventory/transaction/IssueReturnForm.vue'),
    meta: { title: 'Edit Issue Return - Aman Group Ltd.', requiresAuth: true, permission: 'returnToStoreToolStripMenuItem', moduleId: 'Return' },
  },
  {
    path: '/adjustment-lists',
    name: 'adjustmentList',
    component: () => import('../../views/inventory/transaction/AdjustmentList.vue'),
    meta: { title: 'Adjustment List - Aman Group Ltd.', requiresAuth: true, permission: 'stockAdjustmentToolStripMenuItem' },
  },
  {
    path: '/adjustment-create',
    name: 'adjustmentCreate',
    component: () => import('../../views/inventory/transaction/AdjustmentForm.vue'),
    meta: { title: 'Create Adjustment - Aman Group Ltd.', requiresAuth: true, permission: 'stockAdjustmentToolStripMenuItem' },
  },
  {
    path: '/adjustment-edit/:id',
    name: 'adjustmentEdit',
    component: () => import('../../views/inventory/transaction/AdjustmentForm.vue'),
    meta: { title: 'Edit Adjustment - Aman Group Ltd.', requiresAuth: true, permission: 'stockAdjustmentToolStripMenuItem' },
  },
];
