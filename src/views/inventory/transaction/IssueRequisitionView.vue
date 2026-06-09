<template>
  <TransactionReadOnlyView :config="config" />
</template>

<script setup>
import TransactionReadOnlyView from './TransactionReadOnlyView.vue'
import { useIRStore } from '@/stores/inventory/transaction/irStore'

const store = useIRStore()

const statusText = (value) => {
  if ([1, '1', 'Open', 'open'].includes(value)) return 'Open'
  if ([2, '2', 'Closed', 'Close', 'closed', 'close'].includes(value)) return 'Close'
  if ([3, '3', 'Cancelled', 'Canceled', 'cancelled', 'canceled'].includes(value)) return 'Cancelled'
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
  onPrint: async (id) => {
    try {
      const blob = await store.downloadIRPdf(id)
      const url = URL.createObjectURL(blob)
      const safeRefNo = String(store.currentIR?.refNo || store.currentIR?.RefNo || id).replace(/[\/\\?%*:|"<>\s]/g, '-')
      const link = document.createElement('a')
      link.href = url
      link.download = `IssueRequisition_${safeRefNo}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
      ElMessage.success('PDF downloaded successfully!')
    } catch (err) {
      showApiError(err, 'Failed to download Issue Requisition PDF')
    }
  },
  referenceTypeText: 'Store Requisition',
  detailKeys: ['details', 'Details', 'items', 'Items', 'issueDetails', 'IssueDetails'],
  cancelledKeys: ['isCancelled', 'IsCancelled', 'is_cancelled'],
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
        const refNo = row.referenceNo || row.ReferenceNo || row.referenceRefNo || row.srNo || row.SrNo || row.refNo || row.RefNo || row.transNo || row.TransNo || '';
        if (refNo) {
          return `<div>${name}</div><div class="text-[9px] text-red-600 font-black tracking-widest uppercase mt-0.5">REF: ${refNo}</div>`;
        }
        return name;
      }
    },
    { label: 'Quantity', keys: ['quantity', 'Quantity', 'issueQuantity', 'issuedQuantity'], type: 'number', digits: 2, class: 'w-[90px] text-right', cellClass: 'text-right' },
    { label: 'Pending Qty', keys: ['pending_qty', 'pendingQty', 'openQty'], type: 'number', digits: 2, class: 'w-[90px] text-right', cellClass: 'text-right' },
    { label: 'Unit', keys: ['unit_name', 'unitName', 'UnitName'], class: 'w-[70px] text-center', cellClass: 'text-center' },
    { label: 'Warehouse', keys: ['warehouse_name', 'warehouseName', 'wareHouseName', 'WarehouseName'] },
    { label: 'Rack', keys: ['rack_name', 'rackName', 'RackName'] },
    { label: 'Reference ID', keys: ['referenceId', 'ReferenceId', 'srId', 'invStoreRequisitionId'], class: 'w-[90px] text-right', cellClass: 'text-right' },
    { label: 'Ref Detail ID', keys: ['referenceDetailId', 'ReferenceDetailId', 'srDetailId'], class: 'w-[100px] text-right', cellClass: 'text-right' },
    { label: 'Remarks', keys: ['item_remarks', 'itemRemarks', 'remarks', 'Remarks'] },
    { label: 'Rejected By', keys: ['rejectedBy', 'RejectedBy', 'rejected_by'] },
    { label: 'Reject Date', keys: ['rejectDate', 'RejectDate', 'rejected_date'], type: 'date' },
    { label: 'Reject Remarks', keys: ['rejectRemarks', 'RejectRemarks', 'rejected_remarks'] },
  ],
}
</script>
