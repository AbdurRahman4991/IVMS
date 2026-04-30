<template>
  <TransactionReadOnlyView :config="config" />
</template>

<script setup>
import TransactionReadOnlyView from './TransactionReadOnlyView.vue'
import { usePOStore } from '@/stores/inventory/transaction/poStore'

const store = usePOStore()

const statusText = (value) => {
  if ([0, '0', 'Draft', 'draft'].includes(value)) return 'Draft'
  if ([1, '1', 'Open', 'open'].includes(value)) return 'Open'
  if ([2, '2', 'Closed', 'Close', 'closed', 'close'].includes(value)) return 'Closed'
  if ([3, '3', 'Cancelled', 'Canceled', 'cancelled', 'canceled'].includes(value)) return 'Cancelled'
  return value || 'Open'
}

const approvalText = (value) => [true, 'true', 'True', 1, '1', 'Approved', 'approved'].includes(value) ? 'Approved' : (value || 'Pending')
const amount = (row = {}) => Number(row.quantity || 0) * Number(row.rate || row.unitPrice || row.unit_price || 0)

const config = {
  pageClass: 'po-view',
  title: 'Purchase Order View',
  shortTitle: 'PO',
  subtitle: 'Aman Group Inventory System',
  permission: 'purchaseOrderTSMI',
  listPath: '/purchase-order-lists',
  editPath: '/purchase-order-edit',
  fetchRecord: (id) => store.fetchPO(id),
  referenceTypeText: 'Purchase Requisition',
  detailKeys: ['details', 'Details', 'items', 'Items', 'purchaseOrderDetails', 'PurchaseOrderDetails'],
  remarksKeys: ['remarks', 'Remarks'],
  masterFields: [
    { label: 'PO Ref No', keys: ['po_no', 'poNo', 'refNo', 'RefNo', 'transNo'] , class: 'font-bold text-blue-700' },
    { label: 'PO Date', keys: ['date', 'orderDate', 'OrderDate'], type: 'date' },
    { label: 'Supplier', keys: ['supplierName', 'SupplierName', 'supplier_name', 'partyName', 'PartyName', 'invSupplierId'] },
    { label: 'Delivery Date', keys: ['delivery_date', 'deliveryDate', 'DeliveryDate'], type: 'date' },
    { label: 'Payment Mode', keys: ['paymentMode', 'payment_mode', 'PaymentMode'] },
    { label: 'Currency', keys: ['currency', 'currencyName', 'CurrencyName', 'currencyId'] },
    { label: 'Status', keys: ['status', 'Status'], map: statusText, class: 'font-bold' },
    { label: 'Approval', keys: ['isApproved', 'IsApproved', 'approvalStatus', 'ApprovalStatus'], map: approvalText },
    { label: 'Total Price', keys: ['totalPrice', 'total_price', 'TotalPrice'], type: 'number', digits: 2 },
  ],
  detailColumns: [
    { label: 'Code', keys: ['code', 'itemCode', 'ItemCode'], class: 'w-[90px]', cellClass: 'font-bold text-blue-700' },
    { label: 'Item Name', keys: ['item_name', 'itemName', 'ItemName', 'invItemName'] },
    { label: 'Quantity', keys: ['quantity', 'Quantity'], type: 'number', digits: 2, class: 'w-[90px] text-right', cellClass: 'text-right' },
    { label: 'Unit', keys: ['unit_name', 'unitName', 'UnitName'], class: 'w-[70px] text-center', cellClass: 'text-center' },
    { label: 'Rate', keys: ['rate', 'Rate', 'unitPrice', 'unit_price'], type: 'number', digits: 2, class: 'w-[90px] text-right', cellClass: 'text-right' },
    { label: 'Amount', value: amount, type: 'number', digits: 2, class: 'w-[100px] text-right', cellClass: 'text-right font-bold' },
    { label: 'Warehouse', keys: ['warehouse_name', 'warehouseName', 'locationName', 'LocationName'] },
    { label: 'Reference ID', keys: ['referenceId', 'ReferenceId'], class: 'w-[90px] text-right', cellClass: 'text-right' },
    { label: 'Ref Detail ID', keys: ['referenceDetailId', 'ReferenceDetailId'], class: 'w-[100px] text-right', cellClass: 'text-right' },
  ],
}
</script>
