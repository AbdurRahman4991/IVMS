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
    path: '/common-approval/dashboard',
    name: 'CommonApprovalDashboard',
    component: () => import('../../views/setup/approval/CommonApproval.vue'),
    meta: { 
      title: 'Common Approval Dashboard - Aman Group Ltd.', 
      requiresAuth: true,
      permission: 'approvalToolStripMenuItem' 
    }
  }
];
