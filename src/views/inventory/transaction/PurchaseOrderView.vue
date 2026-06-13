<template>
  <TransactionReadOnlyView :config="config" />
</template>

<script setup>
import TransactionReadOnlyView from './TransactionReadOnlyView.vue'
import { usePOStore } from '@/stores/inventory/transaction/poStore'
import {
  getTransactionApprovalBadgeClass,
  getTransactionApprovalText,
  getTransactionApprovalValue,
} from '@/utils/transactionApprovalStatus'

const store = usePOStore()

const statusText = (value) => {
  if ([1, '1', 'Partial', 'partial'].includes(value)) return 'Partial'
  if ([0, '0', 'Open', 'open'].includes(value)) return 'Open'
  if ([2, '2', 'Closed', 'Close', 'closed', 'close'].includes(value)) return 'Closed'
  if ([3, '3', 'Cancelled', 'Canceled', 'cancelled', 'canceled'].includes(value)) return 'Canceled'
  return value || 'Open'
}

const cancelledText = (value) => [true, 'true', 'True', 1, '1', 'Yes', 'yes'].includes(value) ? 'Yes' : 'No'
const paymentModeText = (value) => {
  if ([1, '1', 'Cash', 'cash'].includes(value)) return 'Cash'
  if ([2, '2', 'Cheque', 'cheque', 'Check', 'check'].includes(value)) return 'Cheque'
  return value || 'N/A'
}
const currencyText = (value) => {
  if ([1, '1', 'BD', 'bd', 'BDT', 'bdt'].includes(value)) return 'BD'
  if ([2, '2', 'USD', 'usd'].includes(value)) return 'USD'
  return value || 'N/A'
}
const amount = (row = {}) => Number(row.quantity || 0) * Number(row.rate || row.unitPrice || row.unit_price || 0)

const config = {
  pageClass: 'po-view',
  title: 'Purchase Order View',
  shortTitle: 'PO',
  subtitle: 'Aman Group Inventory System',
  permission: 'purchaseOrderTSMI',
  approvalType: 'PO',
  listPath: '/purchase-order-lists',
  backButtonText: 'Back',
  backButtonTooltip: 'Back to PO List',
  editPath: '/purchase-order-edit',
  fetchRecord: (id) => store.fetchPO(id),
  closeDocument: (id, closeReason) => store.closePO(id, closeReason),
  onPrint: async (id) => {
    const blob = await store.downloadPOPdf(id)
    const url = URL.createObjectURL(blob)
    window.open(url, '_blank')
  },
  referenceTypeText: 'Purchase Requisition',
  detailKeys: ['details', 'Details', 'items', 'Items', 'purchaseOrderDetails', 'PurchaseOrderDetails'],
  cancelledKeys: ['isCancelled', 'IsCancelled', 'is_canceled', 'is_cancelled'],
  remarksKeys: ['remarks', 'Remarks'],
  extraSections: [
    { label: 'Top Content', keys: ['topContent', 'TopContent'] },
    { label: 'Terms & Conditions', keys: ['termsAndConditions', 'TermsAndConditions'] },
    { label: 'Bottom Content', keys: ['bottomContent', 'BottomContent'] },
    { label: 'Signature Content', keys: ['signatureContent', 'SignatureContent'] },
    { label: 'Enclosure Content', keys: ['enclosureContent', 'EnclosureContent'] },
  ],
  masterFields: [
    { label: 'PO Ref No', keys: ['po_no', 'poNo', 'refNo', 'RefNo', 'transNo'] , class: 'font-bold text-blue-700' },
    { label: 'PO Date', keys: ['date', 'orderDate', 'OrderDate'], type: 'date' },
    { label: 'Supplier', keys: ['supplierName', 'SupplierName', 'supplier_name', 'partyName', 'PartyName', 'invSupplierId'] },
    { label: 'Delivery Date', keys: ['delivery_date', 'deliveryDate', 'DeliveryDate'], type: 'date' },
    { label: 'Mode Of Payment', keys: ['paymentMode', 'payment_mode', 'PaymentMode'], map: paymentModeText },
    { label: 'Currency', keys: ['currency', 'currencyName', 'CurrencyName', 'currencyId'], map: currencyText },
    { label: 'Status', keys: ['status', 'Status'], map: statusText, class: 'font-bold' },
    { label: 'Cancelled', keys: ['isCancelled', 'IsCancelled', 'is_cancelled'], map: cancelledText, class: 'font-bold' },
    { label: 'Close Reason', keys: ['closeReason', 'CloseReason', 'close_reason'], hideWhenEmpty: true },
    { label: 'Closed By', keys: ['closedByName', 'ClosedByName', 'closedBy', 'ClosedBy'], hideWhenEmpty: true },
    { label: 'Closed Date', keys: ['closedDate', 'ClosedDate', 'closed_date'], type: 'date', hideWhenEmpty: true },
    {
      label: 'Approval',
      value: getTransactionApprovalValue,
      map: getTransactionApprovalText,
      badgeClass: (value) => getTransactionApprovalBadgeClass(value, 'po'),
    },
    { label: 'Total Price', keys: ['totalPrice', 'total_price', 'TotalPrice'], type: 'number', digits: 2 },
  ],
  detailColumns: [
    { label: 'Code', keys: ['code', 'itemCode', 'ItemCode'], class: 'w-[90px]', cellClass: 'font-bold text-blue-700' },
    { 
      label: 'Item Name', 
      html: true,
      cellClass: 'text-blue-700 font-bold bg-blue-50/30',
      value: (row) => {
        const name = row.item_name || row.itemName || row.ItemName || row.invItemName || 'N/A';
        const refNo = row.referenceRefNo || row.referenceNo || row.refNo || '';
        let html = name;
        if (refNo) {
          html += `<div class="text-[9px] text-orange-600 font-black tracking-widest uppercase mt-0.5">REF: ${refNo}</div>`;
        }
        return html;
      }
    },
    { label: 'Quantity', keys: ['quantity', 'Quantity'], type: 'number', digits: 2, class: 'w-[90px] text-right', cellClass: 'text-right' },
    { label: 'Disburse Qty', keys: ['disburseQty', 'DisburseQty', 'disburse_qty', 'receivedQty', 'ReceivedQty', 'received_qty'], type: 'number', digits: 2, class: 'w-[105px] text-right', cellClass: 'text-right' },
    { label: 'Open Qty', keys: ['openQty', 'OpenQty', 'open_quantity'], type: 'number', digits: 2, class: 'w-[90px] text-right', cellClass: 'text-right' },
    { label: 'Close Qty', keys: ['closeQty', 'CloseQty', 'close_quantity'], type: 'number', digits: 2, class: 'w-[90px] text-right', cellClass: 'text-right' },
    { label: 'Unit', keys: ['unit_name', 'unitName', 'UnitName'], class: 'w-[70px] text-center', cellClass: 'text-center' },
    { label: 'Rate', keys: ['rate', 'Rate', 'unitPrice', 'unit_price'], type: 'number', digits: 2, class: 'w-[90px] text-right', cellClass: 'text-right' },
    { label: 'Amount', value: amount, type: 'number', digits: 2, class: 'w-[100px] text-right', cellClass: 'text-right font-bold' },
    { label: 'Warehouse', keys: ['warehouse_name', 'warehouseName', 'locationName', 'LocationName'] },
    { label: 'Rejected By', keys: ['rejectedBy', 'RejectedBy', 'rejected_by'] },
    { label: 'Reject Date', keys: ['rejectDate', 'RejectDate', 'rejected_date'], type: 'date' },
    { label: 'Reject Remarks', keys: ['rejectRemarks', 'RejectRemarks', 'rejected_remarks'] },
  ],
}
</script>
