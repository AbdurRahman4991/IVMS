<template>
  <div class="mob pr-view pb-10">
    <div class="flex justify-between items-center mb-4 bg-white p-4 rounded shadow-sm border border-gray-200">
      <div class="flex items-center gap-3">
        <el-tooltip content="Back to PR List" placement="top">
          <el-button circle @click="$router.push('/purchase-requisition-lists')" size="small" class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] !border-none">
            <el-icon><ArrowLeft /></el-icon>
          </el-button>
        </el-tooltip>
        <div>
          <h1 class="text-xl font-bold text-gray-800 tracking-tight">Purchase Requisition View</h1>
          <p class="text-[10px] font-bold text-blue-500 uppercase tracking-widest">Aman Group Inventory System</p>
        </div>
      </div>
      <div class="flex gap-2">
        <el-tooltip content="Print Requisition" placement="top">
          <el-button
            v-can:print="'purchaseRequisitionTSMI'"
            size="small"
            class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold min-w-[80px] shadow-sm"
            @click="handlePrint"
          >
            <el-icon class="mr-1"><Printer /></el-icon>
            Print
          </el-button>
        </el-tooltip>
        <el-tooltip content="Edit Requisition" placement="top">
          <el-button
            v-if="canEditPR"
            v-can:edit="'purchaseRequisitionTSMI'"
            size="small"
            class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] border-none hover:opacity-90 font-bold min-w-[80px] shadow-sm"
            @click="$router.push(`/purchase-requisition-edit/${getPrId(pr)}`)"
          >
            <el-icon class="mr-1"><Edit /></el-icon>
            Edit
          </el-button>
        </el-tooltip>
        <el-tooltip content="Close and Go Back" placement="top">
          <el-button size="small" class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold min-w-[80px] shadow-sm" @click="$router.push('/purchase-requisition-lists')">Close</el-button>
        </el-tooltip>
      </div>
    </div>

    <div v-loading="store.loading" class="bg-[var(--form-header-bg)] p-4 rounded border border-gray-400 shadow-inner mb-4">
      <div class="dense-view-grid">
        <div class="view-col">
          <div class="view-field">
            <span class="view-label">Ref No:</span>
            <span class="view-value font-mono text-blue-700">{{ pr.pr_no || 'N/A' }}</span>
          </div>
          <div class="view-field">
            <span class="view-label">Department:</span>
            <span class="view-value">{{ pr.department_name || pr.department_id || 'N/A' }}</span>
          </div>
          <div class="view-field">
            <span class="view-label">Date:</span>
            <span class="view-value">{{ formatDate(pr.date) }}</span>
          </div>
          <div class="view-field">
            <span class="view-label">Delivery Date:</span>
            <span class="view-value">{{ formatDate(pr.delivery_date) }}</span>
          </div>
        </div>

        <div class="view-col">
          <div class="view-field">
            <span class="view-label">Veh No:</span>
            <span class="view-value">{{ pr.vehicle_no || 'N/A' }}</span>
          </div>
          <div class="view-field">
            <span class="view-label">Is Direct:</span>
            <span class="view-value">{{ pr.is_direct ? 'Yes' : 'No' }}</span>
          </div>
          <div class="view-field">
            <span class="view-label">Requisitor:</span>
            <span class="view-value">{{ pr.requisitor || 'N/A' }}</span>
          </div>
        </div>

        <div class="view-col remarks-col">
          <div class="view-field view-field-block">
            <span class="view-label">Remarks:</span>
            <span class="view-value">{{ pr.remarks || 'N/A' }}</span>
          </div>
        </div>

        <div class="view-col">
          <div class="view-field">
            <span class="view-label">Doc. Status:</span>
            <span class="view-value font-bold">{{ pr.status_text }}</span>
          </div>
          <div class="view-field">
            <span class="view-label">App. Status:</span>
            <span class="view-value">{{ pr.approval_status_text }}</span>
          </div>
          <div class="view-field">
            <span class="view-label">Project:</span>
            <span class="view-value">{{ pr.project_name || pr.project_id || 'N/A' }}</span>
          </div>
          <div class="view-field">
            <span class="view-label">Cost Center:</span>
            <span class="view-value">{{ pr.cost_center_name || pr.cost_center_id || 'N/A' }}</span>
          </div>
          <div class="view-field">
            <span class="view-label">Date Time:</span>
            <span class="view-value font-mono">{{ rightDateTime }}</span>
          </div>
        </div>
      </div>
    </div>

    <fieldset class="border border-blue-400 p-3 rounded mb-4 bg-white/50">
      <legend class="px-1">
        <span class="item-list-header">
          <span class="item-list-title-box text-xs font-bold text-blue-800 uppercase bg-white border border-blue-400 rounded">
            Item List
          </span>
          <span class="reference-type-box bg-white border border-blue-400 rounded">
            <span class="legend-reference-label">Ref Type</span>
            <span class="reference-type-value">{{ primaryReferenceType }}</span>
          </span>
        </span>
      </legend>

      <div class="overflow-x-auto border border-gray-300 rounded shadow-sm bg-white">
        <table class="min-w-full border-collapse text-xs">
          <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] font-bold select-none">
            <tr>
              <th class="th w-[50px] text-center">SL</th>
              <th class="th w-[80px]">Code</th>
              <th class="th">Item</th>
              <th class="th w-[110px]">Category</th>
              <th class="th w-[110px]">Group</th>
              <th class="th w-[100px] text-right">Unit Price</th>
              <th class="th w-[80px] text-center">Quantity</th>
              <th class="th w-[80px] text-center">OpenQty</th>
              <th class="th w-[60px] text-center">Unit</th>
              <th class="th w-[100px]">Brand/Origin</th>
              <th class="th w-[80px]">Req. Date</th>
              <th class="th w-[100px]">Ware House</th>
              <th class="th w-[100px]">Rack</th>
              <th class="th w-[120px]">Reference Type</th>
              <th class="th w-[120px]">Remarks</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, idx) in items" :key="idx" class="bg-white hover:bg-blue-50/30">
              <td class="td text-center font-bold">{{ idx + 1 }}</td>
              <td class="td font-mono text-blue-600 bg-blue-50/30">{{ item.code || 'N/A' }}</td>
              <td class="td">{{ getItemDisplayName(item) }}</td>
              <td class="td">{{ item.category_name || 'N/A' }}</td>
              <td class="td">{{ item.group_name || 'N/A' }}</td>
              <td class="td text-right font-mono">{{ formatNumber(item.proposed_rate, 2) }}</td>
              <td class="td text-center font-bold">{{ formatNumber(item.quantity, 4) }}</td>
              <td class="td text-center">{{ formatNumber(item.open_quantity || item.quantity, 4) }}</td>
              <td class="td text-center">{{ item.unit_name || 'Pcs' }}</td>
              <td class="td">{{ item.brand_origin || 'N/A' }}</td>
              <td class="td text-center">{{ formatDate(item.required_date) }}</td>
              <td class="td">{{ item.warehouse_name || 'N/A' }}</td>
              <td class="td">{{ item.rack_name || 'N/A' }}</td>
              <td class="td">{{ item.reference_type || 'Purchase Requisition' }}</td>
              <td class="td text-gray-500 italic">{{ item.item_remarks || 'N/A' }}</td>
            </tr>
            <tr v-if="items.length === 0">
              <td colspan="15" class="td text-center py-8">
                <el-empty description="No item found" :image-size="90" />
              </td>
            </tr>
          </tbody>
          <tfoot v-if="items.length">
            <tr class="bg-gray-50 font-bold">
              <td class="td text-right" colspan="6">Total</td>
              <td class="td text-center">{{ formatNumber(totalQty, 4) }}</td>
              <td class="td" colspan="7"></td>
              <td class="td text-right font-mono">BDT {{ formatNumber(totalAmount, 2) }}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </fieldset>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePRStore } from '@/stores/inventory/transaction/prStore'
import { ArrowLeft, Printer, Edit } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import dayjs from 'dayjs'
import customParseFormat from 'dayjs/plugin/customParseFormat'

dayjs.extend(customParseFormat)

const route = useRoute()
const router = useRouter()
const store = usePRStore()
const pr = ref({
  items: [],
  status_text: 'Open',
  approval_status_text: 'Pending',
})

const firstValue = (row = {}, keys = [], fallback = '') => {
  for (const key of keys) {
    const value = row?.[key]
    if (value !== null && value !== undefined && value !== '') return value
  }
  return fallback
}

const normalizeId = (value) => value === null || value === undefined || value === '' ? null : Number(value)

const firstArray = (row = {}, keys = []) => {
  for (const key of keys) {
    const value = row?.[key]
    if (Array.isArray(value)) return value
  }
  return []
}

const parseDate = (date) => {
  if (!date) return null
  const parsed = typeof date === 'string'
    ? dayjs(date, ['YYYY-MM-DD', 'YYYY-MM-DDTHH:mm:ss', 'YYYY-MM-DDTHH:mm:ssZ', 'DD/MM/YYYY', 'DD-MM-YYYY', 'MM/DD/YYYY'], true)
    : dayjs(date)
  return parsed.isValid() ? parsed : null
}
const normalizeDate = (date) => parseDate(date)?.format('YYYY-MM-DD') || ''
const formatDate = (date) => parseDate(date)?.format('DD-MMM-YYYY') || 'N/A'
const formatNumber = (value, digits = 2) => Number(value || 0).toFixed(digits)
const getItemCode = (item = {}) => firstValue(item, ['code', 'Code', 'itemCode', 'ItemCode', 'item_code', 'Item_Code', 'ItemCodeNo', 'itemCodeNo', 'invItemCode', 'InvItemCode', 'inv_item_code', 'Inv_Item_Code', 'barcode', 'Barcode', 'barCode', 'BarCode'])
const getItemDisplayName = (item = {}) => {
  const name = firstValue(item, ['item_name', 'itemName', 'ItemName', 'invItemName', 'InvItemName', 'name', 'Name', 'description', 'Description'], 'N/A')
  const code = getItemCode(item)
  return code && !String(name).includes(`(${code})`) ? `${name} (${code})` : name
}

const getStatusText = (value) => {
  if ([1, '1', true, 'Open', 'open'].includes(value)) return 'Open'
  if ([2, '2', 'Closed', 'Close', 'closed', 'close'].includes(value)) return 'Closed'
  if ([3, '3', 'Cancelled', 'Canceled', 'cancelled', 'canceled'].includes(value)) return 'Cancelled'
  return value || 'Open'
}

const getApprovalStatusText = (value) => {
  if ([true, 'true', 'True', 'Approved', 'approved'].includes(value)) return 'Approved'
  if ([false, 'false', 'False'].includes(value)) return 'Pending'
  if ([0, '0', 'Pending', 'pending'].includes(value)) return 'Pending'
  if ([1, '1', 'Approved', 'approved'].includes(value)) return 'Approved'
  if ([2, '2', 'Rejected', 'rejected'].includes(value)) return 'Rejected'
  return value || 'Pending'
}

const normalizeItem = (item = {}) => ({
  id: item.id ?? item.Id ?? item.detailId ?? item.DetailId ?? null,
  item_id: normalizeId(firstValue(item, ['item_id', 'itemId', 'itemID', 'ItemId', 'ItemID', 'inv_item_id', 'invItemId', 'invItemID', 'InvItemId', 'InvItemID'])),
  item_name: firstValue(item, ['item_name', 'itemName', 'ItemName', 'invItemName', 'InvItemName', 'name', 'Name', 'description', 'Description']),
  code: getItemCode(item),
  category_name: firstValue(item, ['category_name', 'categoryName', 'CategoryName', 'itemCategoryName', 'ItemCategoryName']),
  group_name: firstValue(item, ['group_name', 'groupName', 'GroupName', 'itemGroupName', 'ItemGroupName']),
  warehouse_name: firstValue(item, ['warehouse_name', 'warehouseName', 'WarehouseName', 'wareHouseName', 'WareHouseName', 'invWarehouseName', 'InvWarehouseName']),
  rack_name: firstValue(item, ['rack_name', 'rackName', 'RackName', 'invRackName', 'InvRackName']),
  quantity: Number(firstValue(item, ['quantity', 'Quantity', 'reqQuantity', 'ReqQuantity'], 0)) || 0,
  open_quantity: Number(firstValue(item, ['open_quantity', 'openQuantity', 'OpenQuantity', 'openQty', 'OpenQty'], 0)) || 0,
  brand_origin: firstValue(item, ['brand_origin', 'brandOrigin', 'BrandOrigin', 'originName', 'OriginName']),
  specification: firstValue(item, ['specification', 'Specification']),
  item_remarks: firstValue(item, ['item_remarks', 'itemRemarks', 'ItemRemarks', 'remarks', 'Remarks']),
  last_purchase_price: Number(firstValue(item, ['last_purchase_price', 'lastPurchasePrice', 'LastPurchasePrice', 'lastPurPrice', 'LastPurPrice', 'lastPrice', 'LastPrice'], 0)) || 0,
  proposed_rate: Number(firstValue(item, ['proposed_rate', 'proposedRate', 'ProposedRate', 'unitPrice', 'UnitPrice', 'rate', 'Rate'], 0)) || 0,
  unit_name: firstValue(item, ['unit_name', 'unitName', 'UnitName', 'uomName', 'UomName', 'unit'], 'Pcs'),
  current_stock: Number(firstValue(item, ['current_stock', 'currentStock', 'CurrentStock', 'stock', 'Stock'], 0)) || 0,
  priority: firstValue(item, ['priority', 'Priority'], 'Low'),
  reference_type: firstValue(item, ['reference_type', 'referenceType', 'ReferenceType'], 'Purchase Requisition'),
  required_date: normalizeDate(firstValue(item, ['required_date', 'requiredDate', 'RequiredDate'])),
})

const normalizePR = (data = {}) => {
  const payload = firstValue(data, ['data', 'Data', 'result', 'Result', 'record', 'Record'], data)
  const record = firstValue(payload, ['purchaseRequisition', 'PurchaseRequisition', 'header', 'Header', 'master', 'Master'], payload)
  const details = firstArray(data, [
    'details',
    'Details',
    'items',
    'Items',
    'purchaseRequisitionDetails',
    'PurchaseRequisitionDetails',
    'invPurchaseRequisitionDetails',
    'InvPurchaseRequisitionDetails',
    'purchaseRequisitionItems',
    'PurchaseRequisitionItems',
  ])
  const recordDetails = firstArray(record, [
    'details',
    'Details',
    'items',
    'Items',
    'purchaseRequisitionDetails',
    'PurchaseRequisitionDetails',
    'invPurchaseRequisitionDetails',
    'InvPurchaseRequisitionDetails',
    'purchaseRequisitionItems',
    'PurchaseRequisitionItems',
  ])
  const prDetails = details.length ? details : recordDetails
  const status = firstValue(record, ['status', 'Status'], 1)
  const approvalStatus = firstValue(record, ['approval_status', 'approvalStatus', 'ApprovalStatus', 'isApproved', 'IsApproved'], 0)

  return {
    id: record.id ?? record.Id ?? record.prId ?? record.PrId ?? record.purchaseRequisitionId ?? record.PurchaseRequisitionId ?? record.invPurchaseRequisitionId ?? record.InvPurchaseRequisitionId ?? route.params.id,
    pr_no: firstValue(record, ['pr_no', 'prNo', 'PrNo', 'PRNo', 'refNo', 'RefNo', 'referenceNo', 'ReferenceNo']),
    department_id: normalizeId(firstValue(record, ['department_id', 'departmentId', 'DepartmentId', 'deptId', 'DeptId', 'hrmCompanyDepartmentId', 'HrmCompanyDepartmentId'])),
    department_name: firstValue(record, ['department_name', 'departmentName', 'DepartmentName', 'deptName', 'DeptName']),
    date: normalizeDate(firstValue(record, ['date', 'Date', 'requisitionDate', 'RequisitionDate', 'prDate', 'PrDate'])),
    delivery_date: normalizeDate(firstValue(record, ['delivery_date', 'deliveryDate', 'DeliveryDate', 'requiredDeliveryDate', 'RequiredDeliveryDate', 'prefferedDate', 'PrefferedDate', 'preferredDate', 'PreferredDate'])),
    created_at: firstValue(record, ['created_at', 'createdAt', 'CreatedAt', 'entryDate', 'EntryDate']),
    updated_at: firstValue(record, ['updated_at', 'updatedAt', 'UpdatedAt', 'modifiedAt', 'ModifiedAt']),
    vehicle_no: firstValue(record, ['vehicle_no', 'vehicleNo', 'VehicleNo', 'vehNo', 'VehNo']),
    is_direct: !!firstValue(record, ['is_direct', 'isDirect', 'IsDirect'], true),
    remarks: firstValue(record, ['remarks', 'Remarks', 'remark', 'Remark']),
    status,
    status_text: getStatusText(status),
    approval_status: approvalStatus,
    approval_status_text: getApprovalStatusText(approvalStatus),
    requisitor: firstValue(record, ['requisitorName', 'RequisitorName', 'requisitor', 'Requisitor', 'requisitorId', 'RequisitorId']),
    project_id: normalizeId(firstValue(record, ['project_id', 'projectId', 'ProjectId', 'projectSegmentId', 'ProjectSegmentId', 'cmnProjectSegmentId', 'CmnProjectSegmentId'])),
    project_name: firstValue(record, ['project_name', 'projectName', 'ProjectName', 'projectSegmentName', 'ProjectSegmentName', 'cmnProjectSegmentName', 'CmnProjectSegmentName']),
    cost_center_id: normalizeId(firstValue(record, ['cost_center_id', 'costCenterId', 'CostCenterId', 'anfCostCenterId', 'AnfCostCenterId'])),
    cost_center_name: firstValue(record, ['cost_center_name', 'costCenterName', 'CostCenterName', 'anfCostCenterName', 'AnfCostCenterName']),
    items: prDetails.map(normalizeItem),
  }
}

const items = computed(() => pr.value.items || [])
const totalQty = computed(() => items.value.reduce((sum, item) => sum + Number(item.quantity || 0), 0))
const totalAmount = computed(() => items.value.reduce((sum, item) => sum + (Number(item.quantity || 0) * Number(item.proposed_rate || 0)), 0))
const primaryReferenceType = computed(() => items.value.find((item) => item.reference_type)?.reference_type || 'Purchase Requisition')
const canEditPR = computed(() => [1, '1', 'Open', 'open'].includes(pr.value.status))
const rightDateTime = computed(() => {
  const dateTime = firstValue(pr.value, ['updated_at', 'updatedAt', 'UpdatedAt', 'created_at', 'createdAt', 'CreatedAt', 'date', 'requisitionDate', 'RequisitionDate'])
  return parseDate(dateTime)?.format('DD-MMM-YYYY hh:mm A') || dayjs().format('DD-MMM-YYYY hh:mm A')
})

const getPrId = (row = {}) => row?.id || row?.Id || row?.prId || row?.PrId || row?.purchaseRequisitionId || row?.PurchaseRequisitionId || route.params.id

onMounted(async () => {
  if (!route.params.id) return
  try {
    const data = await store.fetchPR(route.params.id)
    pr.value = normalizePR(data)
  } catch (_err) {
    ElMessage.error('Failed to load requisition data')
    router.push('/purchase-requisition-lists')
  }
})

const handlePrint = () => {
  window.print()
}
</script>

<style scoped>
.pr-view {
  background-color: #f9fafb;
  padding: 0.5rem;
  min-height: 100vh;
}

.dense-view-grid {
  display: grid;
  grid-template-columns: 1.1fr 0.8fr 1.4fr 1.1fr;
  gap: 1.25rem;
}

.view-col {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.view-field {
  display: grid;
  grid-template-columns: 100px minmax(0, 1fr);
  align-items: start;
  min-height: 1.5rem;
}

.view-field-block {
  min-height: 5.7rem;
}

.view-label {
  font-size: 11px;
  color: #374151;
  font-weight: 700;
  line-height: 1.5rem;
}

.view-value {
  min-height: 1.5rem;
  padding: 0.2rem 0.5rem;
  border: 1px solid #d1d5db;
  background: #fff;
  color: #111827;
  font-size: 0.75rem;
  line-height: 1.1rem;
  overflow-wrap: anywhere;
}

.item-list-header {
  display: inline-flex;
  align-items: stretch;
  gap: 0;
  max-width: 100%;
}

.item-list-title-box {
  display: inline-flex;
  align-items: center;
  min-height: 1.85rem;
  padding: 0 0.7rem;
  border-right: 0 !important;
  border-top-right-radius: 0 !important;
  border-bottom-right-radius: 0 !important;
  white-space: nowrap;
}

.reference-type-box {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  min-height: 1.85rem;
  margin-bottom: -1px;
  padding: 0.18rem 0.5rem 0.18rem 0.42rem;
  border-bottom-color: #fff !important;
  border-left-color: #93c5fd !important;
  border-top-left-radius: 0 !important;
  border-bottom-left-radius: 0;
  border-bottom-right-radius: 0;
  box-shadow: 0 -1px 0 rgba(37, 99, 235, 0.12) inset;
}

.legend-reference-label {
  display: inline-flex;
  align-items: center;
  align-self: stretch;
  color: #1d4ed8;
  font-size: 10px;
  font-weight: 900;
  line-height: 1;
  padding: 0 0.45rem;
  border-radius: 4px;
  background: #dbeafe;
  white-space: nowrap;
}

.reference-type-value {
  display: inline-flex;
  align-items: center;
  min-width: 10.75rem;
  min-height: 1.35rem;
  padding: 0 0.55rem;
  color: #1d4ed8;
  font-size: 0.75rem;
  font-weight: 700;
  border: 1px solid #2563eb;
  background: #f8fbff;
}

.th {
  border: 1px solid #ccc;
  padding: 4px;
  text-align: left;
  background-color: var(--table-header-bg);
  color: var(--table-header-color);
}

.td {
  border: 1px solid #eee;
  padding: 4px;
  background-color: var(--table-body-bg);
  color: var(--table-body-color);
  white-space: normal;
  word-break: break-word;
  overflow-wrap: anywhere;
  vertical-align: top;
}

@media (max-width: 768px) {
  .pr-view {
    max-height: 100vh;
    overflow-x: auto;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
  }

  .pr-view > .flex.justify-between {
    position: sticky;
    top: 0;
    left: 0;
    width: calc(100vw - 1rem);
    min-width: 0 !important;
    z-index: 50;
  }

  .pr-view > .bg-\[var\(--form-header-bg\)\],
  .pr-view > fieldset {
    min-width: 1100px;
  }
}

@media print {
  .pr-view {
    background: #fff !important;
    padding: 0 !important;
  }

  .pr-view > .flex.justify-between {
    position: static !important;
  }

  .el-button {
    display: none !important;
  }
}
</style>
