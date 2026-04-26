<template>
  <div class="mob">
    <!-- Header -->
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-semibold text-gray-700">Pending Approvals</h2>
      <el-button class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none font-bold" @click="$router.push('/approvals/dashboard')">Dashboard</el-button>
    </div>

    <!-- Filter Toolbar -->
    <div class="bg-white px-3 py-2 border border-gray-200 rounded shadow-sm mb-4">
      <el-form :inline="true" :model="store.filters" size="small" class="approval-filter-form">
        <el-form-item label="Module" class="!mb-1">
          <el-select v-model="store.filters.TransactionType" placeholder="Select Module" clearable class="!w-44" @change="onSearch">
            <el-option 
              v-for="m in store.modules" 
              :key="m.transactionTypeId" 
              :label="m.displayName || m.transactionTypeName" 
              :value="m.transactionTypeName" 
            />
          </el-select>
        </el-form-item>

        <el-form-item label="Ref No" class="!mb-1">
          <el-input v-model="store.filters.RefNo" placeholder="Ref No" clearable class="!w-32" />
        </el-form-item>

        <el-form-item label="From" class="!mb-1">
          <el-date-picker v-model="store.filters.FromDate" type="date" placeholder="From Date" value-format="YYYY-MM-DD" class="!w-36" />
        </el-form-item>

        <el-form-item label="To" class="!mb-1">
          <el-date-picker v-model="store.filters.ToDate" type="date" placeholder="To Date" value-format="YYYY-MM-DD" class="!w-36" />
        </el-form-item>

        <el-form-item label="Search" class="!mb-1">
          <el-input v-model="store.filters.SearchTerm" placeholder="Global Search" clearable class="!w-48" />
        </el-form-item>

        <el-form-item class="!mb-1">
          <el-button type="primary" @click="onSearch" :loading="store.loading">Search</el-button>
          <el-button class="!bg-[var(--reset-btn-bg)] !text-[var(--reset-btn-color)] !border-none" @click="resetFilters">Reset</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- Table Section -->
    <div v-loading="store.loading" class="approval-table-shell overflow-hidden border border-gray-200 rounded-lg bg-white shadow-sm">
      <table class="w-full border-collapse table-fixed text-[12px]">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase font-black">
          <tr>
            <th class="th w-[50px] text-center border-gray-100">SL</th>
            <th class="th w-[120px]">Ref No</th>
            <th class="th w-[80px]">Type</th>
            <th class="th w-[100px]">Date</th>
            <th class="th">Department</th>
            <th class="th">Supplier/Warehouse</th>
            <th class="th">Requested By</th>
            <th class="th w-[100px] text-center">Status</th>
            <th class="th w-[120px] text-center">Appr. Status</th>
            <th class="th w-[240px] text-center">Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, index) in store.pendingList" :key="index" class="hover:bg-blue-50">
            <td class="td text-center font-bold text-gray-500">{{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}</td>
            <td class="td font-bold text-blue-700">{{ getMap(row, 'refNo') }}</td>
            <td class="td"><span class="px-2 py-0.5 rounded bg-gray-100 font-bold text-[10px]">{{ getMap(row, 'transactionType') }}</span></td>
            <td class="td">{{ formatDate(getMap(row, 'date')) }}</td>
            <td class="td overflow-wrap-anywhere">{{ getMap(row, 'department') }}</td>
            <td class="td overflow-wrap-anywhere">
              {{ getMap(row, 'supplier') || getMap(row, 'warehouse') || 'N/A' }}
            </td>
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
                <el-button size="small" :icon="List" @click="showItems(row)" title="Items" />
                <el-button size="small" :icon="Timer" @click="showHistory(row)" title="History" />
                <el-button size="small" class="!bg-green-600 !text-white !border-none" @click="openActionModal(row, 'approve')">Appr</el-button>
                <el-button size="small" class="!bg-red-600 !text-white !border-none" @click="openActionModal(row, 'reject')">Rej</el-button>
                <el-button size="small" class="!bg-orange-500 !text-white !border-none" @click="openActionModal(row, 'send-back')">Back</el-button>
              </div>
            </td>
          </tr>
          <tr v-if="!store.loading && store.pendingList.length === 0">
            <td colspan="10" class="td text-center text-gray-400 py-10 italic">No pending approvals found.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div v-if="store.pagination.total > 0" class="mt-4 flex justify-end">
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
    <el-dialog v-model="detailsModal.open" title="Approval Details" width="90%" :style="{ maxWidth: '800px' }" destroy-on-close>
      <div v-loading="detailsModal.loading" class="grid grid-cols-1 md:grid-cols-2 gap-4 p-2">
        <div v-for="(val, key) in detailsModal.data" :key="key" class="border-b pb-1">
          <span class="text-[10px] uppercase font-bold text-gray-400 block">{{ formatKey(key) }}</span>
          <span class="text-sm font-semibold text-gray-700 whitespace-normal break-words">{{ val || 'N/A' }}</span>
        </div>
      </div>
    </el-dialog>

    <!-- Items Modal -->
    <el-dialog v-model="itemsModal.open" title="Transaction Items" width="95%" :style="{ maxWidth: '1000px' }" destroy-on-close>
      <div v-loading="itemsModal.loading" class="overflow-x-auto border rounded">
        <table class="w-full border-collapse text-[12px]">
          <thead class="bg-gray-100 text-gray-600 uppercase font-black">
            <tr>
              <th class="p-2 border-b w-12 text-center">SL</th>
              <th class="p-2 border-b text-left">Item Name</th>
              <th class="p-2 border-b text-center w-24">Unit</th>
              <th class="p-2 border-b text-center w-24">Qty</th>
              <th class="p-2 border-b text-right w-24">Rate</th>
              <th class="p-2 border-b text-right w-24">Amount</th>
              <th class="p-2 border-b text-left">Remarks</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, idx) in itemsModal.list" :key="idx" class="hover:bg-gray-50">
              <td class="p-2 border-b text-center">{{ idx + 1 }}</td>
              <td class="p-2 border-b font-semibold whitespace-normal break-words">{{ item.itemName || item.item || item.name || 'N/A' }}</td>
              <td class="p-2 border-b text-center">{{ item.unitName || item.unit || 'N/A' }}</td>
              <td class="p-2 border-b text-center font-bold">{{ item.quantity || item.qty || 0 }}</td>
              <td class="p-2 border-b text-right">{{ item.rate || 0 }}</td>
              <td class="p-2 border-b text-right font-bold">{{ item.amount || (item.quantity * item.rate) || 0 }}</td>
              <td class="p-2 border-b text-gray-500 italic whitespace-normal break-words text-[11px]">{{ item.remarks || 'N/A' }}</td>
            </tr>
            <tr v-if="itemsModal.list.length === 0">
                <td colspan="7" class="p-10 text-center text-gray-400">No items found.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </el-dialog>

    <!-- History Modal -->
    <el-dialog v-model="historyModal.open" title="Approval History" width="90%" :style="{ maxWidth: '700px' }" destroy-on-close>
      <div v-loading="historyModal.loading" class="p-2">
          <div v-for="(h, idx) in historyModal.list" :key="idx" class="flex gap-4 mb-6 relative">
              <div class="flex flex-col items-center">
                  <div class="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold z-10">{{ idx + 1 }}</div>
                  <div v-if="idx < historyModal.list.length - 1" class="w-0.5 h-full bg-blue-100 absolute top-8"></div>
              </div>
              <div class="flex-1 bg-gray-50 p-3 rounded-lg border border-gray-100">
                  <div class="flex justify-between items-start mb-1">
                      <h4 class="font-bold text-gray-800">{{ h.userName || h.user || 'Unknown User' }}</h4>
                      <span class="text-[10px] bg-white px-2 py-0.5 rounded border font-semibold text-gray-500">{{ formatDate(h.date || h.actionDate) }}</span>
                  </div>
                  <p class="text-xs text-blue-600 font-bold uppercase mb-1">{{ h.processLevelName || h.level || 'Action' }}: {{ h.action || 'Submitted' }}</p>
                  <p class="text-[11px] text-gray-600 italic whitespace-normal break-words">"{{ h.remarks || 'No remarks provided' }}"</p>
              </div>
          </div>
          <div v-if="historyModal.list.length === 0" class="text-center py-10 text-gray-400 italic">No history found.</div>
      </div>
    </el-dialog>

    <!-- Action Modal (Approve/Reject/Send Back) -->
    <el-dialog v-model="actionModal.open" :title="actionModal.title" width="90%" :style="{ maxWidth: '450px' }" destroy-on-close>
      <div class="p-2">
        <p class="mb-4 text-sm text-gray-600">Are you sure you want to {{ actionModal.type }} this {{ actionModal.rowType }}? <br/><span class="font-bold text-blue-700">{{ actionModal.refNo }}</span></p>
        <el-input 
          v-model="actionModal.remarks" 
          type="textarea" 
          :rows="3" 
          placeholder="Enter remarks..." 
          class="mb-2"
        />
        <p v-if="actionModal.error" class="text-xs text-red-500 font-bold mb-2">{{ actionModal.error }}</p>
      </div>
      <template #footer>
        <el-button @click="actionModal.open = false">Cancel</el-button>
        <el-button 
          :class="actionModal.btnClass" 
          class="!text-white !border-none font-bold" 
          :loading="store.submitting"
          @click="submitAction"
        >
          Confirm {{ actionModal.type }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { useApprovalStore } from '@/stores/approvalStore'
import { InfoFilled, List, Timer } from '@element-plus/icons-vue'
import approvalService from '@/services/approvalService'
import toastr from 'toastr'

const store = useApprovalStore()

// Modals State
const detailsModal = reactive({ open: false, loading: false, data: {} })
const itemsModal = reactive({ open: false, loading: false, list: [] })
const historyModal = reactive({ open: false, loading: false, list: [] })
const actionModal = reactive({ 
  open: false, type: '', title: '', btnClass: '', 
  remarks: '', error: '', refNo: '', rowType: '',
  transactionPkid: null, transactionTypeId: null 
})

// Methods
const onSearch = () => store.fetchPendingList(1)
const onPageChange = (p) => store.fetchPendingList(p)
const onSizeChange = (s) => { store.pagination.per_page = s; onSearch(); }
const resetFilters = () => { store.resetFilters(); onSearch(); }

const getMap = (row, field) => {
  const map = {
    refNo: ['refNo', 'RefNo', 'referenceNo', 'transactionNo', 'mrrNo', 'prNo', 'poNo'],
    transactionType: ['transactionType', 'transactionTypeName', 'type'],
    date: ['date', 'transactionDate', 'requisitionDate', 'entryDate', 'mrrDate'],
    department: ['departmentName', 'department', 'hrmCompanyDepartmentName'],
    supplier: ['supplierName', 'supplier', 'vendorName'],
    warehouse: ['warehouseName', 'warehouse'],
    requestedBy: ['requestedByName', 'requestedBy', 'requisitorName', 'entryByName'],
    status: ['statusTitle', 'statusName', 'status'],
    approvalStatus: ['approvalStatusTitle', 'approvalStatus', 'approvalStatusName'],
    pkid: ['transactionPkid', 'refId', 'id', 'pkid']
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

const showDetails = async (row) => {
  const id = getMap(row, 'pkid')
  detailsModal.open = true
  detailsModal.loading = true
  try {
    const res = await approvalService.getApprovalDetails(id)
    detailsModal.data = res.data?.data || res.data || {}
  } catch {
    toastr.error("Failed to load details")
  } finally {
    detailsModal.loading = false
  }
}

const showItems = async (row) => {
  const id = getMap(row, 'pkid')
  const typeId = row.transactionTypeId || store.modules.find(m => m.transactionTypeName === getMap(row, 'transactionType'))?.transactionTypeId
  itemsModal.open = true
  itemsModal.loading = true
  try {
    const res = await approvalService.getApprovalItems({ transactionPkid: id, transactionTypeId: typeId })
    itemsModal.list = res.data?.data || res.data || []
  } catch {
    toastr.error("Failed to load items")
  } finally {
    itemsModal.loading = false
  }
}

const showHistory = async (row) => {
  const id = getMap(row, 'pkid')
  const typeId = row.transactionTypeId || store.modules.find(m => m.transactionTypeName === getMap(row, 'transactionType'))?.transactionTypeId
  historyModal.open = true
  historyModal.loading = true
  try {
    const res = await approvalService.getApprovalHistory({ transactionPkid: id, transactionTypeId: typeId })
    historyModal.list = res.data?.data || res.data || []
  } catch {
    toastr.error("Failed to load history")
  } finally {
    historyModal.loading = false
  }
}

const openActionModal = (row, type) => {
  actionModal.type = type
  actionModal.remarks = ''
  actionModal.error = ''
  actionModal.refNo = getMap(row, 'refNo')
  actionModal.rowType = getMap(row, 'transactionType')
  actionModal.transactionPkid = getMap(row, 'pkid')
  actionModal.transactionTypeId = row.transactionTypeId || store.modules.find(m => m.transactionTypeName === getMap(row, 'transactionType'))?.transactionTypeId
  
  if (type === 'approve') {
    actionModal.title = 'Approve Transaction'
    actionModal.btnClass = '!bg-green-600'
  } else if (type === 'reject') {
    actionModal.title = 'Reject Transaction'
    actionModal.btnClass = '!bg-red-600'
  } else {
    actionModal.title = 'Send Back Transaction'
    actionModal.btnClass = '!bg-orange-500'
  }
  actionModal.open = true
}

const submitAction = async () => {
  if ((actionModal.type === 'reject' || actionModal.type === 'send-back') && !actionModal.remarks.trim()) {
    actionModal.error = 'Remarks are required for this action'
    return
  }
  
  const payload = {
    transactionPkid: actionModal.transactionPkid,
    transactionTypeId: actionModal.transactionTypeId,
    remarks: actionModal.remarks
  }

  try {
    await store.performAction(actionModal.type, payload)
    actionModal.open = false
  } catch (err) {
    console.error(err)
  }
}

onMounted(() => {
  store.fetchModules()
  onSearch()
})

watch(() => store.filters.SearchTerm, () => {
  onSearch()
})
</script>

<style scoped>
.approval-table-shell { max-height: calc(100vh - 18em); overflow-y: auto; }
.th { border: 1px solid #e2e8f0; padding: 6px 10px; background: var(--table-header-bg); color: var(--table-header-color); white-space: nowrap; z-index: 20; position: sticky; top: 0; }
.td { border: 1px solid #f1f5f9; padding: 6px 10px; white-space: normal; break-word: break-word; overflow-wrap: anywhere; line-height: 1.4; vertical-align: middle; }
.approval-filter-form :deep(.el-form-item) { margin-bottom: 4px; }
.approval-filter-form :deep(.el-form-item__label) { font-weight: 700; font-size: 11px; padding-right: 4px; }
</style>
