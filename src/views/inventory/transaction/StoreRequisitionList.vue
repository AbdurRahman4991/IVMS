<template>
  <div class="mob store-requisition-list !p-1">
    <div class="flex justify-between items-center mb-1">
      <h2 class="text-lg font-bold text-gray-700 leading-none">Store Requisition List</h2>
      <div class="flex gap-2">
        <el-tooltip content="Download SR List PDF" placement="top">
          <el-button
            class="!bg-purple-600 !text-white border-none hover:opacity-90 font-bold shadow-sm !h-7 !px-2 text-xs"
            :loading="isListPdfLoading"
            :disabled="isListPdfLoading"
            @click="handleDownloadListPdf"
          >
            <el-icon v-if="!isListPdfLoading" class="mr-1"><Printer /></el-icon>
            <span v-if="!isListPdfLoading">Download PDF</span>
            <span v-else>Opening PDF...</span>
          </el-button>
        </el-tooltip>
        <el-tooltip content="Create New Store Requisition" placement="top">
          <el-button
            v-can:add="'storeRequisitionToolStripMenuItem'"
            class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold shadow-sm !h-7 !px-2 text-xs"
            @click="$router.push('/store-requisition-create')"
          >
            <el-icon class="mr-1"><Plus /></el-icon> New Requisition
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <div class="bg-white px-2 py-0.5 border border-gray-200 rounded shadow-sm mb-1">
      <el-form :inline="true" :model="store.filters" size="small" class="store-requisition-filter-form flex flex-wrap items-center gap-x-1 gap-y-0 !mb-0">
        <el-form-item label="From" class="!mb-0">
          <el-date-picker
            v-model="store.filters.FromDate"
            type="datetime"
            value-format="YYYY-MM-DDTHH:mm:ss"
            placeholder="From Date"
            clearable
            class="!w-44"
          />
        </el-form-item>

        <el-form-item label="To" class="!mb-1">
          <el-date-picker
            v-model="store.filters.ToDate"
            type="datetime"
            value-format="YYYY-MM-DDTHH:mm:ss"
            placeholder="To Date"
            clearable
            class="!w-44"
          />
        </el-form-item>

        <el-form-item label="SR No" class="!mb-0">
          <el-input
            v-model="store.filters.SrNo"
            placeholder="SR No"
            clearable
            class="!w-32"
            @keyup.enter="handleSearch"
          />
        </el-form-item>

        <el-form-item label="Status" class="!mb-0">
          <el-select v-model="store.filters.Status" placeholder="All" clearable class="!w-32">
            <el-option label="Open" :value="0" />
            <el-option label="Partial" :value="1" />
            <el-option label="Closed" :value="2" />
            <el-option label="Canceled" :value="3" />
          </el-select>
        </el-form-item>

        <el-form-item label="Approval" class="!mb-0">
          <el-select v-model="store.filters.ApprovalStatus" placeholder="All" clearable class="!w-44">
            <el-option label="Pending" :value="0" />
            <el-option label="Fully Approved" :value="1" />
            <el-option label="Partially Approved" :value="2" />
          </el-select>
        </el-form-item>

        <el-form-item label="Department" class="!mb-0">
          <el-select
            v-model="store.filters.DepartmentId"
            placeholder="Select Department"
            clearable
            filterable
            remote
            reserve-keyword
            :remote-method="handleDepartmentSearch"
            :loading="departmentSearchLoading"
            class="!w-36"
          >
            <el-option
              v-for="dept in filterableDepartments"
              :key="dept.id"
              :label="dept.name"
              :value="dept.id"
            />
          </el-select>
        </el-form-item>

       

        <el-form-item label="Requisitor" class="!mb-0">
          <el-select
            v-model="store.filters.RequisitorId"
            placeholder="Select Requisitor"
            clearable
            filterable
            remote
            reserve-keyword
            :remote-method="handleRequisitorSearch"
            :loading="requisitorSearchLoading"
            class="!w-36"
          >
            <el-option
              v-for="user in filterableRequisitors"
              :key="user.id"
              :label="user.name"
              :value="user.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="Cancel" class="!mb-0">
          <el-select v-model="store.filters.IsCancelled" placeholder="All Records" clearable class="!w-44">
            <el-option label="All Records" :value="null" />
            <el-option label="Cancelled Records only" :value="true" />
            <el-option label="Non-Cancelled Records only" :value="false" />
          </el-select>
        </el-form-item>

        <el-form-item label="Search" class="!mb-0">
          <el-input
            v-model="store.filters.SearchTerm"
            placeholder="Ref No / Remarks"
            clearable
            class="!w-44"
            @keyup.enter="handleSearch"
          />
        </el-form-item>

        <el-form-item label="Sort By" class="!mb-0">
          <el-select v-model="store.filters.SortColumn" placeholder="Column" clearable class="!w-40">
            <el-option label="Ref No" value="refNo" />
            <el-option label="Date" value="requisitionDate" />
            <el-option label="Status" value="status" />
            <el-option label="Approval" value="isApproved" />
          </el-select>
        </el-form-item>

        <el-form-item label="Order" class="!mb-0">
          <el-select v-model="store.filters.SortDirection" placeholder="Order" clearable class="!w-28">
            <el-option label="Ascending" value="asc" />
            <el-option label="Descending" value="desc" />
          </el-select>
        </el-form-item>

        <el-form-item class="!mb-0">
          <el-tooltip content="Clear All Filters" placement="top">
            <el-button class="!bg-[var(--reset-btn-bg)] !text-[var(--reset-btn-color)] !border-none hover:opacity-90 font-bold px-3 !h-7 text-xs" @click="resetFilters">Reset</el-button>
          </el-tooltip>
        </el-form-item>
      </el-form>
    </div>

    <div v-loading="store.loading" class="list-loading-wrap max-h-[600px] overflow-y-auto overflow-x-auto border border-gray-300 rounded shadow-sm bg-white">
      <table class="min-w-full border-collapse text-xs">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] sticky top-0 z-10 font-bold">
          <tr>
            <th class="th w-[50px] text-center">SL</th>
            <th class="th w-[130px]">Ref No</th>
            <th class="th w-[110px]">Req Date</th>
            <th class="th w-[120px]">Preferred Date</th>
            <th class="th w-[120px]">Department</th>
            <th class="th w-[120px]">Cost Center ID</th>
            <th class="th w-[100px]">Requisitor</th>
            <th class="th w-[80px] text-center">Items</th>
            <th class="th w-[100px]">Status</th>
            <th class="th w-[90px] text-center">Cancelled</th>
            <th class="th w-[100px]">Approval</th>
            <th class="th min-w-[180px]">Remarks</th>
            <th class="th w-[120px] text-center">Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, index) in storeRequisitions" :key="getRowId(row) || index" :class="['hover:bg-gray-50 border-b border-gray-200', { 'cancelled-row': isCancelled(row) }]">
            <td class="td text-center">{{ (pagination.current_page - 1) * pagination.per_page + index + 1 }}</td>
            <td class="td font-bold">{{ getRefNo(row) }}</td>
            <td class="td">{{ formatDate(getRequisitionDate(row)) }}</td>
            <td class="td">{{ formatDate(getPreferredDate(row)) }}</td>
            <td class="td">{{ getDepartmentName(row) }}</td>
            <td class="td">{{ getCostCenterId(row) }}</td>
            <td class="td">{{ getRequisitor(row) }}</td>
            <td class="td text-center">
              <span class="px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-100 rounded-full font-bold">
                {{ getItemsCount(row) }} Items
              </span>
            </td>
            <td class="td">
              <span :class="getStatusClass(getStatusText(row))" class="status-badge">
                {{ getStatusText(row) }}
              </span>
            </td>
            <td class="td text-center">
              <span :class="getCancelledClass(row)" class="status-badge">
                {{ getCancelledText(row) }}
              </span>
            </td>
            <td class="td">
              <span :class="getApprovalClass(getApprovalValue(row))" class="status-badge">
                {{ getApprovalText(getApprovalValue(row)) }}
              </span>
            </td>
            <td class="td">{{ getRemarks(row) }}</td>
            <td class="td text-center">
              <div class="flex justify-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                <el-tooltip content="View Store Requisition" placement="top">
                  <el-button
                    size="small"
                    :icon="View"
                    class="!bg-[var(--show-btn-bg)] !text-[var(--show-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all"
                    @click="$router.push(`/store-requisition-view/${getRowId(row)}`)"
                  />
                </el-tooltip>
                <el-tooltip content="Print Store Requisition" placement="top">
                  <el-button
                    size="small"
                    :icon="pdfLoading === getRowId(row) ? undefined : Printer"
                    :loading="pdfLoading === getRowId(row)"
                    :disabled="pdfLoading === getRowId(row)"
                    class="!bg-purple-600 !text-white !border-none hover:opacity-90 shadow-sm transition-all"
                    @click="handlePrint(getRowId(row), getRefNo(row))"
                  >
                    <span v-if="pdfLoading === getRowId(row)">Processing...</span>
                  </el-button>
                </el-tooltip>
                <el-tooltip content="Edit Store Requisition" placement="top" v-if="canEdit(row)">
                  <el-button
                    v-can:edit="'storeRequisitionToolStripMenuItem'"
                    size="small"
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all"
                    @click="$router.push(`/store-requisition-edit/${getRowId(row)}`)"
                  />
                </el-tooltip>
                <!-- <el-tooltip content="Delete Store Requisition" placement="top" v-if="!isApproved(row)">
                  <el-button
                    v-can:delete="'storeRequisitionToolStripMenuItem'"
                    size="small"
                    :icon="Delete"
                    class="!bg-[var(--delete-btn-bg)] !text-[var(--delete-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold"
                    @click="handleDelete(getRowId(row))"
                  />
                </el-tooltip> -->
              </div>
            </td>
          </tr>
          <tr v-if="!store.loading && storeRequisitions.length === 0">
            <td colspan="13" class="td text-center text-gray-400 py-10 bg-gray-50">No records found.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="(pagination?.total ?? 0) > 0" class="mt-4 flex justify-end">
      <el-pagination
        v-model:current-page="pagination.current_page"
        :page-size="pagination.per_page"
        :page-sizes="[10, 25, 50, 100]"
        layout="total, sizes, prev, pager, next"
        :total="pagination.total"
        @size-change="handlePageSizeChange"
        @current-change="handlePageChange"
        background
      />
    </div>
  </div>
</template>

<script setup>
import { onMounted, onBeforeUnmount, watch, computed, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useStoreRequisitionStore } from '@/stores/inventory/transaction/storeRequisitionStore'
import { useDepartmentStore } from '@/stores/user/setup/departmentStore'
import { useCostCenterStore } from '@/stores/inventory/setup/costCenterStore'
import { useUserStore } from '@/stores/user/userStore'
import { showApiError } from '@/utils/errorHandler'
import { Plus, View, Edit, Delete, Printer } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const store = useStoreRequisitionStore()
const departmentStore = useDepartmentStore()
const costCenterStore = useCostCenterStore()
const userStore = useUserStore()
const { storeRequisitions, pagination } = storeToRefs(store)
const { filterUsers } = storeToRefs(userStore)
const pdfLoading = ref(null)
const isListPdfLoading = ref(false)
let liveSearchTimer = null
const departmentSearchLoading = ref(false)
let departmentSearchTimer = null

const handleDepartmentSearch = async (query) => {
  clearTimeout(departmentSearchTimer)
  departmentSearchTimer = setTimeout(async () => {
    departmentSearchLoading.value = true
    try {
      await store.fetchSRFilterDepartments(query)
    } finally {
      departmentSearchLoading.value = false
    }
  }, 350)
}

const requisitorSearchLoading = ref(false)
let requisitorSearchTimer = null

const handleRequisitorSearch = async (query) => {
  clearTimeout(requisitorSearchTimer)
  requisitorSearchTimer = setTimeout(async () => {
    requisitorSearchLoading.value = true
    try {
      await store.fetchSRFilterRequisitors(query)
    } finally {
      requisitorSearchLoading.value = false
    }
  }, 350)
}

const resetFiltersEvent = () => {
  resetFilters()
}

onMounted(() => {
  store.resetFilters()
  store.fetchStoreRequisitions(1)
  store.fetchSRFilterLookups()
  departmentStore.fetchDepartments()
  costCenterStore.fetchCostCenters()
  userStore.fetchUserFilter('')
  window.addEventListener('store-requisition-list:reset-filters', resetFiltersEvent)
})

const filterableDepartments = computed(() => {
  const map = new Map()
  store.filterDepartments.forEach(department => {
    const id = getLookupId(department, ['id', 'Id', 'departmentId', 'DepartmentId', 'hrmCompanyDepartmentId', 'HrmCompanyDepartmentId'])
    const apiName = getLookupName(department, ['name', 'Name', 'departmentName', 'DepartmentName', 'hrmCompanyDepartmentName', 'HrmCompanyDepartmentName'])
    const storeDepartment = findDepartmentFromStore(id, apiName)
    const name = storeDepartment ? getLookupName(storeDepartment, ['name', 'Name', 'departmentName', 'DepartmentName']) : apiName
    if (id && name && isLookupActive(department)) {
      map.set(String(id), name)
    }
  })
  return Array.from(map.entries())
    .map(([id, name]) => ({ id: Number(id), name: String(name) }))
    .filter(item => item.id && !isNaN(item.id))
    .sort((a, b) => a.name.localeCompare(b.name))
})

const filterableCostCenters = computed(() => {
  const map = new Map()
  store.filterCostCenters.forEach(costCenter => {
    const id = getLookupId(costCenter, ['id', 'Id', 'costCenterId', 'CostCenterId', 'anfCostCenterId', 'AnfCostCenterId'])
    const storeCostCenter = costCenterStore.costCenters.find(item => String(getLookupId(item, ['id', 'Id', 'costCenterId', 'CostCenterId', 'anfCostCenterId', 'AnfCostCenterId'])) === String(id))
    const name = storeCostCenter
      ? getLookupName(storeCostCenter, ['name', 'Name', 'costCenterName', 'CostCenterName'])
      : getLookupName(costCenter, ['name', 'Name', 'costCenterName', 'CostCenterName'])
    if (id && name && isLookupActive(costCenter)) {
      map.set(String(id), name)
    }
  })
  return Array.from(map.entries())
    .map(([id, name]) => ({ id: Number(id), name: String(name) }))
    .filter(item => item.id && !isNaN(item.id))
    .sort((a, b) => a.name.localeCompare(b.name))
})

const filterableRequisitors = computed(() => {
  const map = new Map()
  store.filterRequisitors.forEach(user => {
    const id = getLookupId(user, ['id', 'Id', 'userId', 'UserId', 'requisitorId', 'RequisitorId'])
    const found = filterUsers.value.find(item => String(getUserOptionId(item)) === String(id))
    const name = found ? getUserOptionLabel(found) : getLookupName(user, [
      'fullName',
      'FullName',
      'name',
      'Name',
      'username',
      'userName',
      'UserName',
      'requisitorName',
      'RequisitorName',
      'email',
      'Email',
    ])
    if (id && name && isLookupActive(user)) {
      map.set(String(id), name)
    }
  })

  return Array.from(map.entries())
    .map(([id, name]) => ({ id: Number(id), name: String(name) }))
    .filter(item => item.id && !isNaN(item.id))
    .sort((a, b) => a.name.localeCompare(b.name))
})

onBeforeUnmount(() => {
  clearTimeout(liveSearchTimer)
  window.removeEventListener('store-requisition-list:reset-filters', resetFiltersEvent)
})

watch(
  () => ({ ...store.filters }),
  () => {
    clearTimeout(liveSearchTimer)
    liveSearchTimer = setTimeout(() => {
      store.fetchStoreRequisitions(1)
    }, 350)
  },
  { deep: true }
)

const handleSearch = () => store.fetchStoreRequisitions(1)
const resetFilters = () => {
  store.resetFilters()
  store.fetchStoreRequisitions(1)
}

const handlePrint = async (id, refNo) => {
  try {
    pdfLoading.value = id
    const blob = await store.downloadSRPdf(id)
    const url = URL.createObjectURL(blob)
    window.open(url, '_blank')
    ElMessage.success('PDF opened successfully!')
  } catch (err) {
    showApiError(err, 'Failed to print Store Requisition')
  } finally {
    pdfLoading.value = null
  }
}

const handleDownloadListPdf = async () => {
  try {
    isListPdfLoading.value = true
    const blob = await store.downloadSRListPdf()
    const url = URL.createObjectURL(blob)
    window.open(url, '_blank')
    ElMessage.success('List PDF opened successfully!')
  } catch (err) {
    showApiError(err, 'Failed to download Store Requisitions List PDF')
  } finally {
    isListPdfLoading.value = false
  }
}

const handlePageChange = (page) => store.fetchStoreRequisitions(page)
const handlePageSizeChange = (size) => {
  pagination.value.per_page = size
  handlePageChange(1)
}

const firstValue = (source = {}, keys = [], fallback = '') => {
  for (const key of keys) {
    const value = source?.[key]
    if (value !== undefined && value !== null && value !== '') return value
  }
  return fallback
}

const getLookupId = (source = {}, keys = []) => {
  const id = Number(firstValue(source, keys, null))
  return Number.isFinite(id) && id > 0 ? id : null
}

const getLookupName = (source = {}, keys = []) => {
  const name = String(firstValue(source, keys, '') || '').trim()
  return name || ''
}

const findDepartmentFromStore = (id, name = '') => {
  const normalizedName = String(name || '').trim().toLowerCase()
  return departmentStore.departments.find(item => {
    const itemId = getLookupId(item, ['id', 'Id', 'departmentId', 'DepartmentId', 'hrmCompanyDepartmentId', 'HrmCompanyDepartmentId'])
    if (itemId && String(itemId) === String(id)) return true
    return normalizedName && getLookupName(item, ['name', 'Name', 'departmentName', 'DepartmentName']).toLowerCase() === normalizedName
  })
}

const isLookupActive = (source = {}) => {
  const value = firstValue(source, ['isActive', 'IsActive', 'active', 'Active', 'status', 'Status'], true)
  if (value === false || value === 0 || value === '0') return false
  if (String(value).toLowerCase() === 'false' || String(value).toLowerCase() === 'inactive') return false
  return true
}

const getRowId = (row = {}) => firstValue(row, ['id', 'Id', 'storeRequisitionId', 'StoreRequisitionId'], null)
const getRefNo = (row = {}) => firstValue(row, ['refNo', 'RefNo', 'ref_no', 'sr_no', 'srNo'], 'DRAFT')
const getRequisitionDate = (row = {}) => firstValue(row, ['requisitionDate', 'RequisitionDate', 'requisition_date', 'date', 'Date'], '')
const getPreferredDate = (row = {}) => firstValue(row, ['prefferedDeliveryDate', 'preferredDeliveryDate', 'PrefferedDeliveryDate', 'PreferredDeliveryDate'], '')
const getDepartmentId = (row = {}) => firstValue(row, ['hrmCompanyDepartmentId', 'HrmCompanyDepartmentId', 'departmentId', 'DepartmentId'], 'N/A')
const getDepartmentName = (row = {}) => {
  const name = firstValue(row, ['departmentName', 'DepartmentName', 'hrmCompanyDepartmentName', 'HrmCompanyDepartmentName'], null)
  if (name) return name
  const dept = row.department || row.Department || row.hrmCompanyDepartment || row.HrmCompanyDepartment
  if (dept && (dept.name || dept.Name)) return dept.name || dept.Name
  const id = getDepartmentId(row)
  if (id !== 'N/A' && id) {
    const found = departmentStore.departments.find(d => String(d.id) === String(id))
    if (found) return found.name
  }
  return id
}
const getCostCenterId = (row = {}) => {
  const val = firstValue(row, ['anfCostCenterId', 'AnfCostCenterId', 'costCenterId', 'CostCenterId'], 'N/A')
  if (val !== 'N/A' && costCenterStore.costCenters.length) {
    const found = costCenterStore.costCenters.find(c => String(c.id) === String(val))
    if (found) return found.name
  }
  return (!val || val === 0 || val === '0') ? 'N/A' : val
}

const getUserOptionId = (user = {}) => firstValue(user, ['id', 'Id', 'userId', 'UserId', 'uId', 'UId'], null)
const getUserOptionLabel = (user = {}) => {
  return firstValue(user, [
    'fullName',
    'FullName',
    'name',
    'Name',
    'username',
    'userName',
    'UserName',
    'email',
    'Email',
  ], `User #${getUserOptionId(user) ?? ''}`)
}

const getRequisitor = (row = {}) => {
  const name = firstValue(row, [
    'requisitorName',
    'RequisitorName',
    'requisitorFullName',
    'RequisitorFullName',
    'userName',
    'UserName',
    'createdByName',
    'CreatedByName',
  ], null)
  if (name) return name

  const requisitor = row.requisitorUser || row.RequisitorUser || row.user || row.User || row.requisitorInfo || row.RequisitorInfo
  if (requisitor) return getUserOptionLabel(requisitor)

  const val = firstValue(row, ['requisitor', 'Requisitor', 'requisitorId', 'RequisitorId', 'userId', 'UserId'], 'N/A')
  if (!isNaN(val) && val !== 'N/A' && filterUsers.value.length) {
    const found = filterUsers.value.find(u => String(getUserOptionId(u)) === String(val))
    if (found) return getUserOptionLabel(found)
  }
  return val
}
const getRemarks = (row = {}) => firstValue(row, ['remarks', 'Remarks'], '---')
const getStatusValue = (row = {}) => firstValue(row, ['status', 'Status'], null)
const getApprovalValue = (row = {}) => firstValue(row, ['isApproved', 'IsApproved', 'approval', 'Approval', 'approvalStatus', 'ApprovalStatus', 'approval_status', 'approved', 'Approved'], null)
const isCancelled = (row = {}) => [true, 'true', 'True', 1, '1', 'Yes', 'yes'].includes(firstValue(row, ['isCancelled', 'IsCancelled', 'is_cancelled', 'isCancel', 'IsCancel', 'cancelled', 'Cancelled', 'cancel', 'Cancel'], 0))
const getCancelledText = (row = {}) => isCancelled(row) ? 'Yes' : 'No'
const getCancelledClass = (row = {}) => isCancelled(row)
  ? 'bg-red-50 text-red-600 border border-red-100'
  : 'bg-gray-100 text-gray-600 border border-gray-200'
const isStatusZero = (row = {}) => {
  const status = getStatusValue(row)
  return status === 0 || status === '0' || status === 'Open'
}

const hasApprovalStarted = (row = {}) => {
  const value = row.approvalStarted ?? row.ApprovalStarted ?? row.hasApprovalStarted ?? row.HasApprovalStarted ?? false
  return value === true || value === 'true' || value === 1 || value === '1'
}

const canEdit = (row = {}) => {
  if (isCancelled(row)) return false

  if (row.canEdit !== undefined || row.CanEdit !== undefined) {
    const value = row.canEdit ?? row.CanEdit
    return value === true || value === 'true' || value === 1 || value === '1'
  }
  return isStatusZero(row) && !hasApprovalStarted(row) && !isApproved(row)
}

const getItemsCount = (row = {}) => {
  if (row.itemCount != null) return row.itemCount
  if (row.ItemCount != null) return row.ItemCount
  if (row.items_count != null) return row.items_count
  if (row.itemsCount != null) return row.itemsCount
  if (row.DetailsCount != null) return row.DetailsCount
  if (Array.isArray(row.details)) return row.details.length
  if (Array.isArray(row.Details)) return row.Details.length
  if (Array.isArray(row.items)) return row.items.length
  if (Array.isArray(row.Items)) return row.Items.length
  return 0
}

const formatDate = (value) => {
  if (!value) return 'N/A'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString()
}

const getStatusText = (row = {}) => {
  const title = firstValue(row, ['statusTitle', 'StatusTitle'], '')
  if (title) {
    if (['Cancelled', 'Canceled', 'cancelled', 'canceled'].includes(title)) return 'Canceled'
    return title
  }

  const status = getStatusValue(row)
  if (status === 0 || status === '0' || status === 'Open') return 'Open'
  if (status === 1 || status === '1' || status === 'Partial') return 'Partial'
  if (status === 2 || status === '2' || status === 'Closed') return 'Closed'
  if (status === 3 || status === '3' || status === 'Canceled' || status === 'Cancelled') return 'Canceled'
  return status == null ? 'Open' : String(status)
}

const getStatusClass = (status) => {
  if (status === 0 || status === '0' || status === 'Open') return 'bg-blue-100 text-blue-700 border border-blue-200'
  if (status === 1 || status === '1' || status === 'Partial') return 'bg-orange-100 text-orange-600 border border-orange-200'
  if (status === 2 || status === '2' || status === 'Closed') return 'bg-red-50 text-red-500 border border-red-100'
  if (status === 3 || status === '3' || status === 'Canceled' || status === 'Cancelled') return 'bg-red-100 text-red-600 border border-red-200'
  return 'bg-gray-100 text-gray-500 border border-gray-200'
}

const getApprovalText = (status) => {
  const text = String(status ?? '').toLowerCase()
  if (status === 0 || status === '0' || status === false || status === 'false' || text.includes('pending')) return 'Pending'
  if (status === 1 || status === '1' || status === true || status === 'true' || (text.includes('approved') && !text.includes('partial'))) return 'Fully Approved'
  if (status === 2 || status === '2' || text.includes('partial')) return 'Partially Approved'
  if (text.includes('reject')) return 'Rejected'
  return status == null ? 'Pending' : String(status)
}

const getApprovalClass = (status) => {
  const text = String(status ?? '').toLowerCase()
  if (status === 0 || status === '0' || status === false || status === 'false' || text.includes('pending')) return 'bg-orange-100 text-orange-600 border border-orange-200'
  if (status === 1 || status === '1' || status === true || status === 'true' || (text.includes('approved') && !text.includes('partial'))) return 'bg-green-100 text-green-700 border border-green-200'
  if (status === 2 || status === '2' || text.includes('partial')) return 'bg-blue-100 text-blue-700 border border-blue-200'
  if (text.includes('reject')) return 'bg-red-50 text-red-500 border border-red-100'
  return 'bg-gray-100 text-gray-500 border border-gray-200'
}

const isApproved = (row = {}) => {
  const status = getApprovalValue(row)
  return status === 1 || status === '1' || status === true || status === 'true' || status === 'Approved'
}

const handleDelete = async (id) => {
  if (!id) {
    ElMessage.error('Store requisition id not found')
    return
  }

  try {
    await ElMessageBox.confirm('Are you sure to delete this store requisition?', 'Warning', {
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      type: 'warning',
    })
    await store.deleteStoreRequisition(id)
    ElMessage.success('Store requisition deleted successfully!')
  } catch (error) {
    if (error !== 'cancel') {
      showApiError(error, 'Delete failed')
    }
  }
}
</script>

<style scoped>
.store-requisition-list {
  background-color: #f9fafb;
  min-height: 100vh;
  color: #374151;
}

.th {
  border: 1px solid #1e40af;
  padding: 0.2rem 0.5rem;
  text-align: left;
  white-space: nowrap;
  background-color: var(--table-header-bg);
  color: var(--table-header-color);
}

.td {
  padding: 0.2rem 0.5rem;
  white-space: nowrap;
}

.status-badge {
  padding: 0.125rem 0.5rem;
  border-radius: 0.25rem;
  font-size: 10px;
  text-transform: uppercase;
  font-weight: 900;
}

.store-requisition-filter-form :deep(.el-form-item) {
  margin-right: 4px;
}

.store-requisition-filter-form :deep(.el-form-item__label) {
  padding-right: 4px;
  font-size: 11px;
  font-weight: 600;
  line-height: 24px;
}

.list-loading-wrap {
  position: relative;
}

/* PermissionView-like compact transaction table */
.list-loading-wrap {
  width: 100%;
  max-height: calc(100vh - 15em);
  overflow: auto;
  border: 1px solid #dbe3ef;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

.list-loading-wrap table {
  width: 100%;
  table-layout: fixed;
  min-width: 900px;
  font-size: 12px;
  line-height: 1.4;
}

.th {
  border: 1px solid #e2e8f0;
  padding: 5px 8px;
  background-color: var(--table-header-bg);
  color: var(--table-header-color);
  text-transform: uppercase;
  font-size: 12px;
  font-weight: 700;
  line-height: 1.35;
  white-space: normal;
  word-break: break-word;
  overflow-wrap: anywhere;
  position: sticky;
  top: 0;
  z-index: 20;
}

.td {
  border: 1px solid #f1f5f9;
  padding: 4px 8px;
  background-color: var(--table-body-bg);
  color: var(--table-body-color);
  vertical-align: middle;
  font-size: 12px;
  line-height: 1.45;
  white-space: normal;
  word-break: break-word;
  overflow-wrap: anywhere;
}

tbody tr:nth-child(even) .td {
  background-color: #f8fafc;
}

tbody tr:hover .td {
  background-color: #eff6ff;
}

tbody tr.cancelled-row .td,
tbody tr.cancelled-row:nth-child(even) .td,
tbody tr.cancelled-row:hover .td {
  background-color: #fee2e2;
  color: #991b1b;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  max-width: 100%;
  white-space: normal;
  line-height: 1.25;
}
</style>
