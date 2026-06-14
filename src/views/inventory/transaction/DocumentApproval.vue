<template>
  <div class="approval-system h-screen flex flex-col bg-slate-50">
    <!-- Top Search & Filter Bar (Smart Dashboard Style) -->
    <div class="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between shadow-sm z-20">
      <div class="flex items-center gap-4">
        <h1 class="text-lg font-black text-slate-800 uppercase tracking-tighter italic">Document Approval</h1>
        <div class="h-6 w-px bg-slate-200"></div>
        <div class="flex gap-2">
          <el-select v-model="store.filters.TransactionType" size="small" class="!w-44" clearable @change="onSearch" placeholder="Type">
            <el-option 
              v-for="t in store.types" 
              :key="getTypeCode(t)" 
              :label="`${getTypeName(t)} (${getTypeCode(t)})`" 
              :value="getTypeCode(t)" 
            />
          </el-select>
          <el-select
            v-if="showDepartmentFilter"
            v-model="store.filters.DepartmentId"
            placeholder="Department"
            clearable
            filterable
            size="small"
            class="!w-40"
            @change="onSearch"
          >
            <el-option
              v-for="department in departmentOptions"
              :key="department.id"
              :label="department.name"
              :value="department.id"
            />
          </el-select>
          <el-select
            v-if="showSupplierFilter"
            v-model="store.filters.SupplierId"
            placeholder="Supplier"
            clearable
            filterable
            size="small"
            class="!w-40"
            @change="onSearch"
          >
            <el-option
              v-for="supplier in supplierOptions"
              :key="supplier.id"
              :label="supplier.name"
              :value="supplier.id"
            />
          </el-select>
          <el-select v-model="store.filters.WarehouseId" placeholder="Warehouse" clearable filterable size="small" class="!w-40" @change="onSearch">
            <el-option
              v-for="warehouse in warehouseOptions"
              :key="warehouse.id"
              :label="warehouse.name"
              :value="warehouse.id"
            />
          </el-select>
          <el-select v-model="store.filters.RequestedBy" placeholder="User" clearable filterable size="small" class="!w-36" @change="onSearch">
            <el-option
              v-for="user in userOptions"
              :key="user.id"
              :label="user.name"
              :value="user.id"
            />
          </el-select>
          <el-select v-model="store.filters.Status" placeholder="Status" clearable size="small" class="!w-32" @change="onSearch">
            <el-option label="Initial" value="Initial" />
            <el-option label="Pending" value="Pending" />
            <el-option label="Returned" value="Returned To Initial" />
          </el-select>
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="To"
            start-placeholder="Start"
            end-placeholder="End"
            size="small"
            class="!w-64"
            value-format="YYYY-MM-DD"
            @change="onDateRangeChange"
          />
          <el-button size="small" type="primary" @click="onSearch">Search</el-button>
          <el-button size="small" @click="onReset">Reset</el-button>
          <el-button size="small" @click="onReload">Reload</el-button>
        </div>
      </div>
    </div>

    <!-- Main Content: Master-Detail Layout -->
    <div class="flex-1 flex overflow-hidden pb-12">
      <!-- Master: Pending List (Left Sidebar) -->
      <div class="w-80 border-r border-slate-200 bg-white flex flex-col shadow-inner">
        <div class="p-3 bg-slate-50 border-b border-slate-200">
          <div class="flex justify-between items-center">
            <span class="text-[10px] font-black text-slate-500 uppercase tracking-widest">Pending Documents: {{ store.pagination.total || store.pendingItems.length }}</span>
            <el-tag size="small" type="warning" effect="dark" round class="!text-[9px] !font-bold">Needs Review</el-tag>
          </div>
          <div class="ref-filter-row mt-2 flex gap-2">
            <el-input v-model="store.filters.RefNo" placeholder="Ref No" size="small" clearable class="ref-filter-input flex-1" @keyup.enter="onSearch" @clear="onSearch" />
            <el-select v-model="store.pagination.per_page" size="small" class="page-size-select !w-16" @change="onSearch">
              <el-option v-for="size in [10, 20, 50, 100]" :key="size" :label="`${size}`" :value="size" />
            </el-select>
          </div>
        </div>
        <div v-loading="store.loading" class="flex-1 overflow-auto p-2 space-y-2 custom-scroll">
          <div
            v-for="(doc, idx) in store.pendingItems"
            :key="idx"
            class="approval-card p-3 rounded-xl border transition-all cursor-pointer group"
            :class="selectedDocId === getMap(doc, 'documentId') ? 'active-card' : 'bg-white border-slate-100 hover:border-blue-400 hover:shadow-md'"
            @click="selectDoc(doc)"
          >
            <div class="flex justify-between items-start mb-1">
              <span class="text-xs font-black" :class="selectedDocId === getMap(doc, 'documentId') ? 'text-white' : 'text-slate-800'">{{ getMap(doc, 'refNo') }}</span>
              <span class="text-[9px] font-bold" :class="selectedDocId === getMap(doc, 'documentId') ? 'text-blue-100' : 'text-slate-400'">{{ formatDate(getMap(doc, 'date')) }}</span>
            </div>
            <p class="text-[10px] font-bold truncate" :class="selectedDocId === getMap(doc, 'documentId') ? 'text-blue-200' : 'text-blue-600'">{{ getQueueSubtitle(doc) }}</p>
            <div class="mt-2 flex items-center justify-between">
              <span class="text-[9px] px-1.5 py-0.5 rounded font-bold" :class="selectedDocId === getMap(doc, 'documentId') ? 'bg-blue-500 text-white' : 'bg-slate-100 text-slate-600'">{{ getMap(doc, 'department') || getMap(doc, 'type') }}</span>
              <el-icon class="transform transition-all" :class="selectedDocId === getMap(doc, 'documentId') ? 'text-white' : 'text-slate-300 group-hover:text-blue-500'"><ArrowRight /></el-icon>
            </div>
          </div>
          <div v-if="!store.loading && store.pendingItems.length === 0" class="py-20 text-center opacity-30 italic text-sm">No pending items.</div>
        </div>
        <div class="border-t border-slate-200 bg-white p-2">
          <el-pagination
            small
            background
            layout="prev, pager, next"
            :current-page="store.pagination.current_page"
            :page-size="store.pagination.per_page"
            :total="store.pagination.total"
            @current-change="onPageChange"
          />
        </div>
      </div>

      <!-- Detail: Selected Doc View (Main Content) -->
      <div class="flex-1 flex flex-col bg-slate-50 overflow-hidden relative">
        <div v-if="selectedDoc" class="flex-1 flex flex-col overflow-hidden">
          <!-- Detail Header -->
          <div class="px-3 py-2 bg-white border-b border-slate-200 shadow-sm">
             <div class="flex justify-between items-center">
                <div class="flex items-center gap-3">
                   <div class="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center border border-blue-100 text-blue-600 shadow-sm">
                      <el-icon class="text-xl"><Document /></el-icon>
                   </div>
                   <div class="flex flex-col justify-center">
                      <div class="flex items-center gap-2">
                         <h2 class="text-lg font-black text-slate-800 tracking-tight uppercase italic leading-none">{{ getMap(selectedDoc, 'refNo') }}</h2>
                         <el-tag size="small" effect="plain" class="!bg-blue-50 !text-blue-600 !border-blue-200 font-bold !h-5 !leading-[18px] !px-1.5">{{ getMap(selectedDoc, 'approvalStatus') || 'Pending Approval' }}</el-tag>
                      </div>
                      <p class="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none mt-1">Type: {{ getMap(selectedDoc, 'type') }} | Date: {{ formatDate(getMap(selectedDoc, 'date')) }}</p>
                   </div>
                </div>
                <!-- Action Buttons -->
                <div class="flex gap-2">
                   <button 
                     class="group relative flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md font-semibold text-xs transition-all duration-200 outline-none"
                     :class="selectedDoc.canApprove === false && !hasCheckedItems ? 'bg-slate-50 text-slate-400 border border-slate-200 cursor-not-allowed' : 'bg-[#10B981] text-white hover:bg-[#059669] shadow-[0_1px_2px_rgba(0,0,0,0.1),inset_0_1px_0_rgba(255,255,255,0.2)] hover:shadow-[0_4px_6px_-1px_rgba(16,185,129,0.3)] active:scale-[0.98] border border-transparent'"
                     :disabled="selectedDoc.canApprove === false && !hasCheckedItems" 
                     @click="openActionModal('Approve')"
                   >
                     <el-icon class="text-sm transition-transform group-hover:scale-110"><Check /></el-icon> Approve
                   </button>

                   <button 
                     v-if="Number(getMap(selectedDoc, 'currentLevel') || 1) > 1"
                     class="group relative flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md font-semibold text-xs transition-all duration-200 outline-none"
                     :class="selectedDoc.canSendBack === false && !hasCheckedItems ? 'bg-slate-50 text-slate-400 border border-slate-200 cursor-not-allowed' : 'bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 border border-slate-300 shadow-sm hover:shadow-md active:scale-[0.98]'"
                     :disabled="selectedDoc.canSendBack === false && !hasCheckedItems" 
                     @click="openActionModal('SendBack')"
                   >
                     <el-icon class="text-sm transition-transform group-hover:-translate-x-0.5"><Back /></el-icon> Stage Rollback
                   </button>
                </div>
             </div>
             
             <!-- Master Info Stats -->
             <div class="grid grid-cols-4 gap-2 mt-1.5">
                <div class="bg-white px-2 py-1 rounded-md border border-slate-100 shadow-sm flex flex-col justify-center">
                    <span class="text-[9px] font-semibold text-slate-400 uppercase leading-none mb-0.5">Party</span>
                    <span class="text-[11px] font-semibold text-slate-700 truncate block leading-tight">{{ getMap(selectedDoc, 'supplier') || getMap(selectedDoc, 'warehouse') || 'N/A' }}</span>
                </div>
                <div class="bg-white px-2 py-1 rounded-md border border-slate-100 shadow-sm flex flex-col justify-center">
                    <span class="text-[9px] font-semibold text-slate-400 uppercase leading-none mb-0.5">Department</span>
                    <span class="text-[11px] font-semibold text-slate-700 truncate block leading-tight">{{ getMap(selectedDoc, 'department') || 'N/A' }}</span>
                </div>
                <div class="bg-white px-2 py-1 rounded-md border border-slate-100 shadow-sm flex flex-col justify-center">
                    <span class="text-[9px] font-semibold text-slate-400 uppercase leading-none mb-0.5">Requested By</span>
                    <span class="text-[11px] font-semibold text-slate-700 truncate block leading-tight">{{ getMap(selectedDoc, 'requestedBy') || 'N/A' }}</span>
                </div>
                <div class="bg-emerald-50/50 px-2 py-1 rounded-md border border-emerald-100 shadow-sm flex flex-col justify-center">
                    <span class="text-[9px] font-semibold text-emerald-500 uppercase leading-none mb-0.5">Status</span>
                    <span class="text-[11px] font-bold text-emerald-700 block leading-tight">{{ getMap(selectedDoc, 'status') || 'N/A' }}</span>
                </div>
             </div>
          </div>

          <!-- Tabs -->
          <div class="flex-1 flex flex-col p-4 pt-3 overflow-hidden">
             <el-tabs v-model="activeTab" class="approval-tabs flex-1 flex flex-col h-full overflow-hidden">
                <el-tab-pane label="ITEM DETAILS" name="items" class="h-full overflow-hidden flex flex-col">
                   <div v-loading="detailsLoading" class="flex-1 overflow-auto rounded-xl border border-slate-200 bg-white shadow-sm custom-scroll mt-2">
                      <table class="approval-detail-table min-w-full border-collapse text-[11px]">
                           <thead class="font-bold uppercase sticky top-0 z-10">
                              <tr>
                                 <th class="text-center w-12">#</th>
                                 <th class="text-center w-52">
                                    <div class="flex flex-col items-center gap-1.5">
                                       <span class="header-title leading-none">Action</span>
                                       <!-- Master Toggle -->
                                       <div class="flex items-center p-1 bg-white rounded-md border border-slate-300 shadow-sm">
                                          <div class="px-1.5 py-1 rounded-sm transition-all duration-300 flex items-center justify-center"
                                               :class="selectAllApprove ? 'bg-emerald-50 border border-emerald-200 shadow-sm' : 'hover:bg-slate-50'">
                                             <el-checkbox 
                                                v-model="selectAllApprove" 
                                                size="small"
                                                class="!m-0 approve-styled-checkbox"
                                                @change="handleSelectAllApprove"
                                             >
                                               <span class="text-[10px] font-bold uppercase tracking-wider text-slate-900">ALL OK</span>
                                             </el-checkbox>
                                          </div>
                                          
                                          <div class="w-px h-3 bg-slate-300 mx-1.5"></div>
                                          
                                          <div class="px-1.5 py-1 rounded-sm transition-all duration-300 flex items-center justify-center"
                                               :class="selectAllReject ? 'bg-red-50 border border-red-200 shadow-sm' : 'hover:bg-slate-50'">
                                             <el-checkbox 
                                                v-model="selectAllReject" 
                                                size="small"
                                                class="!m-0 reject-styled-checkbox"
                                                @change="handleSelectAllReject"
                                             >
                                               <span class="text-[10px] font-bold uppercase tracking-wider text-slate-900">ALL REJECT</span>
                                             </el-checkbox>
                                          </div>
                                       </div>
                                    </div>
                                 </th>
                                 <th class="text-left">Category / Group</th>
                                 <th class="text-left">Code</th>
                                 <th class="text-left">Item Name</th>
                                 <th class="text-left">Warehouse / Rack</th>
                                 <th class="text-left">Unit</th>
                                 <th class="text-right">Qty</th>
                                 <th class="text-right">Rate</th>
                                 <th class="text-right">Amount</th>
                                 <th class="text-center w-24">Status</th>
                                 <th class="text-left">Remarks</th>
                              </tr>
                           </thead>
                          <tbody>
                             <tr v-for="(item, idx) in detailsData" :key="idx" 
                                class="border-b border-slate-200 last:border-0 hover:bg-slate-50 hover:shadow-md transition-all duration-300 group shadow-sm"
                                :class="{
                                  'bg-emerald-50/30 border-l-4 border-l-emerald-500': item.isApproved || item.alreadyApproved,
                                  'bg-red-50/30 border-l-4 border-l-red-500': item.isRejected || item.alreadyRejected,
                                  'border-l-4 border-l-transparent bg-white': !item.isApproved && !item.alreadyApproved && !item.isRejected && !item.alreadyRejected
                                }">
                                <td class="px-2 py-1 text-center text-black font-bold text-xs border-r border-slate-200">{{ idx + 1 }}</td>
                                <td class="px-2 py-1 text-center border-r border-slate-200">
                                    <div class="flex items-center justify-center p-0.5 bg-slate-100/50 rounded-lg border border-slate-300 w-max mx-auto shadow-inner transition-all hover:bg-slate-50">
                                      
                                      <div class="px-2 py-1 rounded-md transition-all duration-300 relative flex items-center justify-center"
                                           :class="item.isApproved || item.alreadyApproved ? 'bg-emerald-50 border border-emerald-200 shadow-sm scale-105 z-10' : 'hover:bg-white hover:shadow-sm'">
                                        <el-checkbox
                                          v-model="item.isApproved"
                                          size="small"
                                          class="!m-0 approve-styled-checkbox"
                                          :disabled="isItemReadonly(item)"
                                          @change="item.isApproved && (item.isRejected = false); onItemApproveChange(item)"
                                        >
                                          <span class="text-[10px] font-bold uppercase tracking-wider text-black">Approve</span>
                                        </el-checkbox>
                                      </div>
                                      
                                      <div class="w-px h-3 bg-slate-300 mx-1"></div>
                                      
                                      <div class="px-2 py-1 rounded-md transition-all duration-300 relative flex items-center justify-center"
                                           :class="item.isRejected || item.alreadyRejected ? 'bg-red-50 border border-red-200 shadow-sm scale-105 z-10' : 'hover:bg-white hover:shadow-sm'">
                                        <el-checkbox
                                          v-model="item.isRejected"
                                          size="small"
                                          class="!m-0 reject-styled-checkbox"
                                          :disabled="isItemReadonly(item)"
                                          @change="item.isRejected && (item.isApproved = false); onItemRejectChange(item)"
                                        >
                                          <span class="text-[10px] font-bold uppercase tracking-wider text-black">Reject</span>
                                        </el-checkbox>
                                      </div>
                                    </div>
                                </td>
                               <td class="px-2 py-1 border-r border-slate-200">
                                   <div class="font-bold text-black">{{ item.categoryName || '-' }}</div>
                                   <div class="text-[9px] text-black">{{ item.groupName || '-' }}</div>
                               </td>
                               <td class="px-2 py-1 font-bold text-black border-r border-slate-200">{{ item.itemCode || 'N/A' }}</td>
                               <td class="px-2 py-1 text-black font-semibold border-r border-slate-200">{{ item.itemName || 'N/A' }}</td>
                               <td class="px-2 py-1 border-r border-slate-200">
                                   <div class="font-medium text-black">{{ item.warehouseName || '-' }}</div>
                                   <div class="text-[9px] text-black">{{ item.rackName || '-' }}</div>
                               </td>
                               <td class="px-2 py-1 text-black font-semibold border-r border-slate-200">{{ item.unitName || item.unit || 'N/A' }}</td>
                               <td class="px-2 py-1 text-right font-bold text-black border-r border-slate-200">{{ item.quantity || 0 }}</td>
                               <td class="px-2 py-1 text-right font-semibold text-black border-r border-slate-200">{{ item.rate || 0 }}</td>
                               <td class="px-2 py-1 text-right font-black text-black border-r border-slate-200">{{ (item.quantity * item.rate).toFixed(2) }}</td>
                               <td class="px-2 py-1 text-center border-r border-slate-200">
                                  <el-tag size="small" :type="getItemStatusTagType(item)" effect="plain" class="!text-[9px] !font-black !text-black">
                                    {{ getItemApprovalStatus(item) }}
                                  </el-tag>
                               </td>
                               <td class="px-2 py-1 text-black font-semibold italic whitespace-normal break-words max-w-[200px]">{{ item.remarks || '-' }}</td>
                            </tr>
                            <tr v-if="!detailsData || detailsData.length === 0">
                                <td colspan="13" class="p-10 text-center text-gray-400 italic">No detailed items found.</td>
                            </tr>
                         </tbody>
                      </table>
                   </div>
                </el-tab-pane>
                <el-tab-pane label="APPROVAL HISTORY" name="history">
                   <div v-loading="historyLoading" class="approval-history-wrap h-full overflow-auto custom-scroll mt-2">
                      <ApprovalTimeline
                        v-if="selectedDoc"
                        :key="`${getMap(selectedDoc, 'type')}-${getMap(selectedDoc, 'documentId')}`"
                        :document-type="getMap(selectedDoc, 'type')"
                        :document-id="getMap(selectedDoc, 'documentId')"
                        :record="selectedTimelineRecord"
                      />
                      <div v-else class="text-center py-10 text-gray-400 italic">No history available.</div>
                   </div>
                </el-tab-pane>
             </el-tabs>
          </div>
        </div>

        <!-- Empty State -->
        <div v-else class="flex-1 flex flex-col items-center justify-center opacity-40">
           <div class="relative mb-6">
              <div class="absolute -inset-4 bg-blue-100/50 rounded-full animate-ping"></div>
              <div class="relative w-24 h-24 bg-white rounded-3xl flex items-center justify-center border-4 border-slate-50 shadow-xl overflow-hidden group">
                 <el-icon class="text-5xl text-blue-500 transform group-hover:scale-110 transition-transform"><Check /></el-icon>
                 <div class="absolute inset-0 border-2 border-blue-100 rounded-3xl pointer-events-none"></div>
              </div>
           </div>
           <h2 class="text-xl font-black text-slate-800 tracking-tighter uppercase italic">Select a Document</h2>
           <p class="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2">Pick a pending document to review details and history</p>
        </div>
      </div>
    </div>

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
                    placeholder="Enter remarks..." 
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
import { ref, reactive, onMounted, computed } from 'vue'
import { useCommonApprovalStore } from '@/stores/commonApprovalStore'
import { useUserStore } from '@/stores/user/userStore'
import { useDepartmentStore } from '@/stores/user/setup/departmentStore'
import { useSupplierStore } from '@/stores/inventory/setup/supplierStore'
import { useWarehouseStore } from '@/stores/inventory/setup/warehouseStore'
import { ArrowRight, Document, Check, Close, Back } from '@element-plus/icons-vue'
import commonApprovalService from '@/services/commonApprovalService'
import ApprovalTimeline from '@/components/approval/ApprovalTimeline.vue'
import toastr from 'toastr'
import Swal from 'sweetalert2'

const store = useCommonApprovalStore()
const userStore = useUserStore()
const departmentStore = useDepartmentStore()
const supplierStore = useSupplierStore()
const warehouseStore = useWarehouseStore()

const activeTab = ref('items')
const dateRange = ref([])
const selectedDoc = ref(null)
const selectedDocId = ref(null)

const detailsLoading = ref(false)
const historyLoading = ref(false)
const detailsData = ref([])
const historyList = ref([])

const hasCheckedItems = computed(() => {
  return detailsData.value.some(i => i.isApproved || i.isRejected)
})

const selectAllApprove = ref(false)
const selectAllReject = ref(false)

const isItemReadonly = (item = {}) => !!(item.alreadyApproved || item.alreadyRejected)
const isItemActionable = (item = {}) => !isItemReadonly(item)

const getItemApprovalStatus = (item = {}) => {
  if (item.alreadyApproved) return 'Approved'
  if (item.alreadyRejected) return 'Rejected'
  if (item.isApproved) return 'Approve'
  if (item.isRejected) return 'Reject'
  return 'Pending'
}

const getItemStatusTagType = (item = {}) => {
  if (item.alreadyApproved || item.isApproved) return 'success'
  if (item.alreadyRejected || item.isRejected) return 'danger'
  return 'warning'
}

const isApproveIndeterminate = computed(() => {
  const checkable = detailsData.value.filter(isItemActionable)
  if (checkable.length === 0) return false
  const approvedCount = checkable.filter(i => i.isApproved).length
  return approvedCount > 0 && approvedCount < checkable.length
})

const isRejectIndeterminate = computed(() => {
  const checkable = detailsData.value.filter(isItemActionable)
  if (checkable.length === 0) return false
  const rejectedCount = checkable.filter(i => i.isRejected).length
  return rejectedCount > 0 && rejectedCount < checkable.length
})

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

const showDepartmentFilter = computed(() => ['PR', 'SR', 'IS'].includes(store.filters.TransactionType))
const showSupplierFilter = computed(() => ['PO', 'MR', 'MRR', 'QC'].includes(store.filters.TransactionType))

const selectedTimelineRecord = computed(() => {
  if (!selectedDoc.value) return {}

  return {
    ...selectedDoc.value,
    refNo: getMap(selectedDoc.value, 'refNo'),
    transactionNo: getMap(selectedDoc.value, 'refNo'),
    transactionDate: getMap(selectedDoc.value, 'date'),
    departmentName: getMap(selectedDoc.value, 'department'),
    requestedByName: getMap(selectedDoc.value, 'requestedBy'),
    supplierName: getMap(selectedDoc.value, 'supplier'),
    warehouseName: getMap(selectedDoc.value, 'warehouse'),
    items: detailsData.value,
    history: historyList.value,
  }
})

const normalizeTypeCode = (type) => {
  const value = String(type || '').trim().toUpperCase()
  return value === 'MR' ? 'MRR' : value
}

const getTypeCode = (type = {}) => normalizeTypeCode(type.transactionType ?? type.TransactionType ?? type.type ?? type.Type)
const getTypeName = (type = {}) => type.transactionName ?? type.TransactionName ?? type.name ?? type.Name ?? 'N/A'

const departmentOptions = computed(() => {
  return departmentStore.departments.map((d) => ({
    id: d.id || d.Id || d.departmentId,
    name: d.name || d.Name || d.departmentName || 'N/A'
  })).filter((d) => d.id)
})

const supplierOptions = computed(() => {
  return supplierStore.suppliers.map((s) => ({
    id: s.id || s.Id || s.supplierId,
    name: s.name || s.Name || s.supplierName || 'N/A'
  })).filter((s) => s.id)
})

const warehouseOptions = computed(() => {
  return warehouseStore.warehouses.map((w) => ({
    id: w.id || w.Id || w.warehouseId,
    name: w.name || w.Name || w.warehouseName || 'N/A'
  })).filter((w) => w.id)
})

const userOptions = computed(() => {
  return userStore.users.map((u) => ({
    id: u.id || u.Id || u.uId || u.UId,
    name: u.username || u.userName || u.ULoginName || u.name || u.Name || 'N/A'
  })).filter((u) => u.id)
})

const getMap = (row, field) => {
  if (!row) return ''
    const map = {
    approvalId: ['transactionApprovalId', 'TransactionApprovalId', 'approvalId', 'masterId', 'id'],
    documentId: ['documentId', 'DocumentId', 'transactionPKId', 'transactionPkid', 'TransactionPKId', 'TransactionPkid', 'transactionId', 'TransactionId', 'refId', 'RefId', 'pkid', 'PKId', 'id', 'Id'],
    type: ['transactionType', 'TransactionType', 'type', 'Type'],
    refNo: ['refNo', 'RefNo', 'referenceNo', 'ReferenceNo', 'transactionNo', 'TransactionNo', 'no', 'No'],
    date: ['date', 'Date', 'transactionDate', 'TransactionDate', 'requisitionDate', 'RequisitionDate', 'entryDate', 'EntryDate', 'createdDate', 'CreatedDate'],
    department: ['departmentName', 'DepartmentName', 'DeptName'],
    supplier: ['supplierName', 'partyName', 'PartyName', 'SupplierName', 'partyCode', 'PartyCode'],
    warehouse: ['warehouseName', 'WarehouseName'],
    requestedBy: ['requestedByName', 'RequestedByName', 'originatorName', 'OriginatorName', 'originator', 'Originator', 'requestedBy'],
    createdBy: ['createdByName', 'CreatedByName'],
    status: ['status', 'Status', 'approvalStatus', 'ApprovalStatus'],
    approvalStatus: ['approvalStatusTitle', 'approvalStatus', 'approvalStatusName'],
    currentLevel: ['currentLevel', 'CurrentLevel', 'approvalStage', 'ApprovalStage']
  }
  const keys = map[field] || []
  for (const k of keys) {
    if (row[k] !== undefined && row[k] !== null) {
      return field === 'type' ? normalizeTypeCode(row[k]) : row[k]
    }
  }
  return ''
}

const getQueueSubtitle = (doc) => {
  if (getMap(doc, 'type') === 'PR') {
    return `Created by: ${getMap(doc, 'createdBy') || getMap(doc, 'requestedBy') || 'N/A'}`
  }

  return getMap(doc, 'supplier') || getMap(doc, 'warehouse') || getMap(doc, 'requestedBy') || 'N/A'
}

const formatDate = (d) => {
  if (!d) return 'N/A'
  try { return new Date(d).toLocaleDateString() } catch { return d }
}

const formatKey = (k) => k.replace(/([A-Z])/g, ' $1').toUpperCase()

const onSearch = () => {
  selectedDoc.value = null
  selectedDocId.value = null
  store.fetchPending(1)
}

const onReload = () => {
  selectedDoc.value = null
  selectedDocId.value = null
  store.fetchPending(store.pagination.current_page || 1)
}

const onReset = () => {
  dateRange.value = []
  selectedDoc.value = null
  selectedDocId.value = null
  store.resetFilters()
  store.fetchPending(1)
}

const onPageChange = (page) => {
  selectedDoc.value = null
  selectedDocId.value = null
  store.fetchPending(page)
}

const onDateRangeChange = (range) => {
  store.filters.FromDate = Array.isArray(range) && range[0] ? range[0] : ''
  store.filters.ToDate = Array.isArray(range) && range[1] ? range[1] : ''
  onSearch()
}

const selectDoc = async (doc) => {
  selectedDoc.value = doc
  selectedDocId.value = getMap(doc, 'documentId')
  activeTab.value = 'items'
  
  detailsLoading.value = true
  historyLoading.value = true
  detailsData.value = []
  historyList.value = []
  
  try {
    const type = getMap(doc, 'type')
    const id = getMap(doc, 'documentId')
    const [detailsRes, historyRes] = await Promise.all([
      commonApprovalService.getApprovalDetails(type, id),
      commonApprovalService.getApprovalHistory(type, id)
    ])
    const data = detailsRes.data?.data || detailsRes.data
    if (data) {
      detailsData.value = (data.items || []).map(item => {
        const isApprovedFromDb = !!(item.isApproved || item.IsApproved)
        const isRejectedFromDb = !!(item.isRejected || item.IsRejected)
        return {
          ...item,
          isApproved: isApprovedFromDb,
          isRejected: isRejectedFromDb,
          alreadyApproved: isApprovedFromDb,
          alreadyRejected: isRejectedFromDb
        }
      })
      updateSelectAllStates()
    }
    historyList.value = historyRes.data?.data || historyRes.data || []
  } catch (err) {
    console.error('Error loading details:', err)
    toastr.error("Failed to load details")
  } finally {
    detailsLoading.value = false
    historyLoading.value = false
  }
}

const onItemApproveChange = (item) => {
  if (item.isApproved) item.isRejected = false
  updateSelectAllStates()
}

const onItemRejectChange = (item) => {
  if (item.isRejected) item.isApproved = false
  updateSelectAllStates()
}

const updateSelectAllStates = () => {
  const checkableItems = detailsData.value.filter(isItemActionable)
  if (checkableItems.length === 0) {
    selectAllApprove.value = false
    selectAllReject.value = false
    return
  }

  selectAllApprove.value = checkableItems.every(i => i.isApproved)
  selectAllReject.value = checkableItems.every(i => i.isRejected)
}

const handleSelectAllApprove = (val) => {
  detailsData.value.forEach(item => {
    if (isItemActionable(item)) {
      item.isApproved = val
      if (val) item.isRejected = false
    }
  })
  selectAllReject.value = false
}

const handleSelectAllReject = (val) => {
  detailsData.value.forEach(item => {
    if (isItemActionable(item)) {
      item.isRejected = val
      if (val) item.isApproved = false
    }
  })
  selectAllApprove.value = false
}

const fetchHistory = async () => {
    if (!selectedDoc.value) return
    historyLoading.value = true
    historyList.value = []
    try {
        const type = getMap(selectedDoc.value, 'type')
        const id = getMap(selectedDoc.value, 'documentId')
        const res = await commonApprovalService.getApprovalHistory(type, id)
        historyList.value = Array.isArray(res.data) ? res.data : (res.data?.data || [])
    } catch {
        toastr.error("Failed to load history")
    } finally {
        historyLoading.value = false
    }
}

const getActionTagType = (action) => {
    if (!action) return 'info'
    const a = action.toLowerCase()
    if (a.includes('approve')) return 'success'
    if (a.includes('reject')) return 'danger'
    if (a.includes('hold')) return 'warning'
    if (a.includes('forward')) return 'primary'
    return 'info'
}

const getActionTimelineType = (action) => {
    if (!action) return 'primary'
    const a = action.toLowerCase()
    if (a.includes('approve')) return 'success'
    if (a.includes('reject')) return 'danger'
    if (a.includes('hold')) return 'warning'
    return 'primary'
}

const toApiAction = (action) => {
  const value = String(action || '').toUpperCase()
  if (value === 'APPROVE') return 'APPROVE'
  if (value === 'REJECT') return 'REJECT'
  if (value === 'SENDBACK' || value === 'BACK') return 'RETURN'
  return value
}

const openActionModal = (action) => {
    if (!selectedDoc.value) return
    actionModal.action = action
    actionModal.remarks = ''
    actionModal.error = ''
    actionModal.reassignToUserId = null
    actionModal.toStage = null
    actionModal.refNo = getMap(selectedDoc.value, 'refNo')
    actionModal.typeName = getMap(selectedDoc.value, 'type')
    actionModal.approvalId = getMap(selectedDoc.value, 'approvalId')
    actionModal.documentId = getMap(selectedDoc.value, 'documentId')
    actionModal.type = getMap(selectedDoc.value, 'type')
    actionModal.currentLevel = Number(getMap(selectedDoc.value, 'currentLevel') || 1)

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
    const result = await Swal.fire({
        title: 'Are you sure?',
        text: 'আপনি কি এই data save করতে চান?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes',
        cancelButtonText: 'No'
    })

    if (!result.isConfirmed) return

    if (isRemarksRequired.value && !actionModal.remarks.trim()) {
        actionModal.error = 'Remarks are required for this action'
        return
    }
    if (actionModal.action === 'Reassign' && !actionModal.reassignToUserId) {
        actionModal.error = 'Please select a user'
        return
    }

    const actionableItems = detailsData.value.filter(isItemActionable)
    const anyChecked = actionableItems.some(item => item.isApproved || item.isRejected)
    const apiAction = toApiAction(actionModal.action)

    let finalItems = actionableItems
      .filter(item => item.isApproved || item.isRejected)
      .map(item => ({
        id: item.transactionDetailId || item.id,
        documentDetailId: item.documentDetailId || null,
        transactionDetailId: item.transactionDetailId || item.id,
        isApproved: item.isApproved || false,
        isRejected: item.isRejected || false,
        remarks: actionModal.remarks || '',
        rejectRemarks: item.isRejected ? actionModal.remarks : null
    }))

    // Rule 15 & 17: If nothing checked, master action applies to all
    if (!anyChecked) {
        if (apiAction === 'APPROVE') {
            finalItems = actionableItems.map(item => ({
                id: item.transactionDetailId || item.id,
                documentDetailId: item.documentDetailId || null,
                transactionDetailId: item.transactionDetailId || item.id,
                isApproved: true, 
                isRejected: false, 
                remarks: actionModal.remarks || '',
                rejectRemarks: null
            }))
        } else if (apiAction === 'REJECT') {
            finalItems = actionableItems.map(item => ({
                id: item.transactionDetailId || item.id,
                documentDetailId: item.documentDetailId || null,
                transactionDetailId: item.transactionDetailId || item.id,
                isApproved: false, 
                isRejected: true, 
                remarks: actionModal.remarks || '',
                rejectRemarks: actionModal.remarks
            }))
        }
    }

    const payload = {
        type: actionModal.type,
        transactionId: actionModal.documentId,
        action: apiAction,
        remarks: actionModal.remarks || '',
        toUserId: actionModal.action === 'Reassign' ? actionModal.reassignToUserId : null,
        toStage: actionModal.action === 'SendBack'
          ? (actionModal.toStage || defaultSendBackStage.value)
          : null,
        attachmentPath: null,
        items: finalItems
    }

    try {
        await store.submitAction(payload)
        actionModal.open = false
        selectedDoc.value = null
        selectedDocId.value = null
        onSearch()
    } catch (err) {
        console.error(err)
        const errorData = err?.response?.data || {}
        let stockErrorMsg = ''
        if (errorData?.errors) {
            Object.keys(errorData.errors).forEach(key => {
                if (key.startsWith('StockError_')) {
                    stockErrorMsg = errorData.errors[key][0]
                }
            })
        }
        if (stockErrorMsg) {
            // Hide the default toastr that might have been shown by store
            const toastrs = document.querySelectorAll('.toast-error')
            toastrs.forEach(t => t.style.display = 'none')
            
            Swal.fire({
                icon: 'warning',
                title: 'Stock Not Available',
                text: stockErrorMsg,
                confirmButtonText: 'OK'
            })
        }
    }
}

onMounted(async () => {
    await store.fetchTypes()
    
    departmentStore.fetchDepartments(1)
    supplierStore.fetchSuppliers(1)
    warehouseStore.fetchWarehouses(1)
    userStore.pagination.per_page = 1000
    userStore.fetchUsers()
    onSearch()
})
</script>

<style scoped lang="postcss">
.approval-system {
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
}

.approval-card {
  @apply relative;
}

.active-card {
  @apply bg-blue-600 border-blue-600 shadow-lg shadow-blue-200;
}

.active-card::before {
  content: '';
  @apply absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-white rounded-r-full shadow-sm;
}

.approval-tabs :deep(.el-tabs__header) {
  @apply !m-0;
}
.approval-tabs :deep(.el-tabs__nav-wrap::after) {
  @apply !h-px !bg-slate-200;
}
.approval-tabs :deep(.el-tabs__item) {
  @apply !text-[10px] !font-black !px-6 !h-12 !uppercase !tracking-widest !text-slate-400 transition-all;
}
.approval-tabs :deep(.el-tabs__item.is-active) {
  @apply !text-blue-600;
}
.approval-tabs :deep(.el-tabs__active-bar) {
  @apply !bg-blue-600 !h-1 !rounded-t-full;
}

.custom-scroll::-webkit-scrollbar {
  width: 4px;
}
.custom-scroll::-webkit-scrollbar-track {
  @apply bg-transparent;
}
.custom-scroll::-webkit-scrollbar-thumb {
  @apply bg-slate-200 rounded-full hover:bg-slate-300;
}

.approval-detail-table {
  width: 100%;
  table-layout: fixed;
  min-width: 900px;
  font-size: 12px;
  line-height: 1.4;
}

.approval-detail-table thead {
  background-color: var(--table-header-bg);
  color: var(--table-header-color);
}

.approval-detail-table th {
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

.approval-detail-table .header-title {
  color: var(--table-header-color);
}

.th {
  border-bottom: 2px solid #f1f5f9;
  background-color: var(--table-header-bg);
  color: var(--table-header-color);
}

.reject-styled-checkbox :deep(.el-checkbox__input.is-checked .el-checkbox__inner) {
  @apply bg-red-500 border-red-500;
}
.reject-styled-checkbox :deep(.el-checkbox__label) {
  @apply !pl-1.5;
}

.approve-styled-checkbox :deep(.el-checkbox__input.is-checked .el-checkbox__inner) {
  @apply bg-emerald-500 border-emerald-500;
}
.approve-styled-checkbox :deep(.el-checkbox__label) {
  @apply !pl-1.5;
}
</style>
