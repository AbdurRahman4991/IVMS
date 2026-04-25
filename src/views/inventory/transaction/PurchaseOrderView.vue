<template>
  <div class="mob po-view pb-20">
    <!-- Header -->
    <div class="flex justify-between items-center mb-8 bg-white p-6 rounded-3xl shadow-sm border border-gray-100 sticky top-0 z-40">
      <div class="flex items-center gap-4">
        <el-tooltip content="Go Back" placement="top">
          <el-button circle @click="$router.push('/purchase-order-lists')" class="!border-none !bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)]">
            <el-icon><ArrowLeft /></el-icon>
          </el-button>
        </el-tooltip>
        <div>
          <h1 class="text-2xl font-black text-gray-800 tracking-tight">PO: {{ getRefNo(form) }}</h1>
          <div class="flex items-center gap-2 mt-0.5">
            <span :class="getStatusClass(form.status)" class="status-pill inline-flex px-3 py-0.5 rounded-full border text-[10px] font-black uppercase tracking-widest">
              {{ getStatusText(form.status) }}
            </span>
            <span class="text-[10px] font-bold text-gray-400 uppercase tracking-widest">• {{ form.isApproved ? 'Approved' : 'Pending Approval' }}</span>
          </div>
        </div>
      </div>
      <div class="flex gap-2">
        <el-tooltip content="Print Purchase Order" placement="top">
          <el-button 
            v-can:print="'purchaseOrderTSMI'"
            @click="handlePrint" 
            plain 
            class="!rounded-xl !px-6 font-bold !border-2 !border-[var(--save-btn-bg)] !text-[var(--save-btn-bg)] bg-transparent hover:bg-[var(--save-btn-bg)] hover:text-[var(--save-btn-color)] transition-all"
          >
             <el-icon class="mr-2"><Printer /></el-icon> PRINT ORDER
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <div v-loading="store.loading" class="grid grid-cols-12 gap-8">
      <div class="col-span-9 space-y-6">
        <!-- Document Header -->
        <div class="bg-white p-10 rounded-[2.5rem] shadow-xl border border-gray-50 relative overflow-hidden">
           <div class="absolute top-0 right-0 p-10 opacity-10 grayscale select-none">
              <h1 class="text-6xl font-black uppercase -rotate-12 border-4 border-slate-900 px-6 py-2">ORIGINAL</h1>
           </div>
           
           <div class="flex justify-between border-b pb-8 mb-8 border-gray-100">
              <div>
                 <h3 class="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] mb-4">Supplier Info</h3>
                 <div class="space-y-1">
                    <p class="text-xl font-black text-slate-800">{{ form.supplierName || form.supplier?.name || 'N/A' }}</p>
                    <p class="text-xs font-bold text-slate-500 uppercase">Vendor Code: {{ form.supplierCode || 'V-000' }}</p>
                    <p class="text-xs text-slate-400 mt-2">Reference Remarks: {{ form.remarks || 'N/A' }}</p>
                 </div>
              </div>
              <div class="text-right">
                 <h3 class="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] mb-4">Document Details</h3>
                 <div class="space-y-4">
                    <div class="flex flex-col">
                       <span class="text-[9px] font-black text-blue-500 uppercase mb-0.5">PO Date</span>
                       <span class="text-sm font-black text-slate-800">{{ formatDate(form.date) }}</span>
                    </div>
                    <div class="flex flex-col">
                       <span class="text-[9px] font-black text-orange-500 uppercase mb-0.5">Expect. Delivery</span>
                       <span class="text-sm font-black text-slate-800">{{ formatDate(form.delivery_date) }}</span>
                    </div>
                 </div>
              </div>
           </div>

           <div class="grid grid-cols-3 gap-10">
              <div>
                 <span class="view-label">Payment Mode</span>
                 <p class="view-value text-blue-600">{{ form.payment_mode || 'N/A' }}</p>
              </div>
              <div>
                 <span class="view-label">Billing Currency</span>
                 <p class="view-value">{{ form.currency || 'BDT' }}</p>
              </div>
              <div>
                 <span class="view-label">Purchase Type</span>
                 <p class="view-value">{{ form.purchase_type || 'Local' }}</p>
              </div>
           </div>
        </div>

        <!-- Line Items Table -->
        <div class="bg-white rounded-[2.5rem] shadow-xl border border-gray-50 overflow-hidden">
           <table class="min-w-full">
              <thead>
                 <tr class="bg-slate-900">
                    <th class="ph-th w-[60px] text-center">SL</th>
                    <th class="ph-th">MATERIAL DESCRIPTION</th>
                    <th class="ph-th w-[130px] text-right">UNIT PRICE</th>
                    <th class="ph-th w-[90px] text-center">QTY</th>
                    <th class="ph-th w-[140px] text-right">TOTAL ({{ form.currency || 'BDT' }})</th>
                 </tr>
              </thead>
              <tbody>
                 <tr v-for="(item, idx) in (form.items || form.details || [])" :key="idx" class="border-b border-gray-50 hover:bg-slate-50 transition-colors">
                    <td class="ph-td text-center font-bold text-gray-300">{{ idx + 1 }}</td>
                    <td class="ph-td">
                       <div class="flex flex-col">
                          <span class="font-black text-slate-800 tracking-tight">{{ item.item_name || item.itemName }}</span>
                          <span class="text-[9px] font-bold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded inline-block w-fit mt-1">{{ item.code || item.itemCode }}</span>
                       </div>
                    </td>
                    <td class="ph-td text-right font-mono font-bold text-slate-500 tracking-tighter">{{ (item.unit_price || item.unitPrice || 0).toLocaleString() }}</td>
                    <td class="ph-td text-center">
                       <span class="px-2 py-1 bg-slate-900 text-white rounded-lg font-black text-[10px]">{{ item.quantity }}</span>
                    </td>
                    <td class="ph-td text-right font-mono font-black text-slate-800 tracking-tighter">{{ ((item.quantity || 0) * (item.unit_price || item.unitPrice || 0)).toLocaleString() }}</td>
                 </tr>
              </tbody>
           </table>
           
           <div class="p-10 bg-slate-50 flex justify-end">
              <div class="w-80 space-y-4">
                 <div class="flex justify-between items-center text-xs font-bold text-slate-400 border-b border-slate-200 pb-3">
                    <span class="uppercase tracking-widest">Discount</span>
                    <span class="font-mono text-slate-800">{{ Number(form.discount_amount || 0).toLocaleString() }}</span>
                 </div>
                 <div class="flex justify-between items-center">
                    <span class="text-[10px] font-black text-slate-900 uppercase tracking-widest">NET PAYABLE ({{ form.currency || 'BDT' }})</span>
                    <span class="text-3xl font-black font-mono tracking-tighter border-b-4 border-blue-600">{{ Number(netAmount).toLocaleString() }}</span>
                 </div>
              </div>
           </div>
        </div>
      </div>

      <div class="col-span-3 space-y-6 sticky top-32">
         <div class="bg-blue-600 p-8 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden">
            <div class="absolute -top-10 -right-10 w-32 h-32 bg-white/20 rounded-full blur-2xl"></div>
            <h4 class="text-[10px] font-black uppercase tracking-[0.3em] mb-8 text-blue-200">Doc Status</h4>
            <div class="flex items-center gap-4 mb-8">
               <div class="h-12 w-12 rounded-2xl bg-white/10 flex items-center justify-center border border-white/20">
                  <el-icon size="24"><Check /></el-icon>
               </div>
               <div>
                  <p class="text-[10px] font-bold text-blue-100 uppercase tracking-widest">Status</p>
                  <p class="text-xl font-black uppercase italic tracking-tight">{{ getStatusText(form.status) }}</p>
               </div>
            </div>
            <el-tooltip content="Generate PDF Report" placement="top">
              <el-button 
                v-can:print="'purchaseOrderTSMI'"
                class="!w-full !h-14 !rounded-2xl font-black !bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] !border-none shadow-xl hover:opacity-90" 
                @click="handlePrint"
              >GENERATE PDF</el-button>
            </el-tooltip>
         </div>

         <div class="bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-50">
            <h4 class="text-[10px] font-black uppercase tracking-[0.3em] mb-6 text-gray-400">Order Remarks</h4>
            <p class="text-xs text-gray-600 leading-relaxed font-medium italic">"{{ form.remarks || 'No specific instructions provided for this procurement cycle.' }}"</p>
         </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { usePOStore } from '@/stores/inventory/transaction/poStore'
import { useRoute } from 'vue-router'
import { ArrowLeft, Printer, Check } from '@element-plus/icons-vue'

const store = usePOStore()
const route = useRoute()
const form = ref({})

onMounted(async () => {
  if (route.params.id) {
    const data = await store.fetchPO(route.params.id)
    if (data) {
      form.value = data
    }
  }
})

const netAmount = computed(() => {
  const items = form.value.items || form.value.details || []
  const total = items.reduce((sum, i) => sum + (Number(i.quantity || 0) * Number(i.unit_price || i.unitPrice || 0)), 0)
  const discount = Number(form.value.discount_amount || 0)
  const vat = Number(form.value.vat_amount || 0)
  const delivery = Number(form.value.delivery_charge || 0)
  return (total - discount + vat + delivery)
})

const getStatusClass = (status) => {
  if (status === 1 || status === 'Open' || status === 'Approved') return 'bg-green-50 text-green-700 border-green-100'
  if (status === 3 || status === 'Cancelled') return 'bg-red-50 text-red-700 border-red-100'
  return 'bg-blue-50 text-blue-700 border-blue-100'
}

const getStatusText = (status) => {
  if (status === 0) return 'Draft'
  if (status === 1) return 'Open'
  if (status === 2) return 'Closed'
  if (status === 3) return 'Cancelled'
  return status || 'N/A'
}

const getRefNo = (row = {}) => row.poNo || row.po_no || row.refNo || 'N/A'

const formatDate = (value) => {
  if (!value) return 'N/A'
  const date = new Date(value)
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

const handlePrint = () => window.print()
</script>

<style scoped>
.ph-th {
  font-size: 10px !important;
  font-weight: 900 !important;
  text-transform: uppercase !important;
  letter-spacing: 0.2em !important;
  padding: 2rem 1.5rem !important;
  background-color: var(--table-header-bg);
  color: var(--table-header-color);
}
.ph-td {
  padding: 2rem 1.5rem !important;
  font-size: 0.875rem !important;
  line-height: 1.25rem !important;
  background-color: var(--table-body-bg);
  color: var(--table-body-color);
}
.view-label {
  display: block;
  font-size: 10px;
  font-weight: 900;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  margin-bottom: 0.375rem;
}
.view-value {
  display: block;
  font-size: 0.875rem;
  line-height: 1.25rem;
  font-weight: 900;
  color: #1e293b;
  letter-spacing: -0.025em;
}
</style>

