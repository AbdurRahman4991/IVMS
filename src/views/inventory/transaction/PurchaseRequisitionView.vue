<template>
  <TransactionReadOnlyView :config="config" />
</template>

<script setup>
import TransactionReadOnlyView from './TransactionReadOnlyView.vue'
import { usePRStore } from '@/stores/inventory/transaction/prStore'

const store = usePRStore()

const statusText = (value) => {
  if ([1, '1', 'Open', 'open', true].includes(value)) return 'Open'
  if ([2, '2', 'Closed', 'Close', 'closed', 'close'].includes(value)) return 'Closed'
  if ([3, '3', 'Cancelled', 'Canceled', 'cancelled', 'canceled'].includes(value)) return 'Cancelled'
  return value || 'Open'
}

const approvalText = (value) => {
  if ([true, 'true', 'True', 1, '1', 'Approved', 'approved'].includes(value)) return 'Approved'
  if ([2, '2', 'Rejected', 'rejected'].includes(value)) return 'Rejected'
  return value || 'Pending'
}

const cancelledText = (value) => [true, 'true', 'True', 1, '1', 'Yes', 'yes'].includes(value) ? 'Yes' : 'No'

const config = {
  pageClass: 'pr-view',
  title: 'Purchase Requisition View',
  shortTitle: 'PR',
  subtitle: 'Aman Group Inventory System',
  permission: 'purchaseRequisitionTSMI',
  approvalType: 'PR',
  listPath: '/purchase-requisition-lists',
  editPath: '/purchase-requisition-edit',
  fetchRecord: (id) => store.fetchPR(id),
  onPrint: async (id) => {
    const blob = await store.downloadPRPdf(id)
    const url = URL.createObjectURL(blob)
    window.open(url, '_blank')
  },
  referenceTypeText: 'Purchase Requisition',
  detailKeys: ['details', 'Details', 'items', 'Items', 'purchaseRequisitionDetails', 'PurchaseRequisitionDetails'],
  cancelledKeys: ['isCancelled', 'IsCancelled', 'is_cancelled'],
  remarksKeys: ['remarks', 'Remarks'],
  masterFields: [
    { label: 'Ref No', keys: ['pr_no', 'prNo', 'refNo', 'RefNo'], class: 'font-bold text-blue-700' },
    { label: 'Date', keys: ['date', 'requisitionDate', 'RequisitionDate'], type: 'date' },
    { label: 'Department', keys: ['department_name', 'departmentName', 'DepartmentName', 'department_id', 'departmentId'] },
    { label: 'Delivery Date', keys: ['delivery_date', 'deliveryDate', 'prefferedDate', 'PrefferedDate'], type: 'date' },
    { label: 'Project', keys: ['cmnProjectSegmentName', 'cmnProjectSegmentName', 'cmnProjectSegmentName', 'project_id', 'projectId'] },
    { label: 'Cost Center', keys: ['anfCostCenterName', 'anfCostCenterName', 'anfCostCenterName', 'anfCostCenterId'] },
    { label: 'Status', keys: ['status', 'Status'], map: statusText, class: 'font-bold' },
    { label: 'Cancelled', keys: ['isCancelled', 'IsCancelled', 'is_cancelled'], map: cancelledText, class: 'font-bold' },
    { label: 'Approval', keys: ['approval_status', 'approvalStatus', 'ApprovalStatus', 'isApproved', 'IsApproved'], map: approvalText },
    { label: 'Requisitor', keys: ['requisitorName', 'RequisitorName', 'requisitor', 'Requisitor'] },
  ],
  detailColumns: [
    { label: 'Code', keys: ['code', 'itemCode', 'ItemCode'], class: 'w-[90px]', cellClass: 'font-bold text-blue-700' },
    { label: 'Item Name', keys: ['item_name', 'itemName', 'ItemName', 'invItemName'] },
    { label: 'Quantity', keys: ['quantity', 'Quantity', 'reqQuantity'], type: 'number', digits: 2, class: 'w-[90px] text-right', cellClass: 'text-right' },
    { label: 'Open Qty', keys: ['openQty', 'OpenQty', 'open_quantity'], type: 'number', digits: 2, class: 'w-[90px] text-right', cellClass: 'text-right' },
    { label: 'Unit', keys: ['unit_name', 'unitName', 'UnitName'], class: 'w-[70px] text-center', cellClass: 'text-center' },
    { label: 'Warehouse', keys: ['wareHouseName', 'wareHouseName'], class: 'w-[120px]' },
    { label: 'Rack', keys: ['rackName', 'rackName', 'rackName'], class: 'w-[100px]' },
    { label: 'Brand/Origin', keys: ['brandOrigin', 'brandOrigin', 'brandOrigin'], class: 'w-[120px]'   },
    { label: 'Remarks', keys: ['item_remarks', 'itemRemarks', 'remarks', 'Remarks'] },
    { label: 'Rejected By', keys: ['rejectedBy', 'RejectedBy', 'rejected_by'] },
    { label: 'Reject Date', keys: ['rejectDate', 'RejectDate', 'rejected_date'], type: 'date' },
    { label: 'Reject Remarks', keys: ['rejectRemarks', 'RejectRemarks', 'rejected_remarks'] },
  ],
}
</script>
