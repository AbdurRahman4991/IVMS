<template>
  <div class="mob">
    <!-- Header -->
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-semibold text-gray-700">Common Pending Approvals</h2>
      <el-button class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none font-bold" @click="$router.push('/common-approval/dashboard')">Dashboard</el-button>
    </div>

    <!-- Filter Toolbar -->
    <div class="bg-white px-3 py-2 border border-gray-200 rounded shadow-sm mb-4">
      <el-form :inline="true" :model="store.filters" size="small" class="approval-filter-form">
        <el-form-item label="Type" class="!mb-1">
          <el-select v-model="store.filters.TransactionType" placeholder="Select Type" clearable class="!w-64" @change="onSearch">
            <el-option 
              v-for="t in store.types" 
              :key="t.transactionType" 
              :label="`${t.transactionName} (${t.transactionType})`" 
              :value="t.transactionType" 
            />
          </el-select>
        </el-form-item>

        <el-form-item label="Ref No" class="!mb-1">
          <el-input v-model="store.filters.RefNo" placeholder="Ref No" clearable class="!w-32" />
        </el-form-item>

        <el-form-item label="From" class="!mb-1">
          <el-date-picker v-model="store.filters.FromDate" type="date" placeholder="From" value-format="YYYY-MM-DD" class="!w-32" />
        </el-form-item>

        <el-form-item label="To" class="!mb-1">
          <el-date-picker v-model="store.filters.ToDate" type="date" placeholder="To" value-format="YYYY-MM-DD" class="!w-32" />
        </el-form-item>

        <el-form-item label="Search" class="!mb-1">
          <el-input v-model="store.filters.SearchTerm" placeholder="Search..." clearable class="!w-44" />
        </el-form-item>

        <el-form-item class="!mb-1">
          <el-button type="primary" @click="onSearch" :loading="store.loading">Search</el-button>
          <el-button class="!bg-[var(--reset-btn-bg)] !text-[var(--reset-btn-color)] !border-none" @click="resetFilters">Reset</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- Table Section -->
    <div v-loading="store.loading" class="approval-table-shell border border-gray-200 rounded-lg bg-white shadow-sm overflow-hidden">
      <table class="w-full border-collapse table-fixed text-[12px]">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase font-black">
          <tr>
            <th class="th w-[50px] text-center border-gray-100">SL</th>
            <th class="th w-[110px]">Ref No</th>
            <th class="th w-[60px]">Type</th>
            <th class="th w-[90px]">Date</th>
            <th class="th">Department</th>
            <th class="th">Supplier/Warehouse</th>
            <th class="th">Requested By</th>
            <th class="th w-[90px] text-center">Status</th>
            <th class="th w-[110px] text-center">Appr. Status</th>
            <th class="th w-[260px] text-center">Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, index) in store.pendingItems" :key="index" class="hover:bg-blue-50">
            <td class="td text-center font-bold text-gray-400">{{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}</td>
            <td class="td font-bold text-blue-700">{{ getMap(row, 'refNo') }}</td>
            <td class="td"><span class="px-2 py-0.5 rounded bg-gray-100 font-bold text-[10px]">{{ getMap(row, 'type') }}</span></td>
            <td class="td">{{ formatDate(getMap(row, 'date')) }}</td>
            <td class="td overflow-wrap-anywhere">{{ getMap(row, 'department') }}</td>
            <td class="td overflow-wrap-anywhere">{{ getMap(row, 'supplier') || getMap(row, 'warehouse') || 'N/A' }}</td>
            <td class="td">{{ getMap(row, 'requestedBy') }}</td>
            <td class="td text-center">
              <span class="px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 font-semibold text-[10px]">{{ getMap(row, 'status') }}</span>
            </td>
            <td class="td text-center">
              <span class="px-2 py-0.5 rounded-full bg-orange-50 text-orange-600 font-semibold text-[10px]">{{ getMap(row, 'approvalStatus') }}</span>
            </td>
            <td class="td text-center">
              <div class="flex flex-wrap justify-center gap-1">
                <el-button size="small" :icon="InfoFilled" @click="showDetails(row)" title="Details" />
                <el-button size="small" :icon="Timer" @click="showHistory(row)" title="History" />
                <el-button size="small" class="!bg-green-600 !text-white !border-none" :disabled="row.canApprove === false" @click="openActionModal(row, 'Approve')">Appr</el-button>
                <el-button size="small" class="!bg-orange-500 !text-white !border-none" :disabled="row.canSendBack === false" @click="openActionModal(row, 'SendBack')">Back</el-button>
              </div>
            </td>
          </tr>
          <tr v-if="!store.loading && store.pendingItems.length === 0">
            <td colspan="10" class="td text-center text-gray-400 py-10 italic">No common pending approvals found.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div v-if="store.pagination.total > 0 && store.pagination.last_page > 1" class="mt-4 flex justify-end">
      <el-pagination
        background
        layout="total, sizes, prev, pager, next"
        :current-page="store.pagination.current_page"
        :page-size="store.pagination.per_page"
        :total="store.pagination.total"
        @current-change="onPageChange"
        @size-change="onSizeChange"
      />
    </div>

    <!-- Details Modal -->
    <el-dialog v-model="detailsModal.open" title="Transaction Details" width="90%" :style="{ maxWidth: '800px' }" destroy-on-close>
      <div v-loading="detailsModal.loading" class="grid grid-cols-1 md:grid-cols-2 gap-4 p-2">
        <div v-for="(val, key) in detailsModal.data" :key="key" class="border-b pb-1">
          <span class="text-[10px] uppercase font-bold text-gray-400 block">{{ formatKey(key) }}</span>
          <span class="text-sm font-semibold text-gray-700 whitespace-normal break-words leading-snug">{{ val || 'N/A' }}</span>
        </div>
      </div>
    </el-dialog>

    <!-- History Modal -->
    <el-dialog v-model="historyModal.open" title="Approval History" width="90%" :style="{ maxWidth: '750px' }" destroy-on-close>
      <div v-loading="historyModal.loading" class="p-2 overflow-x-auto">
        <table class="w-full border-collapse text-[12px]">
          <thead class="bg-gray-100 text-gray-600 uppercase font-black">
            <tr>
              <th class="p-2 border-b w-12 text-center">SL</th>
              <th class="p-2 border-b text-left">Level</th>
              <th class="p-2 border-b text-left">User</th>
              <th class="p-2 border-b text-center">Action</th>
              <th class="p-2 border-b text-left">Remarks</th>
              <th class="p-2 border-b text-center w-24">Date</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(h, idx) in historyModal.list" :key="idx" class="hover:bg-gray-50">
              <td class="p-2 border-b text-center">{{ idx + 1 }}</td>
              <td class="p-2 border-b font-bold">{{ h.processLevelName || h.level || 'N/A' }}</td>
              <td class="p-2 border-b font-semibold text-gray-700">{{ h.userName || h.user || 'N/A' }}</td>
              <td class="p-2 border-b text-center">
                  <el-tag size="small" :type="getActionTagType(h.action)">{{ h.action || 'N/A' }}</el-tag>
              </td>
              <td class="p-2 border-b text-gray-500 italic whitespace-normal break-words leading-snug">{{ h.remarks || 'No remarks' }}</td>
              <td class="p-2 border-b text-center text-gray-400">{{ formatDate(h.date || h.actionDate) }}</td>
            </tr>
            <tr v-if="historyModal.list.length === 0">
                <td colspan="6" class="p-10 text-center text-gray-400">No history found.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </el-dialog>

    <!-- Action Modal -->
    <el-dialog v-model="actionModal.open" :title="actionModal.title" width="90%" :style="{ maxWidth: '450px' }" destroy-on-close>
      <div class="p-2">
        <div class="mb-4 bg-gray-50 p-3 rounded border border-gray-100">
            <p class="text-xs uppercase font-bold text-gray-400 mb-1">Transaction</p>
            <p class="text-sm font-black text-blue-700">{{ actionModal.refNo }} <span class="ml-2 px-2 py-0.5 rounded bg-blue-100 text-blue-600 text-[10px]">{{ actionModal.typeName }}</span></p>
        </div>

        <el-form label-position="top">
            <el-form-item v-if="actionModal.action === 'Reassign'" label="Reassign To User" required>
                <el-select v-model="actionModal.reassignToUserId" placeholder="Select User" class="w-full" filterable>
                    <el-option v-for="u in userStore.users" :key="u.id" :label="u.username || u.name" :value="u.id" />
                </el-select>
            </el-form-item>

            <el-form-item v-if="actionModal.action === 'SendBack'" label="Send Back To Stage">
                <el-select v-model="actionModal.toStage" placeholder="Default: previous stage" class="w-full" clearable>
                    <el-option v-for="s in sendBackStageOptions" :key="s.level" :label="`Stage ${s.level}`" :value="s.level" />
                </el-select>
            </el-form-item>

            <el-form-item label="Remarks" :required="isRemarksRequired">
                <el-input 
                    v-model="actionModal.remarks" 
                    type="textarea" 
                    :rows="3" 
                    placeholder="Enter approval remarks..." 
                />
                <p v-if="actionModal.error" class="text-xs text-red-500 font-bold mt-1">{{ actionModal.error }}</p>
            </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <el-button @click="actionModal.open = false">Cancel</el-button>
        <el-button 
          :class="actionModal.btnClass" 
          class="!text-white !border-none font-bold" 
          :loading="store.submitting"
          @click="submitAction"
        >
          Confirm {{ actionModal.action }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch, computed } from 'vue'
import { useCommonApprovalStore } from '@/stores/commonApprovalStore'
import { useUserStore } from '@/stores/user/userStore'
import { InfoFilled, Timer } from '@element-plus/icons-vue'
import commonApprovalService from '@/services/commonApprovalService'
import toastr from 'toastr'

const store = useCommonApprovalStore()
const userStore = useUserStore()

// Modals
const detailsModal = reactive({ open: false, loading: false, data: {} })
const historyModal = reactive({ open: false, loading: false, list: [] })
const actionModal = reactive({ 
    open: false, action: '', title: '', btnClass: '', 
    remarks: '', error: '', refNo: '', typeName: '',
    approvalId: null, documentId: null, type: '', reassignToUserId: null,
    currentLevel: 1, toStage: null
})

const isRemarksRequired = computed(() => ['Reject', 'SendBack', 'Reassign'].includes(actionModal.action))
const defaultSendBackStage = computed(() => Math.max(Number(actionModal.currentLevel || 1) - 1, 1))
const sendBackStageOptions = computed(() => Array.from(
    { length: Math.max(Number(actionModal.currentLevel || 1) - 1, 0) },
    (_, idx) => ({ level: idx + 1 })
))

// Methods
const onSearch = () => store.fetchPending(1)
const onPageChange = (p) => store.fetchPending(p)
const onSizeChange = (s) => { store.pagination.per_page = s; onSearch(); }
const resetFilters = () => { store.resetFilters(); onSearch(); }

const getMap = (row, field) => {
    const map = {
    approvalId: ['transactionApprovalId', 'TransactionApprovalId', 'approvalId', 'masterId', 'id'],
    documentId: ['documentId', 'transactionPkid', 'TransactionPKId', 'transactionPKId', 'transactionId', 'TransactionId', 'refId', 'pkid', 'id'],
    type: ['transactionType', 'type'],
    refNo: ['refNo', 'RefNo', 'referenceNo', 'transactionNo', 'no'],
    date: ['date', 'transactionDate', 'requisitionDate', 'entryDate', 'createdDate'],
    department: ['departmentName', 'department', 'hrmCompanyDepartmentName'],
    supplier: ['supplierName', 'supplier', 'vendorName'],
    warehouse: ['warehouseName', 'warehouse'],
    requestedBy: ['requestedByName', 'requestedBy', 'requisitorName', 'createdByName'],
    status: ['statusTitle', 'statusName', 'status'],
    approvalStatus: ['approvalStatusTitle', 'approvalStatus', 'approvalStatusName'],
    currentLevel: ['currentLevel', 'CurrentLevel', 'approvalStage', 'ApprovalStage']
  }
  const keys = map[field] || []
  for (const k of keys) {
    if (row[k] !== undefined && row[k] !== null) return row[k]
  }
  return ''
}

const formatDate = (d) => {
  if (!d) return 'N/A'
  try { return new Date(d).toLocaleDateString() } catch { return d }
}

const formatKey = (k) => k.replace(/([A-Z])/g, ' $1').toUpperCase()

const getActionTagType = (action) => {
    if (!action) return 'info'
    const a = action.toLowerCase()
    if (a.includes('approve')) return 'success'
    if (a.includes('reject')) return 'danger'
    if (a.includes('hold')) return 'warning'
    if (a.includes('forward')) return 'primary'
    return 'info'
}

const showDetails = async (row) => {
    const id = getMap(row, 'documentId')
    const type = getMap(row, 'type')
    detailsModal.open = true
    detailsModal.loading = true
    try {
        const res = await commonApprovalService.getApprovalDetails(type, id)
        detailsModal.data = res.data?.data || res.data || {}
    } catch {
        toastr.error("Failed to load details")
    } finally {
        detailsModal.loading = false
    }
}

const showHistory = async (row) => {
    const id = getMap(row, 'documentId')
    const type = getMap(row, 'type')
    historyModal.open = true
    historyModal.loading = true
    try {
        const res = await commonApprovalService.getApprovalHistory(type, id)
        historyModal.list = Array.isArray(res.data) ? res.data : (res.data?.data || [])
    } catch {
        toastr.error("Failed to load history")
    } finally {
        historyModal.loading = false
    }
}

const openActionModal = (row, action) => {
    actionModal.action = action
    actionModal.remarks = ''
    actionModal.error = ''
    actionModal.reassignToUserId = null
    actionModal.toStage = null
    actionModal.refNo = getMap(row, 'refNo')
    actionModal.typeName = getMap(row, 'type')
    actionModal.approvalId = getMap(row, 'approvalId')
    actionModal.documentId = getMap(row, 'documentId')
    actionModal.type = getMap(row, 'type')
    actionModal.currentLevel = Number(getMap(row, 'currentLevel') || 1)

    const configs = {
        Approve: { title: 'Approve Transaction', btn: '!bg-green-600' },
        Reject: { title: 'Reject Transaction', btn: '!bg-red-600' },
        SendBack: { title: 'Send Back Transaction', btn: '!bg-orange-500' },
        Reassign: { title: 'Reassign Transaction', btn: '!bg-blue-600' }
    }
    const c = configs[action]
    actionModal.title = c.title
    actionModal.btnClass = c.btn
    actionModal.open = true
}

const submitAction = async () => {
    if (isRemarksRequired.value && !actionModal.remarks.trim()) {
        actionModal.error = 'Remarks are required for this action'
        return
    }
    if (actionModal.action === 'Reassign' && !actionModal.reassignToUserId) {
        actionModal.error = 'Please select a user to reassign to'
        return
    }

    const payload = {
        type: actionModal.type,
        transactionId: actionModal.documentId,
        action: actionModal.action === 'SendBack' ? 'RETURN' : actionModal.action.toUpperCase(),
        remarks: actionModal.remarks || '',
        toUserId: actionModal.action === 'Reassign' ? actionModal.reassignToUserId : null,
        toStage: actionModal.action === 'SendBack'
            ? (actionModal.toStage || defaultSendBackStage.value)
            : null,
        attachmentPath: null
    }

    try {
        await store.submitAction(payload)
        actionModal.open = false
        onSearch()
        store.fetchSummary()
    } catch (err) {
        console.error(err)
    }
}

onMounted(() => {
    store.fetchTypes()
    userStore.pagination.per_page = 1000
    userStore.fetchUsers()
    onSearch()
})

watch(() => store.filters.SearchTerm, () => onSearch())
</script>

<style scoped>
.approval-table-shell { max-height: calc(100vh - 18em); overflow-y: auto; }
.th { border: 1px solid #e2e8f0; padding: 6px 10px; background: var(--table-header-bg); color: var(--table-header-color); white-space: nowrap; z-index: 20; position: sticky; top: 0; }
.td { border: 1px solid #f1f5f9; padding: 6px 10px; white-space: normal; break-word: break-word; overflow-wrap: anywhere; line-height: 1.45; vertical-align: middle; }
.approval-filter-form :deep(.el-form-item) { margin-bottom: 4px; }
.approval-filter-form :deep(.el-form-item__label) { font-weight: 700; font-size: 11px; padding-right: 4px; }
</style>
