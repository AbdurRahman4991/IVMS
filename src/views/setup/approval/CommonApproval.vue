<template>
  <div class="approval-dashboard bg-[#F8FAFC] min-h-screen">
    <!-- Top Navigation / Filters -->
    <header class="bg-white border-b border-gray-200 px-6 py-3 sticky top-0 z-50 shadow-sm">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div class="flex items-center gap-4">
          <div class="p-2 bg-blue-600 rounded-lg shadow-blue-200 shadow-lg">
            <el-icon class="text-white text-xl"><Stamp /></el-icon>
          </div>
          <h1 class="text-xl font-black text-[#1E293B] tracking-tight uppercase">Approval Dashboard</h1>
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <el-select v-model="store.filters.TransactionType" placeholder="Document Type" class="w-56" @change="handleTypeChange">
            <el-option v-for="t in store.types" :key="t.transactionType" :label="t.transactionName" :value="t.transactionType" />
          </el-select>

          <el-select v-model="store.filters.DepartmentId" placeholder="Department" class="w-48" clearable @change="fetchData">
            <!-- Options should come from another store, for now placeholder -->
          </el-select>

          <el-select v-model="store.filters.WarehouseId" placeholder="Warehouse" class="w-48" clearable @change="fetchData">
            <!-- Options should come from another store, for now placeholder -->
          </el-select>

          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="To"
            start-placeholder="Start Date"
            end-placeholder="End Date"
            class="!w-64"
            @change="handleDateChange"
          />

          <el-button type="primary" circle @click="fetchData" :loading="store.loading">
            <el-icon><Refresh /></el-icon>
          </el-button>

          <div class="flex items-center gap-2 ml-4">
            <el-tooltip content="Total pending approvals" placement="bottom">
              <el-badge :value="totalPendingCount" :max="999" type="danger" :hidden="totalPendingCount === 0">
                <el-button circle class="notification-bell" :aria-label="`Total pending approvals: ${totalPendingCount}`">
                  <el-icon><Bell /></el-icon>
                </el-button>
              </el-badge>
            </el-tooltip>
            <el-avatar :size="40" src="https://ui-avatars.com/api/?name=User&background=0D8ABC&color=fff" />
          </div>
        </div>
      </div>
    </header>
    
    <!-- Unified Summary Cards -->
    <div class="px-6 py-4 bg-white border-b border-gray-100 shadow-sm overflow-x-auto">
      <div class="flex items-center gap-6 min-w-max">
        <div v-for="card in summaryCards" :key="card.label" class="flex items-center gap-3 px-4 py-2 bg-gray-50 rounded-xl border border-gray-100 transition-all hover:shadow-md cursor-pointer">
          <div :class="['w-10 h-10 rounded-full flex items-center justify-center', card.iconBg, card.iconColor]">
              <el-icon class="text-xl"><component :is="card.icon" /></el-icon>
          </div>
          <div>
            <p class="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-tight">{{ card.label }}</p>
            <h3 class="text-lg font-black text-[#1E293B]">{{ card.value }}</h3>
          </div>
        </div>

        <div class="h-10 w-px bg-gray-200 mx-2"></div>

        <div v-for="type in store.summary.typeWiseCounts" :key="type.type" class="flex items-center gap-2 px-3 py-1 bg-blue-50/50 rounded-lg border border-blue-100/50">
           <span class="text-[10px] font-black text-blue-400 uppercase">{{ type.type }}</span>
           <span class="text-xs font-black text-blue-700">{{ type.pendingCount }}</span>
        </div>
      </div>
    </div>

    <div class="flex flex-col lg:flex-row h-[calc(100vh-65px)] overflow-hidden">
      <!-- Left Sidebar: Pending List -->
      <aside class="w-full lg:w-[350px] bg-white border-r border-gray-200 flex flex-col">
        <div class="p-4 border-b border-gray-100 bg-gray-50/50">
          <div class="flex items-center justify-between mb-3">
            <span class="text-sm font-bold text-[#64748B] uppercase tracking-wider">Pending Documents: {{ store.pagination.total }}</span>
            <el-tag effect="dark" type="warning" class="font-bold rounded-full">Needs Review</el-tag>
          </div>
          <el-input
            v-model="store.filters.RefNo"
            placeholder="Ref No"
            class="search-input"
            @input="debouncedFetch"
          >
            <template #prefix><el-icon><Search /></el-icon></template>
            <template #suffix>
              <el-select v-model="store.pagination.per_page" class="!w-16" @change="fetchData">
                <el-option label="10" :value="10" />
                <el-option label="20" :value="20" />
                <el-option label="50" :value="50" />
              </el-select>
            </template>
          </el-input>
        </div>

        <div class="flex-grow overflow-y-auto scrollbar-thin scrollbar-thumb-gray-200 p-2 space-y-2">
          <div 
            v-for="item in store.pendingItems" 
            :key="item.transactionApprovalId || item.id"
            class="document-card p-4 rounded-xl border-2 transition-all cursor-pointer relative"
            :class="selectedItemKey === getPendingItemKey(item) ? 'bg-blue-50 border-blue-500 shadow-md' : 'bg-white border-transparent hover:bg-gray-50 hover:border-gray-100'"
            @click="selectItem(item)"
          >
            <div class="flex items-start gap-3">
              <div class="w-2 h-2 rounded-full mt-2" :class="getStatusDotColor(item.status)"></div>
              <div class="flex-grow">
                <div class="flex justify-between items-start mb-1">
                  <h4 class="font-black text-[#1E293B]">{{ item.transactionNo }}</h4>
                  <span class="text-[10px] text-gray-400 font-bold">{{ formatDate(item.transactionDate) }}</span>
                </div>
                <div class="space-y-0.5">
                  <p class="text-xs text-gray-500 font-medium">{{ item.departmentName }}</p>
                  <p class="text-xs text-gray-400">{{ item.warehouseName || 'Warehouse 01' }}</p>
                </div>
                <div class="mt-3 flex justify-between items-center">
                  <span class="text-[10px] bg-blue-100 text-blue-600 px-2 py-0.5 rounded font-black uppercase">{{ item.transactionType }}</span>
                  <el-tag :type="getStatusType(item.status)" size="small" effect="plain" class="font-bold rounded-lg border-2">
                    {{ item.status }}
                  </el-tag>
                </div>
              </div>
            </div>
          </div>
          
          <div v-if="store.pendingItems.length === 0" class="flex flex-col items-center justify-center py-10 opacity-30">
            <el-icon size="60"><FolderOpened /></el-icon>
            <p class="font-bold mt-2">No items pending</p>
          </div>
        </div>

        <div class="p-4 border-t border-gray-100 bg-gray-50/50 flex flex-col gap-2">
          <el-pagination
            v-model:current-page="store.pagination.current_page"
            :total="store.pagination.total"
            :page-size="store.pagination.per_page"
            layout="prev, pager, next"
            size="small"
            background
            class="justify-center"
            @current-change="handlePageChange"
          />
          <el-button type="primary" plain class="w-full font-bold">View All Pending</el-button>
        </div>
      </aside>

      <!-- Main Content: Document Details -->
      <main class="flex-grow overflow-hidden flex flex-col bg-[#F8FAFC]">
        <div v-if="selectedItem" class="flex flex-col h-full">
          <!-- Detail Header -->
          <div class="p-6 bg-white border-b border-gray-200">
            <div class="flex justify-between items-start mb-6">
              <div class="flex items-center gap-4">
                <div class="p-4 bg-blue-600 rounded-xl shadow-lg shadow-blue-100 text-white">
                  <el-icon size="30"><Document /></el-icon>
                </div>
                <div>
                  <h2 class="text-2xl font-black text-[#1E293B]">{{ selectedItem.transactionNo }}</h2>
                  <el-tag type="warning" effect="dark" class="rounded-full px-4 font-bold border-none shadow-sm">Needs Review</el-tag>
                </div>
              </div>
              <div class="flex items-center gap-3">
                <el-dropdown trigger="click">
                  <el-button type="primary" class="!px-6 !py-5 font-black uppercase tracking-wider rounded-xl">
                    Actions <el-icon class="ml-2"><ArrowDown /></el-icon>
                  </el-button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item @click="showActionModal('APPROVE')"><el-icon><Check /></el-icon> Approve</el-dropdown-item>
                      <el-dropdown-item @click="showActionModal('REJECT')"><el-icon><Close /></el-icon> Reject</el-dropdown-item>
                      <el-dropdown-item @click="showActionModal('RETURN')"><el-icon><Back /></el-icon> Send Back</el-dropdown-item>
                      <el-dropdown-item @click="showActionModal('REASSIGN')"><el-icon><User /></el-icon> Reassign</el-dropdown-item>
                      <el-dropdown-item divided @click="showActionModal('CANCEL')"><el-icon><Delete /></el-icon> Cancel</el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </div>
            </div>

            <!-- Metadata Grid -->
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-12 gap-y-6">
              <div class="flex flex-col gap-1">
                <span class="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Department</span>
                <span class="font-bold text-[#334155]">{{ detailData?.departmentName || selectedItem.departmentName || '-' }}</span>
              </div>
              <div class="flex flex-col gap-1">
                <span class="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Total Items</span>
                <span class="font-bold text-[#334155]">{{ detailData?.items?.length || 0 }}</span>
              </div>
              <div class="flex flex-col gap-1">
                <span class="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Warehouse</span>
                <span class="font-bold text-[#334155]">{{ selectedItem.warehouseName || 'General Store' }}</span>
              </div>
              <div class="flex flex-col gap-1">
                <span class="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Total Amount</span>
                <span class="font-black text-blue-600 text-lg">৳ {{ formatCurrency(detailData?.totalAmount || 0) }}</span>
              </div>
              <div class="flex flex-col gap-1">
                <span class="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Requested By</span>
                <span class="font-bold text-[#334155]">{{ detailData?.originatorName || selectedItem.requestedByName || '-' }}</span>
              </div>
              <div class="flex flex-col gap-1">
                <span class="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Status</span>
                <el-tag type="warning" effect="light" class="w-fit font-bold rounded-lg border-2">{{ selectedItem.status }}</el-tag>
              </div>
              <div class="flex flex-col gap-1">
                <span class="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Requested Date</span>
                <div class="flex items-center gap-2 font-bold text-[#334155]">
                  <el-icon class="text-gray-400"><Calendar /></el-icon>
                  {{ formatDate(selectedItem.transactionDate) }}
                </div>
              </div>
              <div class="flex flex-col gap-1">
                <span class="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Priority</span>
                <el-tag type="danger" effect="dark" class="w-fit font-black rounded-lg border-none px-4">Normal</el-tag>
              </div>
            </div>
          </div>

          <!-- Tabs Section -->
          <div class="flex-grow flex flex-col p-6 overflow-hidden">
            <el-tabs v-model="activeTab" class="custom-tabs flex-grow flex flex-col overflow-hidden">
              <el-tab-pane :label="`ITEMS (${detailData?.items?.length || 0})`" name="items" class="h-full overflow-hidden">
                <div class="h-full flex flex-col overflow-hidden bg-white rounded-xl border border-gray-200 shadow-sm">
                  <el-table 
                    :data="detailData?.items" 
                    height="100%" 
                    class="item-table"
                    :row-class-name="getApprovalItemRowClass"
                    header-cell-class-name="!bg-gray-50 !text-[#64748B] !font-bold !text-[11px] uppercase tracking-wider"
                  >
                    <el-table-column type="index" label="#" width="60" align="center" />
                    <el-table-column label="Action" width="200" align="center">
                      <template #default="{ row }">
                          <div class="flex items-center gap-1 bg-white p-1 rounded-lg w-max mx-auto border border-gray-200 shadow-sm">
                            <button 
                              class="flex items-center gap-1 px-3 py-1.5 rounded-md text-[11px] font-bold transition-all duration-200"
                              :class="row.isApproveChecked || row.alreadyApproved || row.isApproved ? 'bg-green-50 text-green-600' : 'text-gray-400 hover:bg-gray-50 hover:text-gray-600'"
                              :disabled="isApprovalItemReadonly(row)"
                              @click="!isApprovalItemReadonly(row) && (row.isApproveChecked = !row.isApproveChecked, row.isApproveChecked && (row.isRejectChecked = false), handleItemApproveChange(row))"
                            >
                              <el-icon v-if="row.isApproveChecked || row.alreadyApproved || row.isApproved"><Check /></el-icon>
                              Approve
                            </button>
                            <button 
                              class="flex items-center gap-1 px-3 py-1.5 rounded-md text-[11px] font-bold transition-all duration-200"
                              :class="row.isRejectChecked || row.alreadyRejected || row.isRejected ? 'bg-red-50 text-red-600' : 'text-gray-400 hover:bg-gray-50 hover:text-gray-600'"
                              :disabled="isApprovalItemReadonly(row)"
                              @click="!isApprovalItemReadonly(row) && (row.isRejectChecked = !row.isRejectChecked, row.isRejectChecked && (row.isApproveChecked = false), handleItemRejectChange(row))"
                            >
                              <el-icon v-if="row.isRejectChecked || row.alreadyRejected || row.isRejected"><Close /></el-icon>
                              Reject
                            </button>
                          </div>
                      </template>
                    </el-table-column>
                    <el-table-column prop="itemCode" label="Item Code" width="150">
                      <template #default="{ row }">
                        <span class="font-bold text-[#1E293B]">{{ row.itemCode }}</span>
                      </template>
                    </el-table-column>
                    <el-table-column prop="itemName" label="Item Name" min-width="250">
                      <template #default="{ row }">
                        <span class="font-medium text-gray-700">{{ row.itemName }}</span>
                      </template>
                    </el-table-column>
                    <el-table-column prop="unitName" label="UOM" width="100" align="center" />
                    <el-table-column prop="quantity" label="Requested Qty" width="150" align="right">
                      <template #default="{ row }">
                        <span class="font-black text-[#1E293B]">{{ formatNumber(row.quantity) }}</span>
                      </template>
                    </el-table-column>
                    <el-table-column prop="rate" label="Unit Price" width="150" align="right">
                      <template #default="{ row }">
                        <span class="font-medium text-gray-500">৳ {{ formatCurrency(row.rate) }}</span>
                      </template>
                    </el-table-column>
                    <el-table-column label="Total Price" width="180" align="right">
                      <template #default="{ row }">
                        <span class="font-bold text-gray-800">৳ {{ formatCurrency(row.amount || (row.quantity * row.rate)) }}</span>
                      </template>
                    </el-table-column>
                    <el-table-column label="Status" width="120" align="center">
                      <template #default="{ row }">
                        <el-tag size="small" :type="getApprovalItemStatusType(row)" effect="plain" class="font-black">
                          {{ getApprovalItemStatus(row) }}
                        </el-tag>
                      </template>
                    </el-table-column>
                  </el-table>
                  
                  <!-- Table Footer (Summary) -->
                  <div class="p-4 bg-gray-50 border-t border-gray-100 flex justify-end items-center gap-10">
                    <div class="flex items-center gap-4">
                      <span class="text-sm font-bold text-gray-500 uppercase">Total Amount</span>
                      <span class="text-xl font-black text-blue-600">৳ {{ formatCurrency(detailData?.totalAmount || calculateTotal(detailData?.items)) }}</span>
                    </div>
                  </div>
                </div>
              </el-tab-pane>

              <el-tab-pane label="ATTACHMENTS (2)" name="attachments">
                <div class="p-10 flex flex-col items-center justify-center bg-white rounded-xl border-2 border-dashed border-gray-200 opacity-50">
                  <el-icon size="40"><Link /></el-icon>
                  <p class="mt-2 font-bold">No attachments available</p>
                </div>
              </el-tab-pane>

              <el-tab-pane :label="`HISTORY (${detailData?.history?.length || 0})`" name="history">
                <div class="bg-white p-5 rounded-xl border border-gray-200 overflow-y-auto max-h-full">
                  <ApprovalTimeline
                    :document-type="selectedItem?.transactionType"
                    :document-id="selectedItem?.transactionPKId"
                    :record="approvalTimelineRecord"
                  />
                </div>
              </el-tab-pane>

              <el-tab-pane label="COMMENTS (1)" name="comments">
                <div class="bg-white p-6 rounded-xl border border-gray-200 h-full flex flex-col">
                  <div class="flex-grow space-y-4 mb-4">
                    <div class="flex gap-3">
                      <el-avatar :size="32" src="https://ui-avatars.com/api/?name=Admin" />
                      <div class="bg-blue-50 p-3 rounded-2xl rounded-tl-none border border-blue-100 flex-grow max-w-lg">
                        <p class="text-sm text-gray-700 font-medium">Please check the unit price for item ITM-00123. It seems higher than last time.</p>
                        <span class="text-[9px] text-gray-400 font-bold uppercase mt-1 block">Admin - 10 mins ago</span>
                      </div>
                    </div>
                  </div>
                  <div class="flex gap-2">
                    <el-input placeholder="Type your comment here..." class="rounded-xl" />
                    <el-button type="primary" class="rounded-xl px-6">Send</el-button>
                  </div>
                </div>
              </el-tab-pane>
            </el-tabs>
          </div>

          <!-- Footer Actions -->
          <footer class="bg-white border-t border-gray-200 p-4 px-10 flex items-center justify-between shadow-lg relative z-10">
            <el-button @click="viewFullDetails" class="!px-6 !py-5 font-bold rounded-lg hover:bg-gray-50 border-gray-200">
              <el-icon class="mr-2"><View /></el-icon> View Details
            </el-button>
            <div class="flex gap-4">
              <el-button 
                type="primary" 
                class="!px-16 !py-5 font-black uppercase tracking-widest rounded-lg shadow-lg shadow-blue-200"
                :loading="store.submitting"
                @click="showActionModal('APPROVE')"
              >
                <el-icon class="mr-2"><Check /></el-icon> Approve
              </el-button>
              <el-button 
                type="danger" 
                class="!px-16 !py-5 font-black uppercase tracking-widest rounded-lg shadow-lg shadow-red-100"
                :loading="store.submitting"
                @click="showActionModal('REJECT')"
              >
                <el-icon class="mr-2"><Close /></el-icon> Reject
              </el-button>
              <el-button class="!px-6 !py-5 font-bold rounded-lg border-gray-200 text-gray-500">
                <el-icon class="mr-2"><ChatDotRound /></el-icon> Add Comment
              </el-button>
            </div>
          </footer>
        </div>

        <div v-else class="flex-grow flex flex-col items-center justify-center p-20 opacity-20">
          <el-icon size="100"><DocumentChecked /></el-icon>
          <h3 class="text-2xl font-black mt-4 uppercase">Select a document to review</h3>
          <p class="text-lg font-medium">Choose an item from the sidebar to view details and take action.</p>
        </div>
      </main>
    </div>

    <!-- Approval Action Dialog -->
    <el-dialog
      v-model="actionDialog.visible"
      :title="actionDialog.title"
      width="450px"
      class="custom-action-dialog"
      destroy-on-close
    >
      <div class="p-2">
        <div class="bg-blue-50 p-4 rounded-xl border border-blue-100 mb-6 flex items-center gap-3">
          <div class="p-2 bg-blue-600 rounded-lg text-white">
            <el-icon><InfoFilled /></el-icon>
          </div>
          <p class="text-blue-800 text-sm font-medium">
            You are about to <span class="font-black underline">{{ actionDialog.action }}</span> document <span class="font-black">{{ selectedItem?.transactionNo }}</span>. This action cannot be undone.
          </p>
        </div>

        <el-form label-position="top">
          <el-form-item label="Your Remarks" required>
            <el-input
              v-model="actionDialog.remarks"
              type="textarea"
              :rows="4"
              placeholder="e.g. Budget approved, verified items..."
              class="custom-textarea"
            />
          </el-form-item>

          <!-- Conditional fields for Reassign / SendBack -->
          <el-form-item v-if="actionDialog.action === 'REASSIGN'" label="Reassign To User" required>
            <el-select v-model="actionDialog.toUserId" filterable clearable class="w-full">
              <!-- Should come from user store -->
              <el-option v-for="u in []" :key="u.id" :label="u.name" :value="u.id" />
            </el-select>
          </el-form-item>

          <el-form-item v-if="actionDialog.action === 'RETURN'" label="Send Back To Stage" required>
            <el-select v-model="actionDialog.toStage" clearable class="w-full">
              <el-option v-for="s in historyStages" :key="s.level" :label="`Stage ${s.level} - ${s.name}`" :value="s.level" />
            </el-select>
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <div class="flex gap-3">
          <el-button @click="actionDialog.visible = false" class="w-full font-bold">Cancel</el-button>
          <el-button 
            :type="actionDialog.btnType" 
            class="w-full font-black uppercase tracking-wider" 
            :loading="store.submitting"
            @click="confirmAction"
          >
            Confirm {{ actionDialog.action }}
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed, watch } from 'vue'
import { useCommonApprovalStore } from '@/stores/commonApprovalStore'
import { 
  Stamp, Refresh, Search, Bell, Document, ArrowDown, Calendar, 
  Check, Close, Back, User, Delete, Link, ChatDotRound, InfoFilled,
  View, FolderOpened, DocumentChecked, Timer, Warning
} from '@element-plus/icons-vue'
import commonApprovalService from '@/services/commonApprovalService'
import ApprovalTimeline from '@/components/approval/ApprovalTimeline.vue'
import toastr from 'toastr'

const store = useCommonApprovalStore()
const dateRange = ref([])
const activeTab = ref('items')
const selectedItem = ref(null)
const detailData = ref(null)

const getPendingItemKey = (item = {}) => item.transactionApprovalId || item.id || item.transactionPKId
const selectedItemKey = computed(() => selectedItem.value ? getPendingItemKey(selectedItem.value) : null)
const toCount = (value) => Number(value || 0)
const legacyMrCode = ['M', 'R', 'R'].join('')
const normalizeMrType = (value) => {
  const text = String(value || '').trim()
  return text.toUpperCase() === legacyMrCode ? 'MR' : text
}
const normalizeMrText = (value) => {
  if (typeof value !== 'string') return value
  const legacyMrPattern = new RegExp(`\\b${legacyMrCode}\\b`, 'g')
  return value
    .replace(legacyMrPattern, 'MR')
    .replace(/Material Received Report/g, 'Material Receive')
    .replace(/Material Receive Report/g, 'Material Receive')
    .replace(/Material Received/g, 'Material Receive')
}
const normalizeApprovalTypesForView = () => {
  store.types = (store.types || []).map((type) => ({
    ...type,
    transactionType: normalizeMrType(type.transactionType),
    apiType: normalizeMrType(type.apiType),
    transactionName: normalizeMrText(type.transactionName),
    typeName: normalizeMrText(type.typeName),
  }))
  store.filters.TransactionType = normalizeMrType(store.filters.TransactionType)
}
const normalizeApprovalDataForView = () => {
  normalizeApprovalTypesForView()
  store.pendingItems = (store.pendingItems || []).map((item) => ({
    ...item,
    transactionType: normalizeMrType(item.transactionType),
    type: normalizeMrType(item.type),
    Type: normalizeMrType(item.Type),
  }))
  store.summary.typeWiseCounts = (store.summary.typeWiseCounts || []).map((item) => ({
    ...item,
    type: normalizeMrType(item.type),
    Type: normalizeMrType(item.Type),
    transactionType: normalizeMrType(item.transactionType),
    TransactionType: normalizeMrType(item.TransactionType),
  }))
}

const totalPendingCount = computed(() => {
  const summaryTotal = toCount(store.summary.totalPending)
  if (summaryTotal > 0) return summaryTotal

  const typeWiseTotal = (store.summary.typeWiseCounts || []).reduce((total, item) => {
    return total + toCount(item.pendingCount ?? item.PendingCount ?? item.count ?? item.Count)
  }, 0)
  if (typeWiseTotal > 0) return typeWiseTotal

  return toCount(store.pagination.total || store.pendingItems.length)
})

const summaryCards = computed(() => [
  { label: 'Total Pending', value: totalPendingCount.value, icon: Timer, iconBg: 'bg-orange-100', iconColor: 'text-orange-600' },
  { label: 'Approved Today', value: store.summary.approvedToday, icon: Check, iconBg: 'bg-green-100', iconColor: 'text-green-600' },
  { label: 'Rejected Today', value: store.summary.rejectedToday, icon: Close, iconBg: 'bg-red-100', iconColor: 'text-red-600' },
  { label: 'On Hold', value: store.summary.onHoldCount, icon: Warning, iconBg: 'bg-yellow-100', iconColor: 'text-yellow-600' },
])

const approvalTimelineRecord = computed(() => ({
  ...(selectedItem.value || {}),
  ...(detailData.value || {}),
  refNo: selectedItem.value?.transactionNo || detailData.value?.transactionNo,
  transactionNo: selectedItem.value?.transactionNo || detailData.value?.transactionNo,
  transactionDate: selectedItem.value?.transactionDate || detailData.value?.transactionDate,
  departmentName: detailData.value?.departmentName || selectedItem.value?.departmentName,
  requestedByName: detailData.value?.originatorName || selectedItem.value?.requestedByName,
  totalAmount: detailData.value?.totalAmount || calculateTotal(detailData.value?.items),
  items: detailData.value?.items || []
}))

const actionDialog = reactive({
  visible: false,
  title: '',
  action: '',
  btnType: 'primary',
  remarks: '',
  toUserId: null,
  toStage: null
})

const ensureDefaultTransactionType = () => {
  if (store.filters.TransactionType || !store.types.length) return

  const firstType = store.types.find(t => t.transactionType)
  if (firstType) {
    store.filters.TransactionType = firstType.transactionType
  }
}

const getDefaultTransactionType = () => store.types.find(t => t.transactionType)?.transactionType || ''

const resetPendingSelection = () => {
  selectedItem.value = null
  detailData.value = null
}

const isApprovalItemReadonly = (item = {}) => !!(item.alreadyApproved || item.alreadyRejected || item.isApproved || item.isRejected)
const isApprovalItemActionable = (item = {}) => !isApprovalItemReadonly(item)

const getApprovalItemStatus = (item = {}) => {
  if (item.alreadyApproved || item.isApproved) return 'Approved'
  if (item.alreadyRejected || item.isRejected) return 'Rejected'
  if (item.isApproveChecked) return 'Approve'
  if (item.isRejectChecked) return 'Reject'
  return 'Pending'
}

const getApprovalItemStatusType = (item = {}) => {
  if (item.alreadyApproved || item.isApproved || item.isApproveChecked) return 'success'
  if (item.alreadyRejected || item.isRejected || item.isRejectChecked) return 'danger'
  return 'warning'
}

const fetchData = async () => {
  await store.fetchTypes()
  normalizeApprovalTypesForView()
  ensureDefaultTransactionType()

  resetPendingSelection()

  await Promise.all([
    store.fetchSummary(),
    store.fetchPending(1)
  ])
  normalizeApprovalDataForView()
  
  if (store.pendingItems.length > 0 && !selectedItem.value) {
    selectItem(store.pendingItems[0])
  }
}

const handleTypeChange = async () => {
  if (!store.filters.TransactionType) {
    store.filters.TransactionType = getDefaultTransactionType()
  }
  resetPendingSelection()
  await Promise.all([
    store.fetchSummary(),
    store.fetchPending(1)
  ])
  normalizeApprovalDataForView()

  if (store.pendingItems.length > 0) {
    selectItem(store.pendingItems[0])
  }
}

const selectItem = async (item) => {
  selectedItem.value = item
  detailData.value = null
  activeTab.value = 'items'
  
  try {
    const res = await commonApprovalService.getApprovalDetails(normalizeMrType(item.transactionType), item.transactionPKId)
    detailData.value = res.data?.data || null
    
    if (detailData.value && detailData.value.items) {
      detailData.value.items = detailData.value.items.map(i => ({
        ...i,
        isApproveChecked: false,
        isRejectChecked: false,
        alreadyApproved: i.isApproved === true,
        alreadyRejected: i.isRejected === true
      }))
    }

    // Calculate total amount if not provided
    if (detailData.value && !detailData.value.totalAmount) {
      detailData.value.totalAmount = calculateTotal(detailData.value.items)
    }
  } catch (err) {
    console.error("Failed to load details:", err)
    toastr.error("Could not load document details")
  }
}

const showActionModal = (action) => {
  if (!selectedItem.value) return
  
  actionDialog.action = action
  actionDialog.remarks = ''
  actionDialog.toUserId = null
  actionDialog.toStage = null
  actionDialog.visible = true
  
  switch(action) {
    case 'APPROVE':
      actionDialog.title = 'Approve Document'
      actionDialog.btnType = 'primary'
      break
    case 'REJECT':
      actionDialog.title = 'Reject Document'
      actionDialog.btnType = 'danger'
      break
    case 'RETURN':
      actionDialog.title = 'Send Back Document'
      actionDialog.btnType = 'warning'
      break
    case 'REASSIGN':
      actionDialog.title = 'Reassign Approver'
      actionDialog.btnType = 'primary'
      break
    case 'CANCEL':
      actionDialog.title = 'Cancel Document'
      actionDialog.btnType = 'danger'
      break
  }
}

const handleItemApproveChange = (row) => {
  if (row.isApproveChecked) {
    row.isRejectChecked = false
  }
}

const handleItemRejectChange = (row) => {
  if (row.isRejectChecked) {
    row.isApproveChecked = false
  }
}

const getApprovalItemRowClass = ({ row }) => {
  return row?.isRejected || row?.isRejectChecked ? 'rejected-detail-row' : ''
}

const firstValue = (source = {}, keys = []) => {
  for (const key of keys) {
    if (source[key] !== undefined && source[key] !== null && source[key] !== '') return source[key]
  }
  return null
}

const getDocumentDetailId = (item = {}) => firstValue(item, [
  'documentDetailId', 'DocumentDetailId',
  'approvalDetailId', 'ApprovalDetailId',
  'documentApprovalDetailId', 'DocumentApprovalDetailId'
])

const getTransactionDetailId = (item = {}) => firstValue(item, [
  'transactionDetailId', 'TransactionDetailId',
  'transactionDetailsPkid', 'TransactionDetailsPkid',
  'transactionDetailsPKId', 'TransactionDetailsPKId',
  'detailId', 'DetailId',
  'id', 'Id'
])

const buildApprovalDetailItems = () => {
  const selectedItems = (detailData.value?.items || [])
    .filter(item => isApprovalItemActionable(item) && (item.isApproveChecked || item.isRejectChecked))
    .map(item => {
      const isApproved = item.isApproveChecked === true
      const isRejected = item.isRejectChecked === true
      const documentDetailId = getDocumentDetailId(item)
      const transactionDetailId = getTransactionDetailId(item)

      return {
        id: transactionDetailId,
        documentDetailId,
        transactionDetailId,
        isApproved,
        isRejected,
        remarks: actionDialog.remarks || ''
      }
    })

  return Array.from(
    new Map(selectedItems.map(item => [String(item.transactionDetailId || item.documentDetailId), item])).values()
  )
}

const confirmAction = async () => {
  if (actionDialog.action === 'RETURN' && !actionDialog.toStage) return toastr.warning("Please select return stage")
  if (actionDialog.action === 'REASSIGN' && !actionDialog.toUserId) return toastr.warning("Please select reassigned user")
  
  try {
    const transactionId = selectedItem.value.id || selectedItem.value.transactionPKId
    if (!transactionId) {
      return toastr.warning("Document reference not found. Please refresh the pending list.")
    }

    const isItemDecisionAction = ['APPROVE', 'REJECT'].includes(actionDialog.action)
    const selectedDetailItems = buildApprovalDetailItems()

    if (isItemDecisionAction) {
      const hasInvalidItem = (detailData.value?.items || []).some(i => i.isApproveChecked && i.isRejectChecked)
      if (hasInvalidItem) {
        return toastr.warning("Same item cannot be approved and rejected together.")
      }

      if (!selectedDetailItems.length) {
        return toastr.warning("Please check at least one item for approve or reject.")
      }

      if (selectedDetailItems.some(item => !item.documentDetailId && !item.transactionDetailId)) {
        return toastr.warning("Selected item detail reference not found. Please refresh and try again.")
      }

      const itemKeys = selectedDetailItems.map(item => String(item.documentDetailId || item.transactionDetailId))
      if (new Set(itemKeys).size !== itemKeys.length) {
        return toastr.warning("Duplicate item selection found. Please refresh and try again.")
      }

      if (selectedDetailItems.some(item => item.isRejected) && !actionDialog.remarks.trim()) {
        return toastr.warning("Remarks are required for rejected item.")
      }
    }

    const payload = {
      transactionType: normalizeMrType(selectedItem.value.transactionType),
      type: normalizeMrType(selectedItem.value.transactionType),
      transactionId,
      documentId: selectedItem.value.transactionPKId || transactionId,
      action: actionDialog.action,
      remarks: actionDialog.remarks || "",
      toUserId: actionDialog.action === 'REASSIGN' ? actionDialog.toUserId : null,
      toStage: actionDialog.action === 'RETURN' ? actionDialog.toStage : null,
      attachmentPath: null,
      items: selectedDetailItems
    }
    
    await store.submitAction(payload)
    actionDialog.visible = false
    selectedItem.value = null
    detailData.value = null
    await Promise.all([
      store.fetchSummary(),
      store.fetchPending(store.pagination.current_page || 1)
    ])
    normalizeApprovalDataForView()
    if (store.pendingItems.length > 0) {
      await selectItem(store.pendingItems[0])
    }
  } catch (err) {
    // Handled in store
  }
}

const handlePageChange = async (page) => {
  await store.fetchPending(page)
  normalizeApprovalDataForView()
}

const handleDateChange = (val) => {
  if (val && val.length === 2) {
    store.filters.FromDate = val[0].toISOString()
    store.filters.ToDate = val[1].toISOString()
  } else {
    store.filters.FromDate = ''
    store.filters.ToDate = ''
  }
  Promise.all([
    store.fetchSummary(),
    store.fetchPending(1)
  ]).then(normalizeApprovalDataForView)
}

let timeout = null
const debouncedFetch = () => {
  clearTimeout(timeout)
  timeout = setTimeout(() => {
    store.filters.SearchTerm = store.filters.RefNo
    selectedItem.value = null
    Promise.all([
      store.fetchSummary(),
      store.fetchPending(1)
    ]).then(() => {
      normalizeApprovalDataForView()
      if (store.pendingItems.length > 0) {
        selectItem(store.pendingItems[0])
      }
    })
  }, 500)
}

// Helpers
const formatDate = (date) => date ? new Date(date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '-'
const formatDateTime = (date) => date ? new Date(date).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '-'
const formatCurrency = (val) => Number(val || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const formatNumber = (val) => Number(val || 0).toLocaleString()

const calculateTotal = (items) => {
  if (!items) return 0
  return items.reduce((acc, item) => acc + (item.amount || (item.quantity * item.rate)), 0)
}

const getStatusType = (status) => {
  const s = String(status || '').toUpperCase()
  if (s.includes('PENDING')) return 'warning'
  if (s.includes('APPROVED')) return 'success'
  if (s.includes('REJECTED')) return 'danger'
  if (s.includes('RETURNED') || s.includes('BACK')) return 'info'
  return 'info'
}

const getStatusDotColor = (status) => {
  const s = String(status || '').toUpperCase()
  if (s.includes('PENDING')) return 'bg-yellow-500 shadow-yellow-200 shadow-lg'
  if (s.includes('APPROVED')) return 'bg-green-500 shadow-green-200 shadow-lg'
  if (s.includes('REJECTED')) return 'bg-red-500 shadow-red-200 shadow-lg'
  return 'bg-blue-500 shadow-blue-200 shadow-lg'
}

const historyStages = computed(() => {
  if (!detailData.value?.history) return []
  // Extract unique stages that were already passed
  return detailData.value.history
    .filter(h => h.levelNo < (selectedItem.value?.currentLevel || 99))
    .map(h => ({ level: h.levelNo, name: h.action }))
    .filter((v, i, a) => a.findIndex(t => t.level === v.level) === i)
})

const viewFullDetails = () => {
  toastr.info("Redirecting to full document view...")
  // Logic to navigate to specific document page based on type and ID
}

onMounted(async () => {
  await fetchData()
})
</script>

<style scoped>
.approval-dashboard {
  font-family: 'Inter', sans-serif;
}

.document-card {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.document-card:hover {
  transform: translateY(-2px);
}

.document-card.active {
  background: #EFF6FF;
  border-color: #3B82F6;
}

.notification-bell {
  color: #475569;
}

.notification-bell:hover {
  color: #2563EB;
}

.search-input :deep(.el-input__wrapper) {
  background-color: white;
  border-radius: 12px;
  box-shadow: none !important;
  border: 1px solid #E2E8F0;
}

.search-input :deep(.el-input__wrapper):hover {
  border-color: #3B82F6;
}

/* Custom Tabs Styling */
.custom-tabs :deep(.el-tabs__header) {
  margin-bottom: 24px;
}

.custom-tabs :deep(.el-tabs__nav-wrap::after) {
  height: 1px;
  background-color: #E2E8F0;
}

.custom-tabs :deep(.el-tabs__item) {
  font-weight: 800;
  font-size: 11px;
  letter-spacing: 0.1em;
  color: #64748B;
  text-transform: uppercase;
  padding: 0 24px;
  height: 48px;
}

.custom-tabs :deep(.el-tabs__item.is-active) {
  color: #3B82F6;
}

.custom-tabs :deep(.el-tabs__active-bar) {
  height: 3px;
  border-radius: 3px;
  background-color: #3B82F6;
}

.item-table {
  border-radius: 12px;
}

.item-table :deep(.el-table__row) {
  cursor: default;
}

.item-table :deep(.el-table__row):hover > td {
  background-color: #F8FAFC !important;
}

.item-table :deep(.rejected-detail-row) > td,
.item-table :deep(.rejected-detail-row):hover > td {
  background-color: #FEF2F2 !important;
}

/* Scrollbar styling */
.scrollbar-thin::-webkit-scrollbar {
  width: 4px;
}

.scrollbar-thin::-webkit-scrollbar-track {
  background: transparent;
}

.scrollbar-thin::-webkit-scrollbar-thumb {
  background: #E2E8F0;
  border-radius: 10px;
}

.custom-textarea :deep(.el-textarea__inner) {
  border-radius: 12px;
  padding: 12px;
  background-color: #F8FAFC;
  border: 1px solid #E2E8F0;
}

.custom-textarea :deep(.el-textarea__inner:focus) {
  background-color: white;
  border-color: #3B82F6;
  box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1);
}

.custom-action-dialog :deep(.el-dialog) {
  border-radius: 20px;
  overflow: hidden;
}

.custom-action-dialog :deep(.el-dialog__header) {
  padding: 24px;
  margin-right: 0;
  border-bottom: 1px solid #F1F5F9;
}

.custom-action-dialog :deep(.el-dialog__title) {
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #1E293B;
}

.custom-action-dialog :deep(.el-dialog__footer) {
  padding: 24px;
  background-color: #F8FAFC;
  border-top: 1px solid #F1F5F9;
}
</style>
