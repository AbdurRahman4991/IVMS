// src/router/modules/approvalSetup.ts
export default [
  {
    path: '/approval-setup/workflows',
    name: 'ApprovalWorkflows',
    component: () => import('@/views/approval/WorkflowList.vue'),
    meta: { title: 'Approval Workflows - Aman Group Ltd.', requiresAuth: true, permission: 'approvalToolStripMenuItem', action: 'readOnly' },
  },
  {
    path: '/approval-setup/workflows/create',
    name: 'CreateWorkflow',
    component: () => import('@/views/approval/WorkflowForm.vue'),
    meta: { title: 'Create Approval Workflow - Aman Group Ltd.', requiresAuth: true, permission: 'approvalToolStripMenuItem', action: 'add' },
  },
  {
    path: '/approval-setup/workflows/:id/edit',
    name: 'EditWorkflow',
    component: () => import('@/views/approval/WorkflowForm.vue'),
    meta: { title: 'Edit Approval Workflow - Aman Group Ltd.', requiresAuth: true, permission: 'approvalToolStripMenuItem', action: 'edit' },
  },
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
