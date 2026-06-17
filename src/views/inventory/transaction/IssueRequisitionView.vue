<template>
  <TransactionReadOnlyView :config="config" />
</template>

<script setup>
import TransactionReadOnlyView from './TransactionReadOnlyView.vue'
import { useIRStore } from '@/stores/inventory/transaction/irStore'

const store = useIRStore()

const statusText = (value) => {
  if ([1, '1', 'Partial', 'partial'].includes(value)) return 'Partial'
  if ([0, '0', 'Open', 'open'].includes(value)) return 'Open'
  if ([2, '2', 'Closed', 'Close', 'closed', 'close'].includes(value)) return 'Closed'
  if ([3, '3', 'Cancelled', 'Canceled', 'cancelled', 'canceled'].includes(value)) return 'Canceled'
  return value || 'Open'
}

const approvalText = (value) => [true, 'true', 'True', 1, '1', 'Approved', 'approved', 'Verified'].includes(value) ? 'Approved' : 'Pending'
const cancelledText = (value) => [true, 'true', 'True', 1, '1', 'Yes', 'yes'].includes(value) ? 'Yes' : 'No'

const config = {
  pageClass: 'issue-requisition-view',
  title: 'Issue Requisition View',
  shortTitle: 'Issue Requisition',
  subtitle: 'Aman Group Inventory System',
  permission: 'issueToolStripMenuItem',
  approvalType: 'Issue',
  listPath: '/issue-requisition-lists',
  editPath: '/issue-requisition-edit',
  fetchRecord: (id) => store.fetchIR(id),
  closeDocument: (id, closeReason) => store.closeIR(id, closeReason),
  onPrint: async (id) => {
    const blob = await store.downloadIRPdf(id)
    const url = URL.createObjectURL(blob)
    window.open(url, '_blank')
  },
  referenceTypeText: 'Store Requisition',
  detailKeys: ['details', 'Details', 'items', 'Items', 'issueDetails', 'IssueDetails'],
  cancelledKeys: ['isCancelled', 'IsCancelled', 'isCanceled', 'IsCanceled', 'isCancel', 'IsCancel', 'is_canceled', 'is_cancelled'],
  remarksKeys: ['remarks', 'Remarks', 'reason'],
  masterFields: [
    { label: 'Issue Ref No', keys: ['ir_no', 'irNo', 'issueNo', 'refNo', 'RefNo', 'transNo'], class: 'font-bold text-blue-700' },
    { label: 'Issue Date', keys: ['date', 'issueDate', 'IssueDate'], type: 'date' },
    { label: 'Department', keys: ['departmentName', 'DepartmentName', 'department_name', 'departmentId'] },
    { label: 'Project', keys: ['projectName', 'ProjectName', 'project_name', 'projectId'] },
    { label: 'Cost Center', keys: ['costCenterName', 'CostCenterName', 'cost_center_name', 'costCenterId'] },
    { label: 'Reason', keys: ['reason', 'Reason', 'remarks'] },
    { label: 'Status', keys: ['status', 'Status'], map: statusText, class: 'font-bold' },
    { label: 'Cancelled', keys: ['isCancelled', 'IsCancelled', 'is_cancelled'], map: cancelledText, class: 'font-bold' },
    { label: 'Approval', keys: ['approvalStatus', 'ApprovalStatus', 'approval_status', 'isApproved'], map: approvalText },
    { label: 'Ref Type', keys: ['ref_type', 'refType', 'referenceType'] },
  ],
  detailColumns: [
    { label: 'Code', keys: ['code', 'itemCode', 'ItemCode'], class: 'w-[90px]', cellClass: 'font-bold text-blue-700' },
    { 
      label: 'Item Name', 
      html: true,
      value: (row) => {
        const name = row.item_name || row.itemName || row.ItemName || row.invItemName || '';
        const refNo = row.srRefNo || row.SrRefNo || row.referenceNo || row.ReferenceNo || row.referenceRefNo || row.srNo || row.SrNo || row.refNo || row.RefNo || row.transNo || row.TransNo || '';
        if (refNo) {
          return `<div>${name}</div><div class="text-[9px] text-red-600 font-black tracking-widest uppercase mt-0.5">REF: ${refNo}</div>`;
        }
        return name;
      }
    },
    { label: 'Unit', keys: ['unit_name', 'unitName', 'UnitName'], class: 'w-[70px] text-center', cellClass: 'text-center' },
    { label: 'Quantity', keys: ['quantity', 'Quantity', 'issueQuantity', 'issuedQuantity'], type: 'number', digits: 2, class: 'w-[90px] text-right', cellClass: 'text-right' },
    { label: 'Disburse Qty', keys: ['disburseQty', 'DisburseQty', 'disburse_qty', 'issuedQty', 'IssuedQty', 'issued_qty'], type: 'number', digits: 2, class: 'w-[105px] text-right', cellClass: 'text-right' },
    { label: 'Open Qty', keys: ['openQty', 'OpenQty', 'open_qty', 'pending_qty', 'pendingQty'], type: 'number', digits: 2, class: 'w-[90px] text-right', cellClass: 'text-right' },
    { label: 'Close Qty', keys: ['closeQty', 'CloseQty', 'close_qty', 'close_quantity'], type: 'number', digits: 2, class: 'w-[90px] text-right', cellClass: 'text-right' },
    { label: 'Warehouse', keys: ['warehouse_name', 'warehouseName', 'wareHouseName', 'WarehouseName'] },
    { label: 'Rack', keys: ['rack_name', 'rackName', 'RackName'] },
    { label: 'Remarks', keys: ['item_remarks', 'itemRemarks', 'remarks', 'Remarks'] },
    { label: 'Rejected By', keys: ['rejectedBy', 'RejectedBy', 'rejected_by'] },
    { label: 'Reject Date', keys: ['rejectDate', 'RejectDate', 'rejected_date'], type: 'date' },
    { label: 'Reject Remarks', keys: ['rejectRemarks', 'RejectRemarks', 'rejected_remarks'] },
  ],
}
</script>
