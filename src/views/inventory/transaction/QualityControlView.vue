<template>
  <TransactionReadOnlyView :config="config" />
</template>

<script setup>
import TransactionReadOnlyView from './TransactionReadOnlyView.vue'
import { useQCStore } from '@/stores/inventory/transaction/qcStore'
import { ElMessage } from 'element-plus'
import { showApiError } from '@/utils/errorHandler'

const store = useQCStore()

const firstValue = (row = {}, keys = [], fallback = '') => {
  for (const key of keys) {
    const value = row?.[key]
    if (value !== null && value !== undefined && value !== '') return value
  }
  return fallback
}

const approvalText = (value, row) => {
  const isApproved = [true, 'true', 'True', 1, '1', 'Approved', 'approved', 'Verified'].includes(row?.isApproved || row?.IsApproved || row?.approvalStatus || row?.ApprovalStatus || row?.approval_status || value)
  return isApproved ? 'Approved' : 'Pending'
}
const cancelledText = (value) => [true, 'true', 'True', 1, '1', 'Yes', 'yes'].includes(value) ? 'Yes' : 'No'
const qcStatusText = (value) => {
  if ([0, '0', 'Open', 'open', 'Pending', 'pending'].includes(value)) return 'Open'
  if ([1, '1', 'Partial', 'partial', 'Passed', 'passed', 'Verified', 'verified', 'Approved', 'approved'].includes(value)) return 'Partial'
  if ([2, '2', 'Closed', 'Close', 'closed', 'close', 'Failed', 'failed', 'Rejected', 'rejected'].includes(value)) return 'Closed'
  if ([3, '3', 'Canceled', 'Cancelled', 'canceled', 'cancelled'].includes(value)) return 'Canceled'
  return value || 'Open'
}
const qcStatusValue = (row = {}) => {
  const title = firstValue(row, ['qc_status_title', 'qcStatusTitle', 'QcStatusTitle', 'status_title', 'statusTitle', 'StatusTitle'])
  if (title && Number.isNaN(Number(title))) return title
  return firstValue(row, ['qcstatus', 'Qcstatus', 'qcStatus', 'QcStatus', 'qcStatusId', 'QcStatusId', 'qcstatusId', 'QcstatusId', 'status', 'Status'], title)
}

const config = {
  pageClass: 'qc-view',
  title: 'Quality Control View',
  shortTitle: 'QC',
  subtitle: 'Aman Group Inventory System',
  permission: 'qualityControlToolStripMenuItem',
  approvalType: 'QC',
  listPath: '/quality-control-lists',
  editPath: '/quality-control-edit',
  fetchRecord: (id) => store.fetchQC(id),
  closeDocument: (id, closeReason) => store.closeQC(id, closeReason),
  onPrint: async (id) => {
    const blob = await store.downloadQCPdf(id)
    const url = URL.createObjectURL(blob)
    window.open(url, '_blank')
  },
  referenceTypeText: 'Material Received',
  detailKeys: ['details', 'Details', 'items', 'Items', 'qualityControlDetails', 'QualityControlDetails'],
  closeStatusKeys: ['qcstatus', 'Qcstatus', 'qcStatus', 'QcStatus', 'status', 'Status'],
  cancelledKeys: ['isCancelled', 'IsCancelled', 'isCanceled', 'IsCanceled', 'isCancel', 'IsCancel', 'is_canceled', 'is_cancelled'],
  openQtyKeys: ['openQty', 'OpenQty', 'pendingQty', 'PendingQty', 'remainingQty', 'RemainingQty'],
  remarksKeys: ['remarks', 'Remarks', 'approvedRemarks'],
  masterFields: [
    { label: 'QC Ref No', keys: ['qc_no', 'qcNo', 'refNo', 'RefNo', 'transNo'], class: 'font-bold text-blue-700' },
    { label: 'QC Date', keys: ['date', 'receivedDate', 'ReceivedDate', 'transDate'], type: 'date' },
    { label: 'MRR Ref', keys: ['mrrRefNo', 'MrrRefNo', 'MRRRefNo', 'mrr_ref_no', 'mrr_no', 'mrrNo', 'MrrNo', 'invMrrNo', 'inv_mrr_no', 'referenceNo', 'ReferenceNo', 'invMrrId'] },
    { label: 'Controller', keys: ['qualityController', 'QualityController'] },
    { label: 'Gate Info', keys: ['invGateInfoId', 'InvGateInfoId'] },
    { label: 'Status', value: qcStatusValue, map: qcStatusText, class: 'font-bold' },
    { label: 'Cancelled', keys: ['isCancelled', 'IsCancelled', 'is_cancelled'], map: cancelledText, class: 'font-bold' },
    { label: 'Approval', keys: ['isApproved', 'IsApproved', 'approvalStatus', 'ApprovalStatus'], map: approvalText },
    { label: 'Approved Date', keys: ['approvedDate', 'ApprovedDate'], type: 'date' },
    { label: 'Remarks', keys: ['remarks', 'Remarks', 'approvedRemarks'] },
    { label: 'Close Reason', keys: ['closeReason', 'CloseReason'] },
  ],
  detailColumns: [
    { label: 'Code', keys: ['code', 'itemCode', 'ItemCode'], class: 'w-[90px]', cellClass: 'font-bold text-blue-700' },
    { 
      label: 'Item Name', 
      html: true,
      cellClass: 'text-blue-700 font-bold bg-blue-50/30',
      value: (row) => {
        const name = row.item_name || row.itemName || row.ItemName || row.invItemName || 'N/A';
        const refNo = row.referenceNo || row.ReferenceNo || row.referenceRefNo || row.mrrNo || row.MrrNo || row.refNo || row.RefNo || '';
        let html = name;
        if (refNo) {
          html += `<div class="text-[9px] text-orange-600 font-black tracking-widest uppercase mt-0.5">REF: ${refNo}</div>`;
        }
        return html;
      }
    },
    { label: 'Unit', keys: ['unit_name', 'unitName', 'UnitName'], class: 'w-[70px] text-center', cellClass: 'text-center' },
    { label: 'Quantity', keys: ['quantity', 'Quantity', 'acceptedQuantity', 'AcceptedQuantity', 'receivedQuantity', 'ReceivedQuantity'], type: 'number', digits: 2, class: 'w-[90px] text-right', cellClass: 'text-right' },
    { label: 'Disburse Qty', keys: ['disburseQty', 'DisburseQty', 'disburse_qty'], type: 'number', digits: 2, class: 'w-[105px] text-right', cellClass: 'text-right' },
    { label: 'Open Qty', keys: ['openQty', 'OpenQty', 'open_qty'], type: 'number', digits: 2, class: 'w-[90px] text-right', cellClass: 'text-right' },
    { label: 'Close Qty', keys: ['closeQty', 'CloseQty', 'close_qty', 'close_quantity'], type: 'number', digits: 2, class: 'w-[90px] text-right', cellClass: 'text-right' },
    { label: 'Warehouse', keys: ['warehouse_name', 'warehouseName', 'wareHouseName', 'WarehouseName'] },
    { label: 'Reason', keys: ['reason', 'reasons', 'Reasons', 'remarks'] },
    { label: 'Rejected By', keys: ['rejectedBy', 'RejectedBy', 'rejected_by'] },
    { label: 'Reject Date', keys: ['rejectDate', 'RejectDate', 'rejected_date'], type: 'date' },
    { label: 'Reject Remarks', keys: ['rejectRemarks', 'RejectRemarks', 'rejected_remarks'] },
  ],
}

</script>
