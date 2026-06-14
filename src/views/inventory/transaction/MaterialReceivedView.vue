<template>
  <TransactionReadOnlyView :config="config" />
</template>

<script setup>
import TransactionReadOnlyView from './TransactionReadOnlyView.vue'
import { useMRRStore } from '@/stores/inventory/transaction/mrrStore'

const store = useMRRStore()

const statusText = (value) => {
  if ([1, '1', 'Partial', 'partial'].includes(value)) return 'Partial'
  if ([0, '0', 'Open', 'open'].includes(value)) return 'Open'
  if ([2, '2', 'Closed', 'Close', 'closed', 'close', 'Received', 'received'].includes(value)) return 'Closed'
  if ([3, '3', 'Cancelled', 'Canceled', 'cancelled', 'canceled'].includes(value)) return 'Cancelled'
  return value || 'Open'
}

const statusClass = (value) => {
  if ([1, '1', 'Partial', 'partial'].includes(value)) return 'bg-orange-100 text-orange-600 border border-orange-200 px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider'
  if ([0, '0', 'Open', 'open'].includes(value)) return 'bg-blue-100 text-blue-700 border border-blue-200 px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider'
  if ([2, '2', 'Closed', 'Close', 'closed', 'close', 'Received', 'received'].includes(value)) return 'bg-green-100 text-green-700 border border-green-200 px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider'
  if ([3, '3', 'Cancelled', 'Canceled', 'cancelled', 'canceled'].includes(value)) return 'bg-red-100 text-red-600 border border-red-200 px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider'
  return 'bg-blue-100 text-blue-700 border border-blue-200 px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider'
}

const approvalText = (value) => {
  const text = String(value ?? '').toLowerCase()
  if (value === 0 || value === '0' || value === false || text === 'pending') return 'Pending'
  if (value === 1 || value === '1' || text === 'partial' || text === 'partial approved') return 'Partial Approved'
  if (value === 2 || value === '2' || value === true || text === 'approved') return 'Approved'
  return value == null ? 'Pending' : String(value)
}

const approvalClass = (value) => {
  const text = String(value ?? '').toLowerCase()
  if (value === 0 || value === '0' || value === false || text === 'pending') return 'bg-orange-100 text-orange-600 border border-orange-200 px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider'
  if (value === 1 || value === '1' || text === 'partial' || text === 'partial approved') return 'bg-orange-100 text-orange-600 border border-orange-200 px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider'
  if (value === 2 || value === '2' || value === true || text === 'approved') return 'bg-green-100 text-green-700 border border-green-200 px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider'
  return 'bg-orange-100 text-orange-600 border border-orange-200 px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider'
}

const cancelledText = (value) => [true, 'true', 'True', 1, '1', 'Yes', 'yes'].includes(value) ? 'Yes' : 'No'

const config = {
  pageClass: 'mrr-view',
  title: 'Material Received Report (MRR) View',
  shortTitle: 'MRR',
  subtitle: 'Aman Group Inventory System',
  permission: 'materialReceiveReportTSMI',
  approvalType: 'MRR',
  listPath: '/material-received-lists',
  editPath: '/material-received-edit',
  fetchRecord: (id) => store.fetchMRR(id),
  closeDocument: (id, closeReason) => store.closeMRR(id, closeReason),
  closeStatusKeys: ['mrrstatusId', 'MrrstatusId', 'mrrStatusId', 'MrrStatusId', 'status', 'Status'],
  referenceTypeText: 'Purchase Order',
  detailKeys: ['details', 'Details', 'items', 'Items', 'mrrDetails', 'MrrDetails'],
  cancelledKeys: ['isCancelled', 'IsCancelled', 'is_canceled', 'is_cancelled'],
  remarksKeys: ['remarks', 'Remarks'],
  onPrint: async (id) => {
    const blob = await store.downloadMRRPdf(id)
    const url = URL.createObjectURL(blob)
    window.open(url, '_blank')
  },
  masterFields: [
    { label: 'MRR Ref No', keys: ['mrr_no', 'mrrNo', 'refNo', 'RefNo', 'transNo'], class: 'font-bold text-blue-700' },
    { label: 'MRR Date', keys: ['date', 'receivedDate', 'ReceivedDate'], type: 'date' },
    { label: 'Supplier', keys: ['supplier_name', 'supplierName', 'SupplierName', 'partyName', 'invSupplierId'] },
    { label: 'Challan No', keys: ['challan_no', 'challanNo', 'ChallanNo'] },
    { label: 'Challan Date', keys: ['challan_date', 'challanDate', 'ChallanDate'], type: 'date' },
    { label: 'Gate Pass No', keys: ['gate_pass_no', 'gatePassNo', 'GatePassNo'] },
    { label: 'Gate Pass Date', keys: ['gate_pass_date', 'gatePassDate', 'GatePassDate'], type: 'date' },
    { label: 'Status', keys: ['status', 'Status', 'mrrstatusId'], map: statusText, badgeClass: statusClass },
    { label: 'Cancelled', keys: ['isCancelled', 'IsCancelled', 'is_cancelled'], map: cancelledText, class: 'font-bold' },
    { label: 'Approval', keys: ['approvalStatus', 'ApprovalStatus', 'approval_status', 'isApproved', 'IsApproved'], map: approvalText, badgeClass: approvalClass },
    { label: 'Cost Center', keys: ['cost_center_name', 'costCenterName', 'anfCostCenterId'] },
  ],
  detailColumns: [
    { label: 'Code', keys: ['code', 'itemCode', 'ItemCode'], class: 'w-[90px]', cellClass: 'font-bold text-blue-700' },
    { 
      label: 'Item Name', 
      html: true,
      value: (row) => {
        const name = row.item_name || row.itemName || row.ItemName || row.invItemName || '';
        const refNo = row.referenceNo || row.ReferenceNo || row.referenceRefNo || row.poNo || row.PoNo || row.prNo || row.PrNo || '';
        if (refNo) {
          return `<div>${name}</div><div class="text-[9px] text-red-600 font-black tracking-widest uppercase mt-0.5">REF: ${refNo}</div>`;
        }
        return name;
      }
    },
    { label: 'Quantity', keys: ['quantity', 'Quantity', 'receivedQuantity'], type: 'number', digits: 2, class: 'w-[90px] text-right', cellClass: 'text-right' },
    { label: 'Disburse Qty', keys: ['disburseQty', 'DisburseQty', 'disburse_qty', 'receivedQty', 'ReceivedQty', 'received_qty'], type: 'number', digits: 2, class: 'w-[105px] text-right', cellClass: 'text-right' },
    { label: 'Open Qty', keys: ['openQty', 'OpenQty', 'open_qty'], type: 'number', digits: 2, class: 'w-[90px] text-right', cellClass: 'text-right' },
    { label: 'Close Qty', keys: ['closeQty', 'CloseQty', 'close_qty', 'close_quantity'], type: 'number', digits: 2, class: 'w-[90px] text-right', cellClass: 'text-right' },
    { label: 'Unit', keys: ['unit_name', 'unitName', 'UnitName'], class: 'w-[70px] text-center', cellClass: 'text-center' },
    { label: 'Warehouse', keys: ['warehouse_name', 'warehouseName', 'wareHouseName', 'WarehouseName'] },
    { label: 'Rack', keys: ['rack_name', 'rackName', 'RackName'] },
    { label: 'Remarks', keys: ['item_remarks', 'itemRemarks', 'remarks', 'Remarks'] },
    { label: 'Rejected By', keys: ['rejectedBy', 'RejectedBy', 'rejected_by'] },
    { label: 'Reject Date', keys: ['rejectDate', 'RejectDate', 'rejected_date'], type: 'date' },
    { label: 'Reject Remarks', keys: ['rejectRemarks', 'RejectRemarks', 'rejected_remarks'] },
  ],
}
</script>
