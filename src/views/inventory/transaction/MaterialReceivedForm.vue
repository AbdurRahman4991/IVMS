<template>
  <div class="mob mrr-form pb-10">
    <!-- Action Header (Matching PO Style) -->
    <div class="flex justify-between items-center mb-4 bg-white p-4 rounded shadow-sm border border-gray-200">
      <div class="flex items-center gap-3">
        <el-tooltip content="Back to List" placement="top">
          <el-button circle @click="$router.push('/material-received-lists')" size="small" class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] !border-none">
            <el-icon><ArrowLeft /></el-icon>
          </el-button>
        </el-tooltip>
        <div>
          <h1 class="text-xl font-bold text-gray-800 tracking-tight">Material Received Report (MRR)</h1>
          <p class="text-[10px] font-bold text-blue-500 uppercase tracking-widest">Incoming Goods Validation</p>
        </div>
      </div>
      <div class="flex gap-2">
        <el-tooltip content="Save MRR Record" placement="top">
          <el-button 
            v-if="isEdit"
            v-can:edit="'materialReceiveReportTSMI'"
            size="small" 
            class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold" 
            @click="handleSave" 
            :loading="store.submitting"
          >Update</el-button>
          <el-button 
            v-else
            v-can:add="'materialReceiveReportTSMI'"
            size="small" 
            class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold" 
            @click="handleSave" 
            :loading="store.submitting"
          >Save</el-button>
        </el-tooltip>
        <el-tooltip content="Cancel and Go Back" placement="top">
          <el-button size="small" class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold min-w-[80px] shadow-sm" @click="$router.push('/material-received-lists')">Cancel</el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- MRR Header Grid (PR/PO Color bg-[#c0d5e8]) -->
    <div class="bg-[var(--form-header-bg)] p-4 rounded border border-gray-400 shadow-inner mb-4">
      <el-form :model="form" :rules="rules" ref="formRef" label-position="left" label-width="110px" size="small" class="dense-form">
        <el-row :gutter="15">
          <!-- Column 1 -->
          <el-col :span="8">
            <el-form-item label="MRR Ref No:" prop="mrr_no">
              <el-input v-model="form.mrr_no" placeholder="MR-1043/25" class="compact-input" readonly />
            </el-form-item>
            <p v-if="store.errors?.mrr_no" class="text-xs text-red-500 mt-1"> {{ store.errors.mrr_no[0] }} </p>

            <el-form-item label="MRR Date:" prop="date">
              <el-date-picker v-model="form.date" type="date" class="!w-full" format="DD-MMM-YYYY" value-format="YYYY-MM-DD" />
            </el-form-item>
            <p v-if="store.errors?.date" class="text-xs text-red-500 mt-1"> {{ store.errors.date[0] }} </p>
            
            <el-form-item label="Challan No:">
              <el-input v-model="form.challan_no" class="compact-input" />
            </el-form-item>
            <el-form-item label="Challan Date:">
              <div class="flex items-center gap-1">
                <el-checkbox v-model="form.has_challan_date" />
                <el-date-picker v-model="form.challan_date" type="date" class="!w-full" format="DD-MMM-YYYY" value-format="YYYY-MM-DD" />
              </div>
            </el-form-item>
          </el-col>

          <!-- Column 2 -->
          <el-col :span="8">
            <el-form-item label="Supplier:" prop="supplier_id">
              <el-select v-model="form.supplier_id" class="w-full" filterable placeholder="--Select--">
                <el-option v-for="s in supplierStore.suppliers" :key="s.id" :label="s.name" :value="s.id" />
              </el-select>
            </el-form-item>
            <p v-if="store.errors?.supplier_id" class="text-xs text-red-500 mt-1"> {{ store.errors.supplier_id[0] }} </p>
            
            <el-form-item label="Contact Person:">
              <el-input v-model="form.contact_person" class="compact-input" />
            </el-form-item>
            <!-- Gate Pass Sub-section -->
            <fieldset class="border border-slate-400 p-2 rounded mb-1 bg-white/30">
              <legend class="text-[9px] font-bold text-slate-700 px-1 uppercase">Gate Pass</legend>
              <div class="flex gap-2 items-center">
                <span class="text-[11px] font-bold text-slate-700">No</span>
                <el-input v-model="form.gate_pass_no" class="!w-24" size="small" />
                <span class="text-[11px] font-bold text-slate-700">Date</span>
                <el-checkbox v-model="form.has_gate_pass_date" />
                <el-date-picker v-model="form.gate_pass_date" type="date" class="!w-full" size="small" format="DD-MMM-YYYY" value-format="YYYY-MM-DD" />
              </div>
            </fieldset>
          </el-col>

          <!-- Column 3 -->
          <el-col :span="8">
            <el-form-item label="Contact No:">
              <div class="flex gap-1 items-center">
                <el-input v-model="form.contact_no" class="flex-1" size="small" />
                <span class="text-[11px] font-bold text-slate-700 whitespace-nowrap">Status:</span>
                <el-select v-model="form.status" class="!w-24" size="small">
                   <el-option label="Open" value="Open" />
                   <el-option label="Received" value="Received" />
                </el-select>
              </div>
            </el-form-item>
            <el-form-item label="Address:">
              <el-input v-model="form.address" type="textarea" :rows="2" />
            </el-form-item>
            <el-form-item label="Remarks:">
              <el-input v-model="form.remarks" type="textarea" :rows="2" />
            </el-form-item>
            <el-form-item label="Inv. Cost Center:">
              <el-select v-model="form.cost_center_id" class="w-full" filterable placeholder="--Select--">
                <el-option v-for="c in costCenterStore.costCenters" :key="c.id" :label="c.name" :value="c.id" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <!-- Item List Inline Input (PR/PO fieldset Style) -->
    <fieldset class="border border-blue-400 p-3 rounded mb-4 bg-white/50">
      <legend class="px-1">
        <span class="item-list-header">
          <span class="item-list-title-box text-xs font-bold text-blue-800 uppercase bg-white border border-blue-400 rounded">Item List</span>
          <span class="reference-type-box bg-white border border-blue-400 rounded flex items-center px-1">
            <span class="legend-reference-label">Ref Type</span>
            <el-select v-model="form.ref_type" class="reference-type-select" placeholder="--Select--" size="small" @change="onRefTypeChange">
              <el-option label="--Select--" :value="null" />
              <el-option label="Purchase Requisition" value="Purchase Requisition" />
              <el-option label="Purchase Order" value="Purchase Order" />
              <el-option label="Direct" value="Direct" />
            </el-select>
            <el-tooltip :content="form.ref_type === 'Purchase Requisition' ? 'Open PR Selection' : 'Open PO Selection'" placement="top" v-if="form.ref_type === 'Purchase Requisition' || form.ref_type === 'Purchase Order'">
               <el-button 
                 size="small" 
                 type="primary" 
                 circle 
                 class="!w-[18px] !h-[18px] !p-0 flex items-center justify-center animate-pulse shadow-sm shadow-blue-200"
                 @click="form.ref_type === 'Purchase Requisition' ? isPRModalOpen = true : isPOModalOpen = true"
               >
                 <el-icon :size="10"><CaretRight /></el-icon>
               </el-button>
            </el-tooltip>
          </span>
        </span>
      </legend>
      <el-form :model="itemForm" size="small" label-position="top" class="dense-item-form">
        <el-row :gutter="5">
          <el-col :span="6">
            <el-form-item label="Item Name">
              <el-select 
                v-model="itemForm.item_id" 
                filterable 
                remote 
                :remote-method="fetchItems" 
                class="w-full" 
                @change="onItemChange" 
                placeholder="-Select-"
                :loading="itemStore.loading"
              >
                <el-option v-for="i in itemStore.items" :key="i.id" :label="i.name" :value="i.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="2">
            <el-form-item label="Code">
              <el-input v-model="itemForm.code" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Category">
              <el-select v-model="itemForm.category_id" class="w-full" placeholder="-Select-">
                <el-option v-for="c in categoryStore.categories" :key="c.id" :label="c.name" :value="c.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Group">
              <el-select v-model="itemForm.group_id" class="w-full" placeholder="-Select-">
                <el-option v-for="g in groupStore.groups" :key="g.id" :label="g.name" :value="g.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Ware House">
              <el-select v-model="itemForm.warehouse_id" class="w-full" placeholder="-Select-">
                <el-option v-for="w in warehouseStore.warehouses" :key="w.id" :label="w.name" :value="w.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Rack">
              <el-select v-model="itemForm.rack_id" class="w-full" placeholder="-Select-">
                <el-option v-for="r in rackStore.racks" :key="r.id" :label="r.name" :value="r.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="2">
            <el-form-item label="Unit">
              <el-input v-model="itemForm.unit_name" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="2">
            <el-form-item label="Quantity" prop="quantity">
              <el-input-number v-model="itemForm.quantity" :min="1" controls-position="right" class="!w-full" />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="5" class="mt-2 items-end">
          <el-col :span="4">
            <el-form-item label="Brand/Origin">
              <el-input v-model="itemForm.brand_origin" />
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="Remarks">
              <el-input v-model="itemForm.item_remarks" />
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Last Pur. Price">
              <el-input v-model="itemForm.last_pur_price" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Proposed Rate">
              <el-input v-model="itemForm.proposed_rate" />
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Current Stock">
              <el-input v-model="itemForm.current_stock" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Department">
              <el-select v-model="itemForm.department_id" class="w-full" placeholder="-Select-">
                <el-option v-for="d in departmentStore.departments" :key="d.id" :label="d.name" :value="d.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="3" class="flex items-center gap-1 pb-1">
            <el-tooltip content="Add Item to Table" placement="top">
              <el-button size="small" class="flex-1 !h-6 !font-black !bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] !border-none hover:opacity-90" @click="addItem">Add</el-button>
            </el-tooltip>
            <el-tooltip content="Clear Entry Form" placement="top">
              <el-button size="small" class="flex-1 !h-6 !font-black !bg-[var(--reset-btn-bg)] !text-[var(--reset-btn-color)] border-none hover:opacity-90 transition-all active:scale-95" @click="resetItemForm">Clear</el-button>
            </el-tooltip>
          </el-col>
        </el-row>
      </el-form>
    </fieldset>

    <!-- Detailed Table -->
    <div class="bg-white p-1 border border-gray-300 rounded shadow-sm">
      <div class="max-h-[400px] overflow-auto">
        <table class="min-w-full border-collapse text-[11px]">
          <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] font-bold select-none sticky top-0 z-10">
            <tr>
              <th class="th w-[30px]"></th>
              <th class="th">Item Name</th>
              <th class="th w-[60px]">Currency</th>
              <th class="th w-[80px] text-right">Unit Price</th>
              <th class="th w-[80px] text-right">Quantity</th>
              <th class="th w-[60px]">Unit</th>
              <th class="th w-[100px]">Department</th>
              <th class="th w-[100px]">Brand/Origin</th>
              <th class="th w-[100px]">Ware House</th>
              <th class="th w-[80px]">Rack</th>
              <th class="th w-[80px]">OpenQty</th>
              <th class="th w-[30px] text-center">X</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, idx) in form.items" :key="idx" class="hover:bg-blue-50">
              <td class="td text-center"><el-icon><CaretRight /></el-icon></td>
              <td class="td font-bold text-blue-700 bg-blue-50/30">{{ item.item_name }}</td>
              <td class="td text-center">BDT</td>
              <td class="td text-right">{{ Number(item.unit_price || 0).toFixed(2) }}</td>
              <td class="td text-right">{{ Number(item.quantity).toFixed(2) }}</td>
              <td class="td text-center">{{ item.unit_name || 'Pcs' }}</td>
              <td class="td">{{ item.department_name }}</td>
              <td class="td">{{ item.brand_origin }}</td>
              <td class="td text-slate-500">{{ item.warehouse_name }}</td>
              <td class="td">{{ item.rack_name }}</td>
              <td class="td text-right">{{ item.open_qty }}</td>
              <td class="td text-center p-0">
                <el-tooltip content="Remove Item" placement="top">
                  <el-button
                    @click="removeItem(idx)"
                    size="small"
                    class="!w-6 !h-6 !p-0 !min-w-0 !bg-[var(--delete-btn-bg)] !border-none hover:opacity-90 !text-[var(--delete-btn-color)] !font-black !rounded shadow-sm transition-all"
                  >
                    X
                  </el-button>
                </el-tooltip>
              </td>
            </tr>
            <tr v-if="form.items.length === 0">
              <td colspan="12" class="td text-center text-gray-400 py-20 bg-gray-50 italic font-bold">No records found.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Footer -->
    <div class="bg-[var(--form-header-bg)] p-4 rounded border border-gray-400 mt-2 shadow-inner">
       <div class="grid grid-cols-12 gap-4">
          <div class="col-span-8 flex items-center" >
             <span class="text-[11px] font-bold text-slate-700 w-32">Cancel Reason:</span>
             <el-input v-model="form.cancel_reason" type="textarea" :rows="2" class="flex-1 shadow-sm"  />
          </div>
          <div class="col-span-4">
             <div class="flex items-center mb-2">
                <span class="text-[11px] font-bold text-slate-700 w-32">References Type:</span>
                <el-select v-model="form.ref_type" class="flex-1" size="small">
                   <el-option label="Purchase Order" value="Purchase Order" />
                </el-select>
             </div>
             <div class="text-[11px] font-bold text-slate-800 text-right uppercase tracking-tighter">
                Total Record: {{ form.items.length }}
             </div>
          </div>
       </div>
    </div>
    
    <!-- Modals -->
    <PRSelectionModal v-model="isPRModalOpen" @selected="handlePRSelected" />
    <POSelectionModal v-model="isPOModalOpen" @selected="handlePOSelected" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useMRRStore } from '@/stores/inventory/transaction/mrrStore'
import { useSupplierStore } from '@/stores/inventory/setup/supplierStore'
import { useWarehouseStore } from '@/stores/inventory/setup/warehouseStore'
import { useCostCenterStore } from '@/stores/inventory/setup/costCenterStore'
import { useDepartmentStore } from '@/stores/user/setup/departmentStore'
import { useItemStore } from '@/stores/inventory/setup/itemStore'
import { useItemCategoryStore } from '@/stores/inventory/setup/itemCategoryStore'
import { useItemGroupStore } from '@/stores/inventory/setup/itemGroupStore'
import { useRackStore } from '@/stores/inventory/setup/rackStore'
import { ArrowLeft, CaretRight, Loading } from '@element-plus/icons-vue'
import { issueReturnRules } from '@/validation/Rules'
import { ElMessage } from 'element-plus'
import PRSelectionModal from './PRSelectionModal.vue'
import POSelectionModal from './POSelectionModal.vue'
import { usePOStore } from '@/stores/inventory/transaction/poStore'
import { usePRStore } from '@/stores/inventory/transaction/prStore'

const router = useRouter()
const route = useRoute()
const store = useMRRStore()
const supplierStore = useSupplierStore()
const warehouseStore = useWarehouseStore()
const costCenterStore = useCostCenterStore()
const departmentStore = useDepartmentStore()
const itemStore = useItemStore()
const categoryStore = useItemCategoryStore()
const groupStore = useItemGroupStore()
const rackStore = useRackStore()
const poStore = usePOStore()
const prStore = usePRStore()

const isEdit = computed(() => !!route.params.id)
const isPRModalOpen = ref(false)
const isPOModalOpen = ref(false)
const formRef = ref(null)
const rules = issueReturnRules

const form = reactive({
  id: null,
  mrr_no: '',
  date: new Date().toISOString().split('T')[0],
  challan_no: '',
  challan_date: new Date().toISOString().split('T')[0],
  has_challan_date: false,
  supplier_id: null,
  contact_person: '',
  gate_pass_no: '',
  gate_pass_date: new Date().toISOString().split('T')[0],
  has_gate_pass_date: false,
  contact_no: '',
  status: 'Open',
  address: '',
  remarks: '',
  cost_center_id: null,
  cancel_reason: '',
  ref_type: null,
  items: []
})

const itemForm = reactive({
  item_id: null,
  item_name: '',
  code: '',
  category_id: null,
  group_id: null,
  warehouse_id: null,
  rack_id: null,
  unit_name: '',
  quantity: 1,
  unit_price: 0,
  brand_origin: '',
  item_remarks: '',
  last_pur_price: 0,
  proposed_rate: 0,
  current_stock: 0,
  department_id: null
})

onMounted(async () => {
  // Fetch initial lookups
  supplierStore.fetchSuppliers(1)
  warehouseStore.fetchWarehouses(1)
  costCenterStore.fetchCostCenters(1)
  departmentStore.fetchDepartments(1)
  categoryStore.fetchCategories(1)
  groupStore.fetchGroups(1)
  rackStore.fetchRacks(1)

  if (isEdit.value) {
    try {
      const data = await store.fetchMRR(route.params.id)
      if (data) {
        Object.assign(form, data)
        form.id = data.id || data.mrrId || data.invMrrId
        form.mrr_no = data.mrrNo || data.refNo || data.mrr_no
        form.items = data.items || data.details || []
      }
    } catch (e) {
      ElMessage.error('Failed to load MRR')
      router.push('/material-received-lists')
    }
  } else {
    const nextNo = await store.generateMrrNo()
    if (nextNo) form.mrr_no = nextNo
  }
})

const fetchItems = async (query) => {
  if (!query) return
  itemStore.filters.SearchTerm = query
  await itemStore.fetchItems(1)
}

const onItemChange = (val) => {
  const s = itemStore.items.find(i => i.id === val)
  if (s) { 
    itemForm.item_name = s.name 
    itemForm.code = s.code 
    itemForm.unit_name = s.unit_name || 'Pcs'
    itemForm.unit_price = s.last_purchase_price || 0
    itemForm.last_pur_price = s.last_purchase_price || 0
    itemForm.current_stock = s.current_stock || 0
    itemForm.category_id = s.category_id
    itemForm.group_id = s.group_id
  }
}

const addItem = () => {
  if (!itemForm.item_id) {
    ElMessage.warning('Please select an item')
    return
  }
  if (!itemForm.warehouse_id) {
    ElMessage.warning('Please select a warehouse')
    return
  }
  
  const warehouse = warehouseStore.warehouses.find(w => w.id === itemForm.warehouse_id)
  const rack = rackStore.racks.find(r => r.id === itemForm.rack_id)
  const department = departmentStore.departments.find(d => d.id === itemForm.department_id)
  
  form.items.push({
    ...JSON.parse(JSON.stringify(itemForm)),
    warehouse_name: warehouse?.name || '',
    rack_name: rack?.name || '',
    department_name: department?.name || '',
    open_qty: itemForm.quantity
  })
  resetItemForm()
}

const removeItem = (idx) => form.items.splice(idx, 1)

const resetItemForm = () => {
  Object.assign(itemForm, {
    item_id: null, item_name: '', code: '', category_id: null, group_id: null,
    warehouse_id: null, rack_id: null, unit_name: '', quantity: 1, unit_price: 0,
    brand_origin: '', item_remarks: '', last_pur_price: 0, proposed_rate: 0,
    current_stock: 0, department_id: null
  })
}

const onRefTypeChange = (val) => {
  if (val === 'Purchase Requisition') {
    isPRModalOpen.value = true
  } else if (val === 'Purchase Order') {
    isPOModalOpen.value = true
  }
}

const handlePRSelected = (items) => {
  items.forEach(item => {
    const exists = form.items.find(i => i.referenceDetailId === (item.id || item.prDetailId))
    if (!exists) {
      form.items.push({
        item_id: item.invItemId,
        item_name: item.itemName,
        code: item.itemCode,
        quantity: item.quantity,
        unit_price: item.rate || 0,
        unit_name: item.unitName,
        invUnitId: item.invUnitId,
        brand_origin: item.brandOrigin,
        item_remarks: item.remarks,
        referenceTypeId: 1, // PR Type
        referenceId: item.prId || item.invPurchaseRequisitionId,
        referenceNo: item.refNo || item.prNo,
        referenceDetailId: item.id || item.prDetailId,
        warehouse_id: item.warehouseId,
        warehouse_name: item.warehouseName,
        department_id: item.departmentId,
        department_name: item.departmentName,
        open_qty: item.quantity
      })
    }
  })
  ElMessage.success(`Integrated ${items.length} items from PR`)
}

const handlePOSelected = (items) => {
  items.forEach(item => {
    // Assuming PO item structure similar to PR or main PO list details
    const exists = form.items.find(i => i.referenceDetailId === (item.id || item.poDetailId))
    if (!exists) {
      form.items.push({
        item_id: item.invItemId || item.itemId,
        item_name: item.itemName,
        code: item.itemCode || item.code,
        quantity: item.quantity,
        unit_price: item.rate || item.unitPrice || 0,
        unit_name: item.unitName,
        invUnitId: item.invUnitId || item.unitId,
        brand_origin: item.brandOrigin || item.brand,
        item_remarks: item.remarks,
        referenceTypeId: 2, // PO Type
        referenceId: item.poId || item.invPurchaseOrderId,
        referenceNo: item.refNo || item.poNo,
        referenceDetailId: item.id || item.poDetailId,
        warehouse_id: item.warehouseId || item.locationId,
        warehouse_name: item.warehouseName || item.locationName,
        department_id: item.departmentId,
        department_name: item.departmentName,
        open_qty: item.quantity
      })
    }
  })
  ElMessage.success(`Integrated ${items.length} items from PO`)
}

// Watch for modal close to unselect Ref Type
watch(isPRModalOpen, (newVal) => {
  if (!newVal) form.ref_type = null
})
watch(isPOModalOpen, (newVal) => {
  if (!newVal) form.ref_type = null
})

const handleSave = async () => {
  if (!form.items.length) {
    ElMessage.warning('Please add at least one item')
    return
  }

  try {
    await formRef.value.validate()
    await store.saveMRR(form)
    router.push('/material-received-lists')
  } catch (err) {
    console.error('Validation or Save failed', err)
  }
}
</script>

<style scoped>
.mrr-form {
  background-color: #f8fafc;
  padding: 0.5rem;
  min-height: 100vh;
  font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji";
}
.dense-form :deep(.el-form-item) {
  margin-bottom: 0.25rem !important;
}
.dense-form :deep(.el-form-item__label) {
  font-size: 11px !important;
  padding-bottom: 0 !important;
  font-weight: 700 !important;
  color: #334155 !important;
}
.compact-input :deep(.el-input__inner) {
  height: 1.5rem !important;
  font-size: 0.75rem !important;
}

.dense-item-form :deep(.el-form-item) {
  margin-bottom: 0 !important;
}
.dense-item-form :deep(.el-form-item__label) {
  font-size: 10px !important;
  font-weight: 900 !important;
  padding-bottom: 0 !important;
  margin-bottom: -4px !important;
  text-transform: uppercase !important;
  color: #64748b !important;
  letter-spacing: -0.025em !important;
}

.th { 
  border: 1px solid #ccc; padding: 4px 6px; text-align: left; 
  background-color: var(--table-header-bg); color: var(--table-header-color); font-weight: 800; text-transform: uppercase;
}
.td { border: 1px solid #eee; padding: 4px 6px; }

:deep(.el-input__wrapper) {
  box-shadow: none !important;
  border: 1px solid #cbd5e1 !important;
  border-radius: 0 !important;
}
:deep(.el-radio__label) {
  font-size: 10px !important;
  font-weight: 700 !important;
  text-transform: uppercase !important;
}
:deep(.el-tabs--border-card) {
  border: none !important;
  box-shadow: none !important;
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

.reference-type-box .reference-type-select {
  width: 10.75rem;
}

.reference-type-select :deep(.el-select__wrapper) {
  min-height: 1.35rem;
  border-color: #2563eb !important;
  border-radius: 4px !important;
  box-shadow: 0 0 0 1px rgba(37, 99, 235, 0.75) inset !important;
  background-color: #f8fbff !important;
}

.reference-type-select :deep(.el-select__placeholder),
.reference-type-select :deep(.el-select__selected-item) {
  color: #1d4ed8 !important;
  font-weight: 700 !important;
}

@media (max-width: 768px) {
  .mrr-form {
    max-height: 100vh;
    overflow-x: auto;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
  }

  .mrr-form > .flex.justify-between {
    position: sticky;
    top: 0;
    left: 0;
    width: calc(100vw - 1rem);
    min-width: 0 !important;
    z-index: 50;
  }

  .mrr-form > .bg-\[var\(--form-header-bg\)\],
  .mrr-form > fieldset,
  .mrr-form > .bg-white,
  .mrr-form > .overflow-x-auto {
    min-width: 1100px;
  }

  .mrr-form > .bg-white table,
  .mrr-form > .overflow-x-auto table {
    min-width: 1100px;
  }
}
</style>
