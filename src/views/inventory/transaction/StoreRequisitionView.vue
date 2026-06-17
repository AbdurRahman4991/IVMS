<template>
  <TransactionReadOnlyView :config="config" />
</template>

<script setup>
import TransactionReadOnlyView from './TransactionReadOnlyView.vue'
import { useStoreRequisitionStore } from '@/stores/inventory/transaction/storeRequisitionStore'
import { ElMessage } from 'element-plus'
import { showApiError } from '@/utils/errorHandler'

const store = useStoreRequisitionStore()

const statusText = (value) => {
  if ([1, '1', 'Partial', 'partial'].includes(value)) return 'Partial'
  if ([0, '0', 'Open', 'open'].includes(value)) return 'Open'
  if ([2, '2', 'Closed', 'Close', 'closed', 'close'].includes(value)) return 'Closed'
  if ([3, '3', 'Cancelled', 'Canceled', 'cancelled', 'canceled'].includes(value)) return 'Canceled'
  return value || 'Open'
}

const approvalText = (value) => [true, 'true', 'True', 1, '1', 'Approved', 'approved'].includes(value) ? 'Approved' : 'Pending'
const cancelledText = (value) => [true, 'true', 'True', 1, '1', 'Yes', 'yes'].includes(value) ? 'Yes' : 'No'

const config = {
  pageClass: 'store-requisition-view',
  title: 'Store Requisition View',
  shortTitle: 'Store Requisition',
  subtitle: 'Inventory Request',
  permission: 'storeRequisitionToolStripMenuItem',
  approvalType: 'SR',
  listPath: '/store-requisition-lists',
  backButtonText: 'Back',
  backButtonTooltip: 'Back to List',
  editPath: '/store-requisition-edit',
  fetchRecord: (id) => store.fetchStoreRequisition(id),
  closeDocument: (id, closeReason) => store.closeStoreRequisition(id, closeReason),
  onPrint: async (id) => {
    const blob = await store.downloadSRPdf(id)
    const url = URL.createObjectURL(blob)
    window.open(url, '_blank')
  },
  referenceTypeText: 'Store Requisition',
  detailKeys: ['details', 'Details', 'items', 'Items', 'storeRequisitionDetails', 'StoreRequisitionDetails'],
  cancelledKeys: ['isCancelled', 'IsCancelled', 'isCanceled', 'IsCanceled', 'isCancel', 'IsCancel', 'is_canceled', 'is_cancelled'],
  remarksKeys: ['remarks', 'Remarks'],
  masterFields: [
    { label: 'Requisition No', keys: ['sr_no', 'srNo', 'refNo', 'RefNo', 'transNo'], class: 'font-bold text-blue-700' },
    { label: 'Date', keys: ['date', 'requisitionDate', 'RequisitionDate'], type: 'date' },
    { label: 'Department', keys: ['departmentName', 'DepartmentName', 'department_name', 'hrmCompanyDepartmentId', 'departmentId'] },
    { label: 'Pref. Delivery', keys: ['preferred_delivery_date', 'preferredDeliveryDate', 'prefferedDate', 'PrefferedDate'], type: 'date' },
    { label: 'Project', keys: ['projectName', 'ProjectName', 'project_name', 'cmnProjectSegmentId', 'projectId'] },
    { label: 'Cost Center', keys: ['costCenterName', 'CostCenterName', 'cost_center_name', 'anfCostCenterId'] },
    { label: 'Status', keys: ['status', 'Status'], map: statusText, class: 'font-bold' },
    { label: 'Cancelled', keys: ['isCancelled', 'IsCancelled', 'is_cancelled'], map: cancelledText, class: 'font-bold' },
    { label: 'Approval', keys: ['approvalStatus', 'ApprovalStatus', 'isApproved', 'IsApproved'], map: approvalText },
    { label: 'Requisitor', keys: ['requisitorName', 'RequisitorName', 'requisitor', 'Requisitor'] },
  ],
  detailColumns: [
    { label: 'Code', keys: ['code', 'itemCode', 'ItemCode'], class: 'w-[90px]', cellClass: 'font-bold text-blue-700' },
    { 
      label: 'Item Name', 
      html: true,
      value: (row) => {
        const name = row.item_name || row.itemName || row.ItemName || row.invItemName || '';
        const refNo = row.referenceNo || row.ReferenceNo || row.referenceRefNo || row.refNo || row.RefNo || '';
        if (refNo) {
          return `<div>${name}</div><div class="text-[9px] text-red-600 font-black tracking-widest uppercase mt-0.5">REF: ${refNo}</div>`;
        }
        return name;
      }
    },
    { label: 'Unit', keys: ['unit_name', 'unitName', 'UnitName'], class: 'w-[70px] text-center', cellClass: 'text-center' },
    { label: 'Quantity', keys: ['quantity', 'Quantity', 'reqQuantity'], type: 'number', digits: 2, class: 'w-[90px] text-right', cellClass: 'text-right' },
    { label: 'Current Stock', keys: ['currentStock', 'CurrentStock', 'current_stock'], type: 'number', digits: 2, class: 'w-[105px] text-right', cellClass: 'text-right' },
    { label: 'Disburse Qty', keys: ['disburseQty', 'DisburseQty', 'disburse_qty'], type: 'number', digits: 2, class: 'w-[105px] text-right', cellClass: 'text-right' },
    { label: 'Open Qty', keys: ['openQty', 'OpenQty', 'open_qty', 'open_quantity'], type: 'number', digits: 2, class: 'w-[90px] text-right', cellClass: 'text-right' },
    { label: 'Close Qty', keys: ['closeQty', 'CloseQty', 'close_qty', 'close_quantity'], type: 'number', digits: 2, class: 'w-[90px] text-right', cellClass: 'text-right' },
    { label: 'Warehouse', keys: ['warehouse_name', 'warehouseName', 'WarehouseName'] },
    { label: 'Rack', keys: ['rack_name', 'rackName', 'RackName'] },
    { label: 'Specification', keys: ['specification', 'Specification'] },
    { label: 'Remarks', keys: ['item_remarks', 'itemRemarks', 'remarks', 'Remarks'] },
    { label: 'Rejected By', keys: ['rejectedBy', 'RejectedBy', 'rejected_by'] },
    { label: 'Reject Date', keys: ['rejectDate', 'RejectDate', 'rejected_date'], type: 'date' },
    { label: 'Reject Remarks', keys: ['rejectRemarks', 'RejectRemarks', 'rejected_remarks'] },
  ],
}
</script>
