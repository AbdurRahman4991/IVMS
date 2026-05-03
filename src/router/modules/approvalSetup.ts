// src/router/modules/approvalSetup.ts
export default [
  {
    path: '/approval-setup/inbox',
    name: 'ApprovalInbox',
    component: () => import('@/views/approval/Inbox.vue'),
    meta: { title: 'Approval Inbox - Aman Group Ltd.', requiresAuth: true, permission: 'approvalToolStripMenuItem', action: 'readOnly' },
  },
  {
    path: '/approval-setup/requests/:id',
    name: 'ApprovalDetails',
    component: () => import('@/views/approval/Details.vue'),
    meta: { title: 'Approval Details - Aman Group Ltd.', requiresAuth: true, permission: 'approvalToolStripMenuItem', action: 'readOnly' },
  },
]
