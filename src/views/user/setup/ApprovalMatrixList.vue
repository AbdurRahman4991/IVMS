<template>
  <div class="mob approval-page">
    <div class="flex justify-between items-center mb-4">
      <div>
        <h2 class="text-xl font-semibold text-gray-700">Approval List</h2>
        <p class="text-xs text-gray-500 mt-1">Pending approval, items, history and approval actions</p>
      </div>

      <div class="flex gap-2">
        <el-tooltip content="Back to Previous Page" placement="top">
          <el-button class="!bg-[var(--info-btn-bg)] !text-[var(--info-btn-color)] border-none hover:opacity-90 font-bold" @click="$router.back()">
            Back
          </el-button>
        </el-tooltip>
        <el-tooltip content="Submit New Approval" placement="top">
          <el-button class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold" @click="openSubmitDialog">
            Submit
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
      <div class="summary-box">
        <div class="summary-value">{{ enabledTypes.length }}</div>
        <div class="summary-label">Enabled Types</div>
      </div>
      <div class="summary-box">
        <div class="summary-value">{{ pendingList.length }}</div>
        <div class="summary-label">Pending List</div>
      </div>
      <div class="summary-box">
        <div class="summary-value">{{ pending.length }}</div>
        <div class="summary-label">My Pending</div>
      </div>
      <div class="summary-box">
        <div class="summary-value">{{ history.length }}</div>
        <div class="summary-label">History</div>
      </div>
    </div>

    <div class="bg-white px-3 py-2 border border-gray-200 rounded shadow-sm mb-4">
      <el-form :inline="true" :model="filters" size="small" class="approval-filter-form">
        <el-form-item label="Transaction Type" class="!mb-1">
          <el-select v-model="filters.TransactionType" placeholder="Transaction Type" clearable filterable class="!w-48">
            <el-option
              v-for="type in enabledTypes"
              :key="getTypeValue(type)"
              :label="getTypeLabel(type)"
              :value="getTypeValue(type)"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="From Date" class="!mb-1">
          <el-date-picker
            v-model="filters.FromDate"
            type="date"
            placeholder="From Date"
            format="DD-MMM-YYYY"
            value-format="YYYY-MM-DDTHH:mm:ss"
            class="!w-44"
            clearable
          />
        </el-form-item>

        <el-form-item label="To Date" class="!mb-1">
          <el-date-picker
            v-model="filters.ToDate"
            type="date"
            placeholder="To Date"
            format="DD-MMM-YYYY"
            value-format="YYYY-MM-DDTHH:mm:ss"
            class="!w-44"
            clearable
          />
        </el-form-item>

        <el-form-item label="Trans No" class="!mb-1">
          <el-input v-model="filters.TransNo" placeholder="Transaction no" clearable class="!w-48" />
        </el-form-item>

        <el-form-item class="!mb-1">
          <el-tooltip content="Refresh Data" placement="top">
            <el-button
              class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] !border-none hover:opacity-90 font-bold px-4"
              :loading="loading"
              @click="refreshCurrentTab"
            >
              Refresh
            </el-button>
          </el-tooltip>
        </el-form-item>

        <el-form-item class="!mb-1">
          <el-tooltip content="Clear All Filters" placement="top">
            <el-button
              class="!bg-[var(--reset-btn-bg)] !text-[var(--reset-btn-color)] !border-none hover:opacity-90 font-bold px-4"
              @click="resetFilters"
            >
              Reset
            </el-button>
          </el-tooltip>
        </el-form-item>
      </el-form>
    </div>

    <el-tabs v-model="activeTab" class="approval-tabs" @tab-change="loadActiveTab">
      <el-tab-pane label="Pending List" name="approval-pending-list" />
      <el-tab-pane label="Pending" name="pending" />
      <el-tab-pane label="Items" name="items" />
      <el-tab-pane label="History" name="history" />
      <el-tab-pane label="Enabled Types" name="approval-enabled-types" />
    </el-tabs>

    <div v-loading="loading" class="approval-table-shell hidden md:block">
      <table v-if="activeTab !== 'approval-enabled-types'" class="approval-list-table min-w-full table-fixed border-collapse">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase font-black">
          <tr>
            <th class="th w-[70px] text-center">SL</th>
            <th class="th w-[140px]">Reference</th>
            <th class="th w-[150px]">Type</th>
            <th class="th min-w-[180px]">Document</th>
            <th class="th w-[150px]">Requester</th>
            <th class="th w-[120px] text-center">Status</th>
            <th class="th w-[140px]">Date</th>
            <th class="th min-w-[220px]">Remarks</th>
            <th class="th w-[230px] text-center">Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, index) in currentRows" :key="getRowId(row) || index" class="approval-table-row">
            <td class="td text-center font-semibold text-gray-600">{{ getSerial(index) }}</td>
            <td class="td font-semibold text-slate-800">{{ getReference(row) }}</td>
            <td class="td">{{ getApprovalType(row) }}</td>
            <td class="td">{{ getDocumentName(row) }}</td>
            <td class="td">{{ getRequester(row) }}</td>
            <td class="td text-center">
              <span :class="getStatusClass(getStatus(row))" class="status-badge">{{ getStatusText(getStatus(row)) }}</span>
            </td>
            <td class="td">{{ formatDate(getDate(row)) }}</td>
            <td class="td">{{ getRemarks(row) }}</td>
            <td class="td text-center">
              <div v-if="availableActions.length" class="flex justify-center gap-1 flex-wrap">
                <el-button
                  v-for="action in availableActions"
                  :key="action.value"
                  size="small"
                  :class="['action-btn', action.value]"
                  @click="openActionDialog(action.value, row)"
                >
                  {{ action.label }}
                </el-button>
              </div>
              <div v-else class="text-gray-400 font-semibold">
                N/A
              </div>
            </td>
          </tr>
          <tr v-if="!loading && currentRows.length === 0">
            <td colspan="9" class="td text-center text-gray-500 py-8">No approval records found.</td>
          </tr>
        </tbody>
      </table>

      <table v-else class="approval-list-table min-w-full table-fixed border-collapse">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase font-black">
          <tr>
            <th class="th w-[70px] text-center">SL</th>
            <th class="th">Type Name</th>
            <th class="th w-[180px]">Type Code</th>
            <th class="th w-[130px] text-center">Status</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(type, index) in enabledTypes" :key="getTypeValue(type) || index" class="approval-table-row">
            <td class="td text-center font-semibold text-gray-600">{{ index + 1 }}</td>
            <td class="td font-semibold text-slate-800">{{ getTypeLabel(type) }}</td>
            <td class="td">{{ getTypeValue(type) }}</td>
            <td class="td text-center">
              <span class="status-badge bg-green-100 text-green-700 border border-green-200">Enabled</span>
            </td>
          </tr>
          <tr v-if="!loading && enabledTypes.length === 0">
            <td colspan="4" class="td text-center text-gray-500 py-8">No enabled approval types found.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-loading="loading" class="md:hidden mt-4 space-y-4 pb-20">
      <template v-if="activeTab !== 'approval-enabled-types'">
        <div v-for="(row, index) in currentRows" :key="'card-' + (getRowId(row) || index)" class="bg-white p-4 rounded-xl shadow border border-gray-100 flex flex-col gap-3">
          <div class="flex justify-between items-start">
            <span class="text-xs font-bold text-gray-400">#{{ getSerial(index) }}</span>
            <span :class="getStatusClass(getStatus(row))" class="status-badge">{{ getStatusText(getStatus(row)) }}</span>
          </div>
          <div>
            <h3 class="font-bold text-gray-800 text-lg leading-tight">{{ getReference(row) }}</h3>
            <p class="text-xs font-bold text-blue-500 uppercase tracking-widest mt-1">{{ getApprovalType(row) }}</p>
          </div>
          <div class="text-sm text-gray-600 space-y-1">
            <p><strong>Document:</strong> {{ getDocumentName(row) }}</p>
            <p><strong>Requester:</strong> {{ getRequester(row) }}</p>
            <p><strong>Date:</strong> {{ formatDate(getDate(row)) }}</p>
          </div>
          <div v-if="availableActions.length" class="mt-2 flex justify-end gap-2 flex-wrap border-t pt-3">
            <el-button
              v-for="action in availableActions"
              :key="'mobile-' + action.value"
              size="small"
              :class="['action-btn', action.value]"
              @click="openActionDialog(action.value, row)"
            >
              {{ action.label }}
            </el-button>
          </div>
        </div>
        <div v-if="!loading && currentRows.length === 0" class="text-center text-gray-500 py-10">No approval records found.</div>
      </template>

      <template v-else>
        <div v-for="(type, index) in enabledTypes" :key="'type-' + (getTypeValue(type) || index)" class="bg-white p-4 rounded-xl shadow border border-gray-100">
          <div class="flex justify-between items-start">
            <span class="text-xs font-bold text-gray-400">#{{ index + 1 }}</span>
            <span class="status-badge bg-green-100 text-green-700 border border-green-200">Enabled</span>
          </div>
          <h3 class="font-bold text-gray-800 text-lg mt-2">{{ getTypeLabel(type) }}</h3>
          <p class="text-sm font-mono text-gray-500">{{ getTypeValue(type) }}</p>
        </div>
        <div v-if="!loading && enabledTypes.length === 0" class="text-center text-gray-500 py-10">No enabled approval types found.</div>
      </template>
    </div>

    <div v-if="activeTab !== 'approval-enabled-types' && currentPagination.total > 0" class="mt-4 flex justify-end">
      <el-pagination
        background
        layout="total, sizes, prev, pager, next"
        :total="currentPagination.total"
        :page-size="currentPagination.per_page"
        :page-sizes="[10, 25, 50, 100]"
        @size-change="onPageSizeChange"
        :current-page="currentPagination.current_page"
        @current-change="page => fetchTab(activeTab, page)"
      />
    </div>

    <el-dialog
      v-model="actionDialogVisible"
      width="95%"
      :style="{ maxWidth: '560px' }"
      :title="actionTitle"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <el-form label-position="top">
        <el-form-item label="Reference">
          <el-input :model-value="getReference(selectedRow)" readonly />
        </el-form-item>
        <el-form-item label="Remarks">
          <el-input v-model="actionForm.remarks" type="textarea" :rows="4" placeholder="Write remarks..." resize="none" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] !border-none font-bold px-6" @click="actionDialogVisible = false">
          Cancel
        </el-button>
        <el-button class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] !border-none font-bold px-8" :loading="actionSaving" @click="submitAction">
          Submit
        </el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="submitDialogVisible"
      width="95%"
      :style="{ maxWidth: '620px' }"
      title="Submit Approval"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <el-form label-position="top">
        <el-form-item label="Approval Type" required>
          <el-select v-model="submitForm.approvalType" placeholder="Select approval type" class="w-full" filterable clearable>
            <el-option
              v-for="type in enabledTypes"
              :key="getTypeValue(type)"
              :label="getTypeLabel(type)"
              :value="getTypeValue(type)"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="Document Id" required>
          <el-input v-model="submitForm.documentId" placeholder="Enter document id" />
        </el-form-item>
        <el-form-item label="Remarks">
          <el-input v-model="submitForm.remarks" type="textarea" :rows="4" placeholder="Write remarks..." resize="none" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] !border-none font-bold px-6" @click="submitDialogVisible = false">
          Cancel
        </el-button>
        <el-button class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] !border-none font-bold px-8" :loading="submitSaving" @click="submitApproval">
          Submit
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import api from '@/plugins/axios'

type ApprovalRow = Record<string, any>
type TabName = 'approval-pending-list' | 'pending' | 'items' | 'history' | 'approval-enabled-types'
type ApprovalAction = 'approve' | 'reject' | 'send-back' | 'resubmit'

const activeTab = ref<TabName>('approval-pending-list')
const loading = ref(false)
const actionSaving = ref(false)
const submitSaving = ref(false)
const actionDialogVisible = ref(false)
const submitDialogVisible = ref(false)
const selectedRow = ref<ApprovalRow | null>(null)
const selectedAction = ref<ApprovalAction>('approve')
let liveFilterTimer: ReturnType<typeof setTimeout> | null = null

const enabledTypes = ref<ApprovalRow[]>([])
const pendingList = ref<ApprovalRow[]>([])
const pending = ref<ApprovalRow[]>([])
const items = ref<ApprovalRow[]>([])
const history = ref<ApprovalRow[]>([])

const filters = reactive({
  TransactionType: '',
  FromDate: '',
  ToDate: '',
  TransNo: '',
})

const actionForm = reactive({
  remarks: '',
})

const submitForm = reactive({
  approvalType: '',
  documentId: '',
  remarks: '',
})

const defaultPagination = () => ({
  current_page: 1,
  last_page: 1,
  per_page: 10,
  total: 0,
})

const paginations = reactive<Record<string, ReturnType<typeof defaultPagination>>>({
  'approval-pending-list': defaultPagination(),
  pending: defaultPagination(),
  items: defaultPagination(),
  history: defaultPagination(),
})

const endpointMap: Record<TabName, string> = {
  'approval-pending-list': 'approvals/approval-pending-list',
  pending: 'approvals/pending',
  items: 'approvals/items',
  history: 'approvals/history',
  'approval-enabled-types': 'approvals/approval-enabled-types',
}

const actionEndpointMap: Record<ApprovalAction, string> = {
  approve: 'approvals/approve',
  reject: 'approvals/reject',
  'send-back': 'approvals/send-back',
  resubmit: 'approvals/resubmit',
}

const actionOptions: Record<ApprovalAction, { value: ApprovalAction; label: string }> = {
  approve: { value: 'approve', label: 'Approve' },
  reject: { value: 'reject', label: 'Reject' },
  'send-back': { value: 'send-back', label: 'Send Back' },
  resubmit: { value: 'resubmit', label: 'Resubmit' },
}

const currentRows = computed(() => {
  if (activeTab.value === 'approval-pending-list') return pendingList.value
  if (activeTab.value === 'pending') return pending.value
  if (activeTab.value === 'items') return items.value
  if (activeTab.value === 'history') return history.value
  return []
})

const currentPagination = computed(() => paginations[activeTab.value] || defaultPagination())

const availableActions = computed(() => {
  if (activeTab.value === 'history' || activeTab.value === 'approval-enabled-types') return []
  if (activeTab.value === 'items') return [actionOptions.resubmit]
  return [actionOptions.approve, actionOptions.reject, actionOptions['send-back']]
})

const actionTitle = computed(() => {
  const labels = {
    approve: 'Approve Request',
    reject: 'Reject Request',
    'send-back': 'Send Back Request',
    resubmit: 'Resubmit Request',
  }
  return labels[selectedAction.value]
})

onMounted(async () => {
  await Promise.all([
    fetchEnabledTypes(),
    fetchTab('approval-pending-list', 1),
  ])
})

onBeforeUnmount(() => {
  if (liveFilterTimer) clearTimeout(liveFilterTimer)
})

watch(
  () => ({ ...filters }),
  () => {
    if (liveFilterTimer) clearTimeout(liveFilterTimer)
    liveFilterTimer = setTimeout(() => {
      fetchTab(activeTab.value, 1)
    }, 350)
  },
  { deep: true }
)

function normalizeItems(payload: any) {
  const root = payload?.data ?? payload ?? {}
  const data = root?.data ?? root?.Data ?? root
  const nested = data?.data ?? data?.Data ?? data

  if (Array.isArray(nested?.items)) return nested.items
  if (Array.isArray(nested?.Items)) return nested.Items
  if (Array.isArray(data?.items)) return data.items
  if (Array.isArray(data?.Items)) return data.Items
  if (Array.isArray(root?.items)) return root.items
  if (Array.isArray(root?.Items)) return root.Items
  if (Array.isArray(nested)) return nested
  if (Array.isArray(data)) return data
  if (Array.isArray(root)) return root
  return []
}

function normalizePagination(payload: any, fallbackPerPage = 10) {
  const root = payload?.data ?? payload ?? {}
  const data = root?.data ?? root?.Data ?? root
  const nested = data?.data ?? data?.Data ?? data
  const rows = normalizeItems(payload)
  return {
    current_page: Number(nested.pageNumber ?? nested.PageNumber ?? data.pageNumber ?? data.PageNumber ?? data.current_page ?? data.currentPage ?? 1),
    last_page: Number(nested.totalPages ?? nested.TotalPages ?? data.totalPages ?? data.TotalPages ?? data.last_page ?? data.lastPage ?? 1),
    per_page: Number(nested.pageSize ?? nested.PageSize ?? data.pageSize ?? data.PageSize ?? data.per_page ?? data.perPage ?? fallbackPerPage),
    total: Number(nested.totalCount ?? nested.TotalCount ?? data.totalCount ?? data.TotalCount ?? data.total ?? rows.length ?? 0),
  }
}

function cleanParams(params: Record<string, any>) {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined)
  )
}

function buildFetchParams(tab: TabName, page: number) {
  const baseParams = {
    PageNumber: page,
    PageSize: paginations[tab]?.per_page || 10,
  }

  if (tab === 'approval-enabled-types') return cleanParams({})
  if (tab !== 'approval-pending-list') return cleanParams(baseParams)

  return cleanParams({
    ...baseParams,
    TransactionType: filters.TransactionType,
    FromDate: filters.FromDate,
    ToDate: filters.ToDate,
    TransNo: filters.TransNo,
  })
}

async function fetchEnabledTypes() {
  loading.value = true
  try {
    const res = await api.get(endpointMap['approval-enabled-types'])
    enabledTypes.value = normalizeItems(res)
  } catch (error: any) {
    ElMessage.error(error.response?.data?.message || 'Failed to load enabled approval types')
  } finally {
    loading.value = false
  }
}

function isTabName(tab: unknown): tab is TabName {
  return typeof tab === 'string' && Object.prototype.hasOwnProperty.call(endpointMap, tab)
}

async function fetchTab(tab: TabName, page = 1) {
  if (tab === 'approval-enabled-types') {
    await fetchEnabledTypes()
    return
  }

  loading.value = true
  try {
    const res = await api.get(endpointMap[tab], {
      params: buildFetchParams(tab, page),
    })
    const rows = normalizeItems(res)
    if (tab === 'approval-pending-list') pendingList.value = rows
    if (tab === 'pending') pending.value = rows
    if (tab === 'items') items.value = rows
    if (tab === 'history') history.value = rows
    paginations[tab] = normalizePagination(res, paginations[tab]?.per_page || 10)
  } catch (error: any) {
    ElMessage.error(error.response?.data?.message || 'Failed to load approval data')
  } finally {
    loading.value = false
  }
}

function loadActiveTab(tab: string | number) {
  if (!isTabName(tab)) return
  fetchTab(tab, paginations[tab]?.current_page || 1)
}

function onPageSizeChange(size: number) {
  if (activeTab.value === 'approval-enabled-types') return
  paginations[activeTab.value].per_page = size
  fetchTab(activeTab.value, 1)
}

function refreshCurrentTab() {
  if (activeTab.value === 'approval-enabled-types') {
    fetchEnabledTypes()
  } else {
    fetchTab(activeTab.value, currentPagination.value.current_page || 1)
  }
}

function resetFilters() {
  filters.TransactionType = ''
  filters.FromDate = ''
  filters.ToDate = ''
  filters.TransNo = ''
  fetchTab(activeTab.value, 1)
}

function openActionDialog(action: ApprovalAction, row: ApprovalRow) {
  selectedAction.value = action
  selectedRow.value = row
  actionForm.remarks = ''
  actionDialogVisible.value = true
}

function openSubmitDialog() {
  submitForm.approvalType = ''
  submitForm.documentId = ''
  submitForm.remarks = ''
  submitDialogVisible.value = true
}

async function submitAction() {
  if (!selectedRow.value) return

  actionSaving.value = true
  try {
    const id = getRowId(selectedRow.value)
    if (!id) {
      ElMessage.warning('Approval id not found for this row')
      return
    }

    await api.post(actionEndpointMap[selectedAction.value], cleanParams({
      approvalId: id,
      ApprovalId: id,
      approvalItemId: getApprovalItemId(selectedRow.value),
      ApprovalItemId: getApprovalItemId(selectedRow.value),
      requestId: getRequestId(selectedRow.value),
      RequestId: getRequestId(selectedRow.value),
      documentId: getDocumentId(selectedRow.value),
      DocumentId: getDocumentId(selectedRow.value),
      transactionType: getApprovalType(selectedRow.value),
      TransactionType: getApprovalType(selectedRow.value),
      id,
      remarks: actionForm.remarks,
      Remarks: actionForm.remarks,
      comment: actionForm.remarks,
      Comment: actionForm.remarks,
    }))
    ElMessage.success('Approval action completed successfully')
    actionDialogVisible.value = false
    await Promise.all([
      fetchTab('approval-pending-list', paginations['approval-pending-list'].current_page || 1),
      activeTab.value !== 'approval-pending-list' && activeTab.value !== 'approval-enabled-types'
        ? fetchTab(activeTab.value, currentPagination.value.current_page || 1)
        : Promise.resolve(),
    ])
  } catch (error: any) {
    ElMessage.error(error.response?.data?.message || 'Approval action failed')
  } finally {
    actionSaving.value = false
  }
}

async function submitApproval() {
  if (!submitForm.approvalType) {
    ElMessage.warning('Please select approval type')
    return
  }

  if (!submitForm.documentId) {
    ElMessage.warning('Please enter document id')
    return
  }

  submitSaving.value = true
  try {
    const documentId = Number(submitForm.documentId) || submitForm.documentId
    await api.post('approvals/submit', cleanParams({
      approvalType: submitForm.approvalType,
      ApprovalType: submitForm.approvalType,
      transactionType: submitForm.approvalType,
      TransactionType: submitForm.approvalType,
      documentId,
      DocumentId: documentId,
      transId: documentId,
      TransId: documentId,
      remarks: submitForm.remarks,
      Remarks: submitForm.remarks,
    }))
    ElMessage.success('Approval submitted successfully')
    submitDialogVisible.value = false
    await fetchTab('approval-pending-list', 1)
  } catch (error: any) {
    ElMessage.error(error.response?.data?.message || 'Approval submit failed')
  } finally {
    submitSaving.value = false
  }
}

function firstValue(row: ApprovalRow | null | undefined, keys: string[], fallback = 'N/A') {
  if (!row) return fallback
  const key = keys.find(item => row[item] !== undefined && row[item] !== null && row[item] !== '')
  return key ? row[key] : fallback
}

function getRowId(row: ApprovalRow | null | undefined) {
  return firstValue(row, ['approvalId', 'ApprovalId', 'approvalItemId', 'ApprovalItemId', 'approvalRequestId', 'ApprovalRequestId', 'requestId', 'RequestId', 'id', 'Id', 'documentId', 'DocumentId'], null)
}

function getApprovalItemId(row: ApprovalRow | null | undefined) {
  return firstValue(row, ['approvalItemId', 'ApprovalItemId', 'itemId', 'ItemId', 'approvalDetailId', 'ApprovalDetailId'], null)
}

function getRequestId(row: ApprovalRow | null | undefined) {
  return firstValue(row, ['requestId', 'RequestId', 'approvalRequestId', 'ApprovalRequestId', 'approvalId', 'ApprovalId', 'id', 'Id'], null)
}

function getDocumentId(row: ApprovalRow | null | undefined) {
  return firstValue(row, ['documentId', 'DocumentId', 'transId', 'TransId', 'transactionId', 'TransactionId', 'sourceId', 'SourceId'], null)
}

function getReference(row: ApprovalRow | null | undefined) {
  return firstValue(row, ['referenceNo', 'ReferenceNo', 'refNo', 'RefNo', 'transNo', 'TransNo', 'transactionNo', 'TransactionNo', 'documentNo', 'DocumentNo', 'code', 'Code', 'id', 'Id'])
}

function getApprovalType(row: ApprovalRow | null | undefined) {
  return firstValue(row, ['approvalType', 'ApprovalType', 'transactionType', 'TransactionType', 'type', 'Type', 'documentType', 'DocumentType'])
}

function getDocumentName(row: ApprovalRow | null | undefined) {
  return firstValue(row, ['documentName', 'DocumentName', 'title', 'Title', 'name', 'Name', 'description', 'Description', 'particulars', 'Particulars'])
}

function getRequester(row: ApprovalRow | null | undefined) {
  return firstValue(row, ['requesterName', 'RequesterName', 'createdByName', 'CreatedByName', 'userName', 'UserName', 'requestedBy', 'RequestedBy', 'submittedBy', 'SubmittedBy'])
}

function getStatus(row: ApprovalRow | null | undefined) {
  return firstValue(row, ['status', 'Status', 'approvalStatus', 'ApprovalStatus', 'state', 'State'], 'Pending')
}

function getDate(row: ApprovalRow | null | undefined) {
  return firstValue(row, ['createdDate', 'CreatedDate', 'submittedDate', 'SubmittedDate', 'requestDate', 'RequestDate', 'date', 'Date'], '')
}

function getRemarks(row: ApprovalRow | null | undefined) {
  return firstValue(row, ['remarks', 'Remarks', 'comment', 'Comment', 'notes', 'Notes'], 'N/A')
}

function getTypeLabel(type: ApprovalRow) {
  return firstValue(type, ['name', 'Name', 'displayName', 'DisplayName', 'label', 'Label', 'typeName', 'TypeName', 'approvalType', 'ApprovalType', 'transactionType', 'TransactionType'])
}

function getTypeValue(type: ApprovalRow) {
  return firstValue(type, ['value', 'Value', 'code', 'Code', 'type', 'Type', 'approvalType', 'ApprovalType', 'transactionType', 'TransactionType', 'id', 'Id'], '')
}

function getSerial(index: number) {
  return ((currentPagination.value.current_page || 1) - 1) * (currentPagination.value.per_page || 10) + index + 1
}

function formatDate(value: any) {
  if (!value) return 'N/A'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  return date.toLocaleDateString()
}

function getStatusText(status: any) {
  if (status === true || status === 1) return 'Approved'
  if (status === false || status === 0) return 'Pending'
  return String(status || 'Pending')
}

function getStatusClass(status: any) {
  const text = getStatusText(status).toLowerCase()
  if (text.includes('approve')) return 'bg-green-100 text-green-700 border border-green-200'
  if (text.includes('reject')) return 'bg-red-100 text-red-700 border border-red-200'
  if (text.includes('send') || text.includes('back')) return 'bg-orange-100 text-orange-700 border border-orange-200'
  if (text.includes('resubmit')) return 'bg-blue-100 text-blue-700 border border-blue-200'
  return 'bg-yellow-100 text-yellow-700 border border-yellow-200'
}
</script>

<style scoped>
.summary-box {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 0.9rem;
  box-shadow: 0 1px 2px rgb(15 23 42 / 0.04);
}

.summary-value {
  font-size: 1.5rem;
  font-weight: 900;
  color: #1f2937;
  line-height: 1;
}

.summary-label {
  margin-top: 0.35rem;
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  color: #6b7280;
}

.approval-filter-form :deep(.el-form-item) {
  margin-right: 8px;
}

.approval-filter-form :deep(.el-form-item__label) {
  padding-right: 6px;
  font-size: 12px;
  font-weight: 600;
}

.approval-tabs :deep(.el-tabs__header) {
  margin-bottom: 0.75rem;
}

.approval-table-shell {
  width: 100%;
  max-height: calc(100vh - 15em);
  overflow: auto;
  border: 1px solid #dbe3ef;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

.approval-list-table {
  width: 100%;
  min-width: 1250px;
  font-size: 12px;
  line-height: 1.4;
}

.approval-list-table .th,
.approval-list-table .td,
.approval-list-table .status-badge,
.approval-list-table :deep(.el-button),
.approval-list-table :deep(.el-icon) {
  font-size: 12px;
  line-height: 1.4;
}

.th {
  border: 1px solid #e2e8f0;
  padding: 5px 8px;
  background-color: var(--table-header-bg);
  color: var(--table-header-color);
  text-transform: uppercase;
  font-weight: 700;
  position: sticky;
  top: 0;
  z-index: 20;
  white-space: nowrap;
}

.td {
  border: 1px solid #f1f5f9;
  padding: 4px 8px;
  background-color: var(--table-body-bg);
  color: var(--table-body-color);
  vertical-align: middle;
  white-space: normal;
  word-break: break-word;
  overflow-wrap: anywhere;
  line-height: 1.45;
}

.approval-table-row:nth-child(even) .td {
  background-color: #f8fafc;
}

.approval-table-row:hover .td {
  background-color: #eff6ff;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-weight: 600;
  text-transform: uppercase;
}

.action-btn {
  border: none !important;
  border-radius: 6px !important;
  font-weight: 800 !important;
}

.action-btn.approve {
  background: #dcfce7 !important;
  color: #15803d !important;
}

.action-btn.reject {
  background: #fee2e2 !important;
  color: #b91c1c !important;
}

.action-btn.send-back {
  background: #ffedd5 !important;
  color: #c2410c !important;
}

.action-btn.resubmit {
  background: #dbeafe !important;
  color: #1d4ed8 !important;
}
</style>
