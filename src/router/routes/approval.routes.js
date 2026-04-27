export default [
  {
    path: '/approvals/dashboard',
    name: 'ApprovalDashboard',
    component: () => import('../../views/approval/ApprovalDashboard.vue'),
    meta: { 
      title: 'Approval Dashboard - Aman Group Ltd.', 
      requiresAuth: true,
      permission: 'approvalToolStripMenuItem' 
    }
  },
  {
    path: '/approvals/pending',
    name: 'ApprovalPendingList',
    component: () => import('../../views/approval/ApprovalPendingList.vue'),
    meta: { 
      title: 'Pending Approvals - Aman Group Ltd.', 
      requiresAuth: true,
      permission: 'approvalToolStripMenuItem' 
    }
  },
  {
    path: '/common-approval/dashboard',
    name: 'CommonApprovalDashboard',
    component: () => import('../../views/approval/CommonApprovalDashboard.vue'),
    meta: { 
      title: 'Common Approval Dashboard - Aman Group Ltd.', 
      requiresAuth: true,
      permission: 'approvalToolStripMenuItem' 
    }
  }
];
