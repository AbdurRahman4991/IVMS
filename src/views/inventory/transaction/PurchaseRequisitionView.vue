<template>
  <div class="mob pr-view pb-20">
    <!-- Action Header -->
    <div class="flex justify-between items-center mb-8 bg-white p-6 rounded-[2rem] shadow-2xl shadow-gray-100 border border-gray-50 sticky top-0 z-30">
      <div class="flex items-center gap-4">
        <el-tooltip content="Go Back to Requisition List" placement="top">
          <el-button circle @click="$router.push('/purchase-requisition-lists')" class="!border-none !bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] hover:opacity-90">
            <el-icon><ArrowLeft /></el-icon>
          </el-button>
        </el-tooltip>
        <div>
          <h1 class="text-2xl font-black text-gray-800 tracking-tight">Requisition Overview</h1>
          <p class="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mt-0.5 underline decoration-blue-500/30 underline-offset-4">
            Official Document • ID: {{ pr?.pr_no || 'DRAFT' }}
          </p>
        </div>
      </div>
      <div class="flex gap-3">
        <el-tooltip content="Close Document View" placement="top">
          <el-button @click="$router.push('/purchase-requisition-lists')" class="!rounded-xl !px-6 !bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90">Close</el-button>
        </el-tooltip>
        <el-tooltip content="Print Requisition" placement="top">
          <el-button 
            v-can:print="'purchaseRequisitionTSMI'"
            plain 
            @click="handlePrint" 
            class="!rounded-xl !px-6 font-bold !border-2 !border-[var(--save-btn-bg)] !text-[var(--save-btn-bg)] bg-transparent hover:bg-[var(--save-btn-bg)] hover:text-[var(--save-btn-color)] transition-all"
          >
            <el-icon class="mr-2"><Printer /></el-icon> Print PR
          </el-button>
        </el-tooltip>
        <el-tooltip v-if="pr?.status === 'Draft' || pr?.status === 'Open'" content="Edit Requisition Details" placement="top">
          <el-button 
            v-can:edit="'purchaseRequisitionTSMI'"
            @click="$router.push(`/purchase-requisition-edit/${pr?.id}`)"
            class="!h-12 !px-8 !rounded-2xl font-black !bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] border-none shadow-xl shadow-blue-200 hover:opacity-90 transition-all font-bold"
          >
            <el-icon class="mr-2"><Edit /></el-icon> EDIT DOCUMENT
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <!-- Main Content -->
      <div class="lg:col-span-9 space-y-8">
        
        <!-- Header Info Card (Premium 4-Column - Read Only) -->
        <div class="bg-[#eef5ff] p-10 rounded-[2.5rem] border-2 border-white shadow-2xl shadow-blue-50/50 relative overflow-hidden">
          <div class="absolute top-0 right-0 w-64 h-64 bg-white/30 rounded-full -mr-32 -mt-32 blur-3xl opacity-50"></div>
          
          <div class="relative z-10 grid grid-cols-1 md:grid-cols-4 gap-10">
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
            <div class="space-y-4">
              <div class="detail-item">
                <span class="detail-label">Requisition Date</span>
                <span class="detail-value">{{ pr?.date }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Target Delivery</span>
                <span class="detail-value">{{ pr?.delivery_date }}</span>
              </div>
            </div>

            <!-- Group 3 -->
            <div class="space-y-4">
              <div class="detail-item">
                <span class="detail-label">Allocated Project</span>
                <span class="detail-value text-gray-600">{{ pr?.project_name || 'N/A' }}</span>
              </div>
              <div class="detail-item p-3 bg-white/40 rounded-xl border border-white/80">
                <span class="detail-label !text-blue-500/60">Logistics Remarks</span>
                <p class="text-[11px] font-bold text-gray-500 italic mt-1 leading-relaxed line-clamp-2">
                  "{{ pr?.remarks || 'No remarks provided.' }}"
                </p>
              </div>
            </div>

            <!-- Group 4 -->
            <div class="space-y-4">
              <div class="detail-item">
                <span class="detail-label">Inv. Cost Center</span>
                <span class="detail-value">{{ pr?.cost_center_name || 'N/A' }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label text-blue-500/60">Document Status</span>
                <div :class="getStatusClass(pr?.status)" class="view-status-pill mt-1">
                  <div class="dot mr-2"></div>
                  {{ pr?.status }}
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Items Table Container -->
        <div class="bg-white rounded-[2.5rem] shadow-2xl shadow-gray-100 border border-gray-100 overflow-hidden">
          <div class="p-10 border-b border-gray-50 flex justify-between items-center bg-gradient-to-r from-gray-50/50 to-white">
            <div>
              <h2 class="text-xl font-black text-gray-800 tracking-tight">Requested Materials</h2>
              <p class="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mt-1">Detailed inventory requisitions for procurement</p>
            </div>
            <div class="text-[10px] font-black text-gray-300 uppercase tracking-[0.3em]">
               Values in BDT (৳)
            </div>
          </div>

          <div class="overflow-x-auto min-h-[400px]">
            <table class="min-w-full border-collapse border-none">
              <thead>
                <tr class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] sticky top-0 z-20">
                  <th class="ph-th w-[70px] text-center">SL</th>
                  <th class="ph-th w-[120px] text-center">CODE</th>
                  <th class="ph-th text-left">DESCRIPTION</th>
                  <th class="ph-th w-[130px] text-right">UNIT PRICE</th>
                  <th class="ph-th w-[90px] text-center">QTY</th>
                  <th class="ph-th w-[80px] text-center">UNIT</th>
                  <th class="ph-th w-[150px] text-right">LINE TOTAL</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, idx) in pr?.items" :key="idx" class="hover:bg-blue-50/30 transition-all border-b border-gray-50 last:border-none">
                  <td class="ph-td text-center font-bold text-gray-300">{{ idx + 1 }}</td>
                  <td class="ph-td text-center">
                    <span class="font-mono font-black text-blue-500 bg-blue-50 px-3 py-1 rounded-lg border border-blue-100">{{ item.code }}</span>
                  </td>
                  <td class="ph-td">
                    <div class="flex flex-col">
                      <span class="font-black text-gray-800 tracking-tight">{{ item.item_name }}</span>
                      <div class="flex gap-2 mt-1">
                        <span class="text-[9px] font-bold text-gray-400 uppercase tracking-widest bg-gray-50 px-2 py-0.5 rounded border border-gray-100">{{ item.category_name }}</span>
                        <span class="text-[9px] font-bold text-blue-400 uppercase tracking-widest bg-blue-50/50 px-2 py-0.5 rounded border border-blue-50">Stock: {{ item.current_stock || 0 }} {{ item.unit_name }}</span>
                      </div>
                    </div>
                  </td>
                  <td class="ph-td text-right font-mono font-bold text-gray-500">৳{{ Number(item.proposed_rate || 0).toFixed(2) }}</td>
                  <td class="ph-td text-center">
                    <span class="px-3 py-1 bg-gray-900 text-white rounded-lg font-black text-[11px] shadow-lg shadow-gray-200">{{ item.quantity }}</span>
                  </td>
                  <td class="ph-td text-center text-[10px] font-black text-gray-400 uppercase tracking-widest">{{ item.unit_name || 'PCS' }}</td>
                  <td class="ph-td text-right font-mono font-black text-gray-900 text-base tracking-tighter">৳{{ (item.quantity * item.proposed_rate).toLocaleString() }}</td>
                </tr>
                <tr v-if="!pr?.items || pr?.items.length === 0">
                  <td colspan="7" class="py-32 text-center text-gray-400">
                    <el-empty description="No record found for this document" :image-size="120" />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Right Column: Premium Document Metadata -->
      <div class="lg:col-span-3 sticky top-28 space-y-8">
        <!-- Summary Dashboard -->
        <div class="bg-gray-900 rounded-[2.5rem] p-10 text-white shadow-[0_35px_60px_-15px_rgba(0,0,0,0.3)] relative overflow-hidden group">
          <div class="absolute -top-10 -right-10 w-48 h-48 bg-blue-600 rounded-full blur-[90px] opacity-10 group-hover:opacity-20 transition-all duration-700"></div>
          
          <h3 class="text-[10px] font-black text-blue-400 uppercase tracking-[0.4em] mb-10">Document Valuation</h3>
          
          <div class="space-y-10">
            <div class="flex justify-between items-end">
              <span class="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Total Materials</span>
              <span class="text-3xl font-black leading-none tracking-tighter">{{ pr?.items?.length || 0 }} SKU</span>
            </div>
            
            <div class="flex justify-between items-end border-t border-gray-800 pt-10">
              <span class="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Gross Quantity</span>
              <span class="text-3xl font-black leading-none tracking-tighter">{{ totalQty.toLocaleString() }}</span>
            </div>
            
            <div class="pt-6">
              <span class="text-[10px] font-black text-blue-400 uppercase tracking-widest block mb-4">Final Estimated Total</span>
              <div class="bg-gray-800/80 p-8 rounded-3xl border border-gray-800 shadow-inner group-hover:scale-[1.02] transition-transform duration-500">
                <div class="text-center">
                  <span class="text-sm text-blue-400 mr-2 font-black tracking-widest uppercase">BDT</span>
                  <span class="text-4xl font-black font-mono tracking-tighter text-blue-400">{{ totalAmount.toLocaleString() }}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="mt-12 pt-12 border-t border-gray-800 space-y-4">
             <div class="flex justify-between text-[11px]">
                <span class="font-bold text-gray-500 uppercase">Approval Path</span>
                <span class="font-black text-orange-400 uppercase tracking-wider">L-01 Pending</span>
             </div>
             <div class="flex justify-between text-[11px]">
                <span class="font-bold text-gray-500 uppercase">Created By</span>
                <span class="font-black text-white uppercase tracking-wider">Aman Administrator</span>
             </div>
          </div>
        </div>

        <div class="p-8 bg-blue-50 rounded-[2.5rem] border-2 border-white shadow-xl shadow-blue-50/30">
           <h4 class="text-[11px] font-black text-blue-500 uppercase tracking-widest mb-3">Verification Info</h4>
           <div class="space-y-2 text-[11px] text-blue-900/60 font-bold leading-relaxed italic">
              "This document is a system-generated Purchase Requisition. All prices are estimated based on previous market surveys."
           </div>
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

const route = useRoute()
const router = useRouter()
const store = usePRStore()
const pr = ref(null)

onMounted(async () => {
  if (route.params.id) {
    try {
      pr.value = await store.fetchPR(route.params.id)
    } catch (err) {
      router.push('/purchase-requisition-lists')
    }
  }
})

const totalQty = computed(() => pr.value?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0)
const totalAmount = computed(() => pr.value?.items?.reduce((sum, item) => sum + (item.quantity * item.proposed_rate), 0) || 0)

const getStatusClass = (status) => {
  const base = 'flex items-center text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full border shadow-sm '
  if (status === 'Draft') return base + 'bg-white text-blue-600 border-blue-100'
  if (status === 'Pending') return base + 'bg-white text-orange-600 border-orange-100 ring-2 ring-orange-50'
  if (status === 'Approved') return base + 'bg-white text-green-600 border-green-100'
  if (status === 'Rejected') return base + 'bg-white text-red-600 border-red-100'
  return base + 'bg-white text-gray-600 border-gray-100'
}

const handlePrint = () => {
  window.print()
}
</script>

<style scoped>
.pr-view {
  background-color: #fcfdfe;
  min-height: 100vh;
  padding-left: 1rem;
  padding-right: 1rem;
  animation: fadeInDown 0.8s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes fadeInDown {
  from { opacity: 0; transform: translateY(-20px); }
  to { opacity: 1; transform: translateY(0); }
}

.detail-item {
  display: flex;
  flex-direction: column;
}

.detail-label {
  font-size: 10px;
  font-weight: 900;
  color: rgba(59, 130, 246, 0.6);
  text-transform: uppercase;
  letter-spacing: 0.2em;
  margin-bottom: 0.25rem;
}

.detail-value {
  font-size: 1rem;
  line-height: 1.5rem;
  font-weight: 900;
  color: #1f2937;
  letter-spacing: -0.025em;
}

.ph-th {
  font-size: 10px !important;
  font-weight: 900 !important;
  text-transform: uppercase !important;
  letter-spacing: 0.2em !important;
  padding: 2rem 2.5rem !important;
  background-color: var(--table-header-bg);
  color: var(--table-header-color);
}

.ph-td {
  padding: 2rem 2.5rem !important;
  border-style: none !important;
  transition-property: all !important;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1) !important;
  transition-duration: 150ms !important;
  background-color: var(--table-body-bg);
  color: var(--table-body-color);
}

.view-status-pill {
  display: inline-flex;
  align-items: center;
}

.view-status-pill .dot {
  width: 0.375rem;
  height: 0.375rem;
  border-radius: 9999px;
  background-color: currentColor;
}

@media print {
  .pr-view { padding: 0 !important; background: white !important; }
  .lg\:grid-cols-12 { display: block; }
  .lg\:col-span-3, .sticky, button, .flex.justify-between.items-center.mb-8 { display: none !important; }
  .lg\:col-span-9 { width: 100% !important; margin: 0 !important; }
  .rounded-\[2\.5rem\] { border-radius: 0 !important; border: none !important; box-shadow: none !important; }
  .bg-\[\#eef5ff\] { background: #f8fafc !important; border: 1px solid #eee !important; }
  .ph-th { background: #000 !important; color: white !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
}
</style>

