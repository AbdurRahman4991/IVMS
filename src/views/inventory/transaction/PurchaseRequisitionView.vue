<template>
  <TransactionReadOnlyView :config="config" />
</template>

<script setup>
import TransactionReadOnlyView from './TransactionReadOnlyView.vue'
import { usePRStore } from '@/stores/inventory/transaction/prStore'
import {
  getTransactionApprovalBadgeClass,
  getTransactionApprovalText,
  getTransactionApprovalValue,
} from '@/utils/transactionApprovalStatus'

const store = usePRStore()

const statusText = (value) => {
  if ([1, '1', 'Partial', 'partial', true].includes(value)) return 'Partial'
  if ([0, '0', 'Open', 'open'].includes(value)) return 'Open'
  if ([2, '2', 'Closed', 'Close', 'closed', 'close'].includes(value)) return 'Closed'
  if ([3, '3', 'Cancelled', 'Canceled', 'cancelled', 'canceled'].includes(value)) return 'Canceled'
  return value || 'Open'
}

const cancelledText = (value) => [true, 'true', 'True', 1, '1', 'Yes', 'yes'].includes(value) ? 'Yes' : 'No'

const firstValue = (row = {}, keys = [], fallback = '') => {
  for (const key of keys) {
    const value = row?.[key]
    if (value !== null && value !== undefined && String(value).trim() !== '') return value
  }
  return fallback
}

const departmentKeys = ['department_name', 'departmentName', 'DepartmentName', 'hrmCompanyDepartmentName', 'HrmCompanyDepartmentName']
const vehicleNoKeys = ['vehicleNo', 'VehicleNo', 'vehicle_no', 'vehicleNumber', 'VehicleNumber', 'vehicalNo', 'VehicalNo', 'vNo', 'VNo']

const isTransportDepartment = (row = {}) => {
  const deptName = String(firstValue(row, departmentKeys)).trim().toLowerCase()
  const deptId = Number(firstValue(row, ['hrmCompanyDepartmentId', 'HrmCompanyDepartmentId', 'departmentId', 'department_id']))
  return deptName.includes('transport') || deptId === 82 || deptId === 99
}
const hasVehicleNo = (row = {}) => String(firstValue(row, vehicleNoKeys)).trim() !== ''
const showVehicleNo = (row = {}) => isTransportDepartment(row) && hasVehicleNo(row)
const deliveryDateKeys = ['delivery_date', 'deliveryDate', 'DeliveryDate', 'requiredDeliveryDate', 'RequiredDeliveryDate', 'preffered_date', 'prefferedDate', 'PrefferedDate', 'preferred_date', 'preferredDate', 'PreferredDate', 'prefferedDeliveryDate', 'PrefferedDeliveryDate', 'preferredDeliveryDate', 'PreferredDeliveryDate']
const getDeliveryDate = (row = {}) => {
  const masterDate = firstValue(row, deliveryDateKeys)
  if (masterDate) return masterDate

  const details = row.details || row.Details || row.items || row.Items || row.purchaseRequisitionDetails || row.PurchaseRequisitionDetails || []
  return firstValue(details[0] || {}, ['required_date', 'requiredDate', 'RequiredDate'])
}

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
  closeDocument: (id, cancelReason) => store.closePR(id, cancelReason),
  closeStatusKeys: ['status', 'Status'],
  isCloseKeys: ['isClose', 'IsClose', 'is_close'],
  backButtonText: 'Back',
  backButtonTooltip: 'Back to PR List',
  onPrint: async (id) => {
    const blob = await store.downloadPRPdf(id)
    const url = URL.createObjectURL(blob)
    window.open(url, '_blank')
  },
  referenceTypeText: 'Purchase Requisition',
  detailKeys: ['details', 'Details', 'items', 'Items', 'purchaseRequisitionDetails', 'PurchaseRequisitionDetails'],
  cancelledKeys: ['isCancelled', 'IsCancelled', 'is_canceled', 'is_cancelled'],
  remarksKeys: ['remarks', 'Remarks'],
  masterFields: [
    { label: 'Ref No', keys: ['pr_no', 'prNo', 'refNo', 'RefNo'], class: 'font-bold text-blue-700' },
    { label: 'Transaction Date', keys: ['transactionDate', 'TransactionDate', 'transaction_date', 'date', 'requisitionDate', 'RequisitionDate'], type: 'date' },
    { label: 'Department', keys: ['department_name', 'departmentName', 'DepartmentName', 'department_id', 'departmentId'] },
    { label: 'Vehicle No', keys: vehicleNoKeys, visible: showVehicleNo, hideWhenEmpty: true },
    { label: 'Delivery Date', value: getDeliveryDate, type: 'date' },
    { label: 'Project', keys: ['cmnProjectSegmentName', 'cmnProjectSegmentName', 'cmnProjectSegmentName', 'project_id', 'projectId'] },
    { label: 'Cost Center', keys: ['anfCostCenterName', 'anfCostCenterName', 'anfCostCenterName', 'anfCostCenterId'] },
    { label: 'Status', keys: ['status', 'Status'], map: statusText, class: 'font-bold' },
    { label: 'Cancelled', keys: ['isCancelled', 'IsCancelled', 'is_cancelled'], map: cancelledText, class: 'font-bold' },
    {
      label: 'Approval',
      value: getTransactionApprovalValue,
      map: getTransactionApprovalText,
      badgeClass: getTransactionApprovalBadgeClass,
    },
    { label: 'Requisitor', keys: ['requisitorName', 'RequisitorName', 'requisitor', 'Requisitor'] },
  ],
  detailColumns: [
    { label: 'Code', keys: ['code', 'itemCode', 'ItemCode'], class: 'w-[90px]', cellClass: 'font-bold text-blue-700' },
    { label: 'Item Name', keys: ['item_name', 'itemName', 'ItemName', 'invItemName'] },
    { label: 'Quantity', keys: ['quantity', 'Quantity', 'reqQuantity'], type: 'number', digits: 2, class: 'w-[90px] text-right', cellClass: 'text-right' },
    { label: 'Disburse Qty', keys: ['disburseQty', 'DisburseQty', 'disburse_qty'], type: 'number', digits: 2, class: 'w-[105px] text-right', cellClass: 'text-right' },
    { label: 'Open Qty', keys: ['openQty', 'OpenQty', 'open_quantity'], type: 'number', digits: 2, class: 'w-[90px] text-right', cellClass: 'text-right' },
    { label: 'Close Qty', keys: ['closeQty', 'CloseQty', 'close_quantity'], type: 'number', digits: 2, class: 'w-[90px] text-right', cellClass: 'text-right' },
    { label: 'Unit', keys: ['unit_name', 'unitName', 'UnitName'], class: 'w-[70px] text-center', cellClass: 'text-center' },
    { label: 'Warehouse', keys: ['wareHouseName', 'wareHouseName'], class: 'w-[120px]' },
    { label: 'Rack', keys: ['rackName', 'rackName', 'rackName'], class: 'w-[100px]' },
    { label: 'Brand/Origin', keys: ['brandOrigin', 'brandOrigin', 'brandOrigin'], class: 'w-[120px]'   },
    { label: 'Remarks', keys: ['item_remarks', 'itemRemarks', 'remarks', 'Remarks'], truncate: true, maxWidth: '250px' },
    { label: 'Rejected By', keys: ['rejectedBy', 'RejectedBy', 'rejected_by'] },
    { label: 'Reject Date', keys: ['rejectDate', 'RejectDate', 'rejected_date'], type: 'date' },
    { label: 'Reject Remarks', keys: ['rejectRemarks', 'RejectRemarks', 'rejected_remarks'] },
  ],
}
</script>
