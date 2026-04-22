<template>
  <div class="mob pr-view pb-20">
    <!-- Action Header -->
    <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 bg-white p-6 rounded-[1.5rem] md:rounded-[2rem] shadow-2xl shadow-gray-100 border border-gray-50 sticky top-0 z-50">
      <div class="flex items-center gap-4">
        <el-tooltip content="Go Back to Requisition List" placement="top">
          <el-button circle @click="$router.push('/purchase-requisition-lists')" class="!border-none !bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] hover:opacity-90 shadow-sm">
            <el-icon><ArrowLeft /></el-icon>
          </el-button>
        </el-tooltip>
        <div class="truncate">
          <h1 class="text-xl md:text-2xl font-black text-gray-800 tracking-tight">Requisition Overview</h1>
          <p class="text-[9px] md:text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mt-0.5 flex items-center gap-2">
            <span class="hidden sm:inline">Official Document •</span> ID: {{ pr?.pr_no || 'DRAFT' }}
          </p>
        </div>
      </div>
      <div class="flex gap-2 w-full md:w-auto">
        <el-tooltip content="Close Document View" placement="top">
          <el-button @click="$router.push('/purchase-requisition-lists')" class="flex-1 md:flex-none !rounded-xl !px-6 !bg-gray-100 !text-gray-500 border-none hover:bg-gray-200 font-bold h-11">Close</el-button>
        </el-tooltip>
        <el-tooltip content="Print Requisition" placement="top">
          <el-button 
            v-can:print="'purchaseRequisitionTSMI'"
            @click="handlePrint" 
            class="flex-1 md:flex-none !rounded-xl !px-6 font-bold !bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 shadow-sm h-11 flex items-center justify-center"
          >
            <el-icon class="mr-2"><Printer /></el-icon> <span class="hidden sm:inline">Print PR</span>
          </el-button>
        </el-tooltip>
        <el-tooltip v-if="canEditPR" content="Edit Requisition Details" placement="top">
          <el-button 
            v-can:edit="'purchaseRequisitionTSMI'"
            @click="$router.push(`/purchase-requisition-edit/${getPrId(pr)}`)"
            class="!h-11 !px-8 !rounded-xl font-black !bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] border-none shadow-lg shadow-blue-100 hover:opacity-90 transition-all font-bold"
          >
            <el-icon class="mr-2"><Edit /></el-icon> <span class="hidden sm:inline text-xs uppercase">Edit</span>
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <!-- Main Content -->
      <div class="lg:col-span-9 space-y-6">
        
        <!-- Header Info Card (Premium Layout - Responsive) -->
        <div class="bg-[#eef5ff] p-6 md:p-10 rounded-[2rem] md:rounded-[2.5rem] border-2 border-white shadow-2xl shadow-blue-50/50 relative overflow-hidden">
          <div class="absolute top-0 right-0 w-64 h-64 bg-white/30 rounded-full -mr-32 -mt-32 blur-3xl opacity-50"></div>
          
          <div class="relative z-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 md:gap-10">
            <!-- Group 1 -->
            <div class="space-y-4">
              <div class="detail-item">
                <span class="detail-label">Reference ID</span>
                <span class="detail-value text-blue-700 font-black font-mono tracking-tight">{{ pr?.pr_no || 'PENDING' }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Department</span>
                <span class="detail-value font-black text-gray-800 uppercase tracking-tight">{{ pr?.department_name || 'N/A' }}</span>
              </div>
            </div>

            <!-- Group 2 -->
            <div class="space-y-4 border-t sm:border-t-0 sm:border-l border-blue-200/50 pt-4 sm:pt-0 sm:pl-6 md:pl-0 md:border-l-0">
              <div class="detail-item">
                <span class="detail-label">Requisition Date</span>
                <span class="detail-value text-gray-700">{{ pr?.date }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Target Delivery</span>
                <span class="detail-value text-gray-700">{{ pr?.delivery_date }}</span>
              </div>
            </div>

            <!-- Group 3 -->
            <div class="space-y-4 border-t md:border-t-0 md:border-l border-blue-200/50 pt-4 md:pt-0 md:pl-10">
              <div class="detail-item">
                <span class="detail-label">Allocated Project</span>
                <span class="detail-value text-gray-600 truncate" :title="pr?.project_name">{{ pr?.project_name || 'N/A' }}</span>
              </div>
              <div class="detail-item p-3 bg-white/40 rounded-xl border border-white/80">
                <span class="detail-label !text-blue-500/60">Logistics Remarks</span>
                <p class="text-[10px] font-bold text-gray-500 italic mt-1 leading-relaxed line-clamp-2">
                  "{{ pr?.remarks || 'No remarks provided.' }}"
                </p>
              </div>
            </div>

            <!-- Group 4 -->
            <div class="space-y-4 border-t md:border-t-0 md:border-l border-blue-200/50 pt-4 md:pt-0 md:pl-10">
              <div class="detail-item">
                <span class="detail-label">Inv. Cost Center</span>
                <span class="detail-value text-gray-700">{{ pr?.cost_center_name || 'N/A' }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label text-blue-500/60 font-black">Document Status</span>
                <div :class="getStatusClass(pr?.status)" class="view-status-pill mt-1 w-fit">
                  <div class="dot mr-2"></div>
                  {{ pr?.status }}
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 🧾 Items Table (Scrollable on mobile) -->
        <div class="bg-white rounded-[2rem] md:rounded-[2.5rem] shadow-2xl shadow-gray-100 border border-gray-100 overflow-hidden">
          <div class="p-6 md:p-10 border-b border-gray-50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-gray-50/50 to-white">
            <div>
              <h2 class="text-xl font-black text-gray-800 tracking-tight">Requested Materials</h2>
              <p class="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mt-1">Detailed inventory requisitions for procurement</p>
            </div>
            <div class="text-[10px] font-black text-gray-300 uppercase tracking-[0.3em]">
               Values in BDT (৳)
            </div>
          </div>

          <div class="overflow-x-auto min-h-[300px]">
            <table class="min-w-full border-collapse border-none">
              <thead>
                <tr class="bg-blue-900 text-white sticky top-0 z-20">
                  <th class="ph-th w-[70px] text-center">SL</th>
                  <th class="ph-th w-[140px] text-center">CODE</th>
                  <th class="ph-th text-left">DESCRIPTION</th>
                  <th class="ph-th w-[130px] text-right">UNIT PRICE</th>
                  <th class="ph-th w-[90px] text-center">QTY</th>
                  <th class="ph-th w-[150px] text-right underline decoration-white/30 underline-offset-8">LINE TOTAL</th>
                </tr>
              </thead>
              <tbody class="text-sm">
                <tr v-for="(item, idx) in pr?.items" :key="idx" class="hover:bg-blue-50/30 transition-all border-b border-gray-50 last:border-none">
                  <td class="ph-td text-center font-bold text-gray-200">{{ idx + 1 }}</td>
                  <td class="ph-td text-center">
                    <span class="font-mono font-black text-blue-500 bg-blue-50 px-3 py-1 rounded-lg border border-blue-100 text-[11px]">{{ item.code }}</span>
                  </td>
                  <td class="ph-td">
                    <div class="flex flex-col">
                      <span class="font-black text-gray-800 tracking-tight uppercase">{{ item.item_name }}</span>
                      <div class="flex flex-wrap gap-2 mt-1.5">
                        <span class="text-[8px] font-black text-gray-400 uppercase tracking-widest bg-white px-2 py-0.5 rounded border border-gray-100">{{ item.category_name }}</span>
                        <span class="text-[8px] font-black text-blue-500 uppercase tracking-widest bg-blue-50/50 px-2 py-0.5 rounded border border-blue-50">Stock: {{ item.current_stock || 0 }} {{ item.unit_name }}</span>
                      </div>
                    </div>
                  </td>
                  <td class="ph-td text-right font-mono font-bold text-gray-400">৳{{ Number(item.proposed_rate || 0).toLocaleString() }}</td>
                  <td class="ph-td text-center">
                    <span class="px-3 py-1 bg-gray-900 text-white rounded-lg font-black text-[11px]">{{ item.quantity }}</span>
                  </td>
                  <td class="ph-td text-right font-mono font-black text-gray-900 text-base tracking-tighter">৳{{ (item.quantity * item.proposed_rate).toLocaleString() }}</td>
                </tr>
                <tr v-if="!pr?.items || pr?.items.length === 0">
                  <td colspan="6" class="py-32 text-center text-gray-400">
                    <el-empty description="No record found for this document" :image-size="120" />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Right Column: Document Metadata Dashboard -->
      <div class="lg:col-span-3 lg:sticky lg:top-32 space-y-6">
        
        <!-- Summary Dashboard Card -->
        <div class="bg-gray-900 rounded-[2rem] md:rounded-[2.5rem] p-8 md:p-10 text-white shadow-[0_35px_60px_-15px_rgba(0,0,0,0.3)] relative overflow-hidden group">
          <div class="absolute -top-10 -right-10 w-48 h-48 bg-blue-600 rounded-full blur-[90px] opacity-10 group-hover:opacity-20 transition-all duration-700"></div>
          
          <h3 class="text-[9px] font-black text-blue-400 uppercase tracking-[0.4em] mb-8">Document Valuation</h3>
          
          <div class="space-y-8">
            <div class="flex justify-between items-end">
              <span class="text-[9px] font-bold text-gray-500 uppercase tracking-widest">Selected SKUs</span>
              <span class="text-2xl font-black leading-none tracking-tighter">{{ pr?.items?.length || 0 }} ITEMS</span>
            </div>
            
            <div class="flex justify-between items-end border-t border-gray-800 pt-8">
              <span class="text-[9px] font-bold text-gray-500 uppercase tracking-widest">Net Quantity</span>
              <span class="text-2xl font-black leading-none tracking-tighter">{{ totalQty.toLocaleString() }}</span>
            </div>
            
            <div class="pt-6">
              <span class="text-[9px] font-black text-blue-400 uppercase tracking-widest block mb-4">Final Estimated Total</span>
              <div class="bg-gray-800/80 p-6 md:p-8 rounded-[2rem] border border-gray-800 shadow-inner group-hover:scale-[1.02] transition-transform duration-500">
                <div class="text-center">
                  <span class="text-xs text-blue-400 mr-1 font-black tracking-widest uppercase">BDT</span>
                  <span class="text-3xl md:text-4xl font-black font-mono tracking-tighter text-blue-400">{{ totalAmount.toLocaleString() }}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="mt-8 pt-8 border-t border-gray-800 space-y-3">
             <div class="flex justify-between text-[10px]">
                <span class="font-bold text-gray-500 uppercase">Approval Path</span>
                <span class="font-black text-orange-400 uppercase tracking-wider">{{ pr?.approval_status || 'PENDING L-01' }}</span>
             </div>
             <div class="flex justify-between text-[10px]">
                <span class="font-bold text-gray-500 uppercase">Document Status</span>
                <span class="font-black text-white uppercase tracking-wider">{{ pr?.status || 'OPEN' }}</span>
             </div>
          </div>
        </div>

        <!-- Verification Banner -->
        <div class="p-6 md:p-8 bg-blue-50/50 rounded-[2rem] border-2 border-white shadow-xl shadow-blue-50/20">
           <h4 class="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-3">Verification Info</h4>
           <p class="text-[10px] text-blue-900/60 font-bold leading-relaxed italic">
              "System-generated Purchase Requisition. Estimates are based on last procurement data. Physical signatures may be required for processing."
           </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePRStore } from '@/stores/inventory/transaction/prStore'
import { ArrowLeft, Printer, Edit } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()
const store = usePRStore()
const pr = ref(null)

onMounted(async () => {
  if (route.params.id) {
    try {
      pr.value = await store.fetchPR(route.params.id)
    } catch (err) {
      ElMessage.error('Failed to load requisition data')
      router.push('/purchase-requisition-lists')
    }
  }
})

const totalQty = computed(() => pr.value?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0)
const totalAmount = computed(() => pr.value?.items?.reduce((sum, item) => sum + (item.quantity * item.proposed_rate), 0) || 0)
const canEditPR = computed(() => [1, '1', 'Draft', 'Open'].includes(pr.value?.status))

const getPrId = (row = {}) => row?.id || row?.Id || row?.prId || row?.PrId || row?.purchaseRequisitionId || row?.PurchaseRequisitionId || route.params.id

const getStatusClass = (status) => {
  const base = 'flex items-center text-[9px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full border shadow-sm transition-all '
  if (status === 'Draft') return base + 'bg-white text-blue-600 border-blue-100 hover:scale-105'
  if (status === 'Pending') return base + 'bg-white text-orange-600 border-orange-100 ring-2 ring-orange-50 hover:scale-105'
  if (status === 'Approved') return base + 'bg-white text-green-600 border-green-100 hover:scale-105'
  if (status === 'Rejected') return base + 'bg-white text-red-600 border-red-100 hover:scale-105'
  return base + 'bg-white text-gray-600 border-gray-100 hover:scale-105'
}

const handlePrint = () => {
  window.print()
}
</script>

<style scoped>
.pr-view {
  background-color: #fcfdfe;
  min-height: 100vh;
  padding: 1rem;
  animation: fadeInDown 0.6s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes fadeInDown {
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
}

.detail-item {
  display: flex;
  flex-direction: column;
}

.detail-label {
  font-size: 9px;
  font-weight: 900;
  color: rgba(59, 130, 246, 0.5);
  text-transform: uppercase;
  letter-spacing: 0.15em;
  margin-bottom: 0.25rem;
}

.detail-value {
  font-size: 0.9rem;
  font-weight: 900;
  color: #1e293b;
  letter-spacing: -0.01em;
  line-height: 1.2;
}

.ph-th {
  font-size: 9px !important;
  font-weight: 900 !important;
  text-transform: uppercase !important;
  letter-spacing: 0.2em !important;
  padding: 1.5rem 1.25rem !important;
}

.ph-td {
  padding: 1.5rem 1.25rem !important;
}

.view-status-pill .dot {
  width: 0.35rem;
  height: 0.35rem;
  border-radius: 9999px;
  background-color: currentColor;
}

@media print {
  .pr-view { padding: 0 !important; background: white !important; }
  .grid-cols-12 { display: block !important; }
  .lg\:col-span-3, .sticky, button, .el-tooltip, tfoot { display: none !important; }
  .lg\:col-span-9 { width: 100% !important; }
  .rounded-\[2rem\], .rounded-\[2\.5rem\] { border-radius: 0 !important; border: none !important; box-shadow: none !important; }
  .bg-\[\#eef5ff\] { background: #f8fafc !important; border: 1px solid #eee !important; }
  .ph-th { background: #1e3a8a !important; color: white !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
}
</style>
