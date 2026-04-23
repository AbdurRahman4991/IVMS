<template>
  <div class="mob po-form pb-10">
    <!-- Action Header (PR Style) -->
    <div class="flex justify-between items-center mb-4 bg-white p-4 rounded shadow-sm border border-gray-200">
      <div class="flex items-center gap-3">
        <el-tooltip content="Back to List" placement="top">
          <el-button circle @click="$router.push('/purchase-order-lists')" size="small" class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] !border-none">
            <el-icon><ArrowLeft /></el-icon>
          </el-button>
        </el-tooltip>
        <div>
          <h1 class="text-xl font-bold text-gray-800 tracking-tight">Purchase Order</h1>
          <p class="text-[10px] font-bold text-blue-500 uppercase tracking-widest">Aman Group Inventory System</p>
        </div>
      </div>
      <div class="flex gap-2">
        <el-tooltip content="Save Purchase Order" placement="top">
          <el-button 
            v-if="isEdit"
            v-can:edit="'purchaseOrderTSMI'"
            size="small" 
            class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold" 
            @click="handleSave" 
            :loading="store.submitting"
          >Update</el-button>
          <el-button 
            v-else
            v-can:add="'purchaseOrderTSMI'"
            size="small" 
            class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold" 
            @click="handleSave" 
            :loading="store.submitting"
          >Save</el-button>
        </el-tooltip>
        <el-tooltip content="Cancel and Go Back" placement="top">
          <el-button size="small" class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold min-w-[80px] shadow-sm" @click="$router.push('/purchase-order-lists')">Cancel</el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- PO Header Grid (PR Color bg-[#c0d5e8]) -->
    <div class="bg-[var(--form-header-bg)] p-4 rounded border border-gray-400 shadow-inner mb-4">
      <el-form :model="form" :rules="rules" ref="formRef" label-position="left" label-width="110px" size="small" class="dense-form">
        <el-row :gutter="15">
          <!-- Column 1 -->
          <el-col :span="8">
            <el-form-item label="PO Reference No:" prop="po_no">
              <el-input v-model="form.po_no" placeholder="PO-1062/25" class="compact-input" readonly />
            </el-form-item>
            <p v-if="store.errors?.po_no" class="text-xs text-red-500 mt-1"> {{ store.errors.po_no[0] }} </p>
            <el-form-item label="Supplier:">
              <el-select v-model="form.supplier_id" class="w-full" filterable placeholder="--Select--">
                <el-option v-for="s in supplierStore.suppliers" :key="s.id" :label="s.name" :value="s.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="Remarks:">
              <el-input v-model="form.remarks" type="textarea" :rows="3" placeholder="Remarks" />
            </el-form-item>
          </el-col>

          <!-- Column 2 -->
          <el-col :span="8">
            <el-form-item label="Date:">
              <el-date-picker v-model="form.date" type="date" class="!w-full" format="DD-MMM-YYYY" value-format="YYYY-MM-DD" />
            </el-form-item>
            <el-form-item label="Delivery Date:">
              <el-date-picker v-model="form.delivery_date" type="date" class="!w-full" format="DD-MMM-YYYY" value-format="YYYY-MM-DD" />
            </el-form-item>
            <el-form-item label="Mode Of Payment:">
              <el-select v-model="form.payment_mode" class="w-full">
                <el-option label="Cheque" value="Cheque" />
                <el-option label="Cash" value="Cash" />
              </el-select>
            </el-form-item>
            <div class="flex gap-2">
               <span class="text-[11px] font-bold text-slate-700 w-[110px]">Currency :</span>
               <el-select v-model="form.currency" class="!w-24" size="small">
                  <el-option label="BDT" value="BDT" />
                  <el-option label="USD" value="USD" />
               </el-select>
               <span class="text-[11px] font-bold text-slate-700 px-1">Rate :</span>
               <el-input v-model="form.exchange_rate" class="!w-20" size="small" />
            </div>
          </el-col>

          <!-- Column 3 -->
          <el-col :span="8">
            <el-form-item label="Document Status:" prop="doc_status">
              <el-select v-model="form.doc_status" class="w-full">
                <el-option label="Open" value="Open" />
                <el-option label="Closed" value="Closed" />
              </el-select>
            </el-form-item>
            <p v-if="store.errors?.doc_status" class="text-xs text-red-500 mt-1"> {{ store.errors.doc_status[0] }} </p>
            <el-form-item label="Approval Status :">
              <el-input v-model="form.approval_status" readonly class="compact-input" placeholder="Pending" />
            </el-form-item>
            <el-form-item label="Purchase Type:">
              <el-radio-group v-model="form.purchase_type">
                <el-radio label="Local">Local</el-radio>
                <el-radio label="Foreign">Foreign</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="Attention Name:">
              <el-input v-model="form.attention_name" class="compact-input" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <!-- Item List Inline Input (PR fieldset Style) -->
    <fieldset class="border border-blue-400 p-3 rounded mb-4 bg-white/50">
      <legend class="px-1">
        <span class="item-list-header">
          <span class="item-list-title-box text-xs font-bold text-blue-800 uppercase bg-white border border-blue-400 rounded">Item List</span>
          <span class="reference-type-box bg-white border border-blue-400 rounded flex items-center px-1">
            <span class="legend-reference-label">Ref Type</span>
            <el-select v-model="form.ref_type" class="reference-type-select" placeholder="--Select--" size="small" @change="onRefTypeChange">
              <el-option label="--Select--" :value="null" />
              <el-option label="Purchase Requisition" value="Purchase Requisition" />
              <el-option label="Direct Order" value="Direct Order" />
            </el-select>
            <el-tooltip content="Open PR Selection" placement="top" v-if="form.ref_type === 'Purchase Requisition'">
               <el-button 
                 size="small" 
                 type="primary" 
                 circle 
                 class="!w-5 !h-5 !p-0 ml-1 shadow-sm animate-pulse" 
                 @click="isPRModalOpen = true"
               >
                 <el-icon :size="10"><CaretRight /></el-icon>
               </el-button>
            </el-tooltip>
          </span>
        </span>
      </legend>
      <el-form :model="itemForm" size="small" label-position="top" class="dense-item-form">
        <el-row :gutter="5">
          <el-col :span="8">
            <div class="flex items-center gap-4 mb-[-4px]">
               <h3 class="text-[10px] font-black text-slate-500 uppercase tracking-tighter">Item Name</h3>
               <el-radio-group v-model="itemForm.type" size="small">
                  <el-radio label="Item">Item</el-radio>
                  <el-radio label="Service">Service</el-radio>
               </el-radio-group>
            </div>
            <el-select 
              v-model="itemForm.item_id" 
              filterable 
              remote 
              :remote-method="fetchItems" 
              class="w-full" 
              @change="onItemChange"
              :loading="itemStore.loading"
            >
              <el-option v-for="i in itemStore.items" :key="i.id" :label="i.name" :value="i.id" />
            </el-select>
          </el-col>
          <el-col :span="4">
            <el-form-item label="Category">
              <el-select v-model="itemForm.category_id" class="w-full">
                <el-option v-for="c in categoryStore.categories" :key="c.id" :label="c.name" :value="c.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="Group">
              <el-select v-model="itemForm.group_id" class="w-full">
                <el-option v-for="g in groupStore.groups" :key="g.id" :label="g.name" :value="g.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="2">
            <el-form-item label="Unit">
              <el-input v-model="itemForm.unit_name" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Rate">
              <el-input v-model="itemForm.unit_price" />
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Quantity">
              <el-input-number v-model="itemForm.quantity" :min="1" controls-position="right" class="!w-full" />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="5" class="mt-2 items-end">
          <el-col :span="4">
            <el-form-item label="Brand/Origin">
              <el-input v-model="itemForm.brand" />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="Specification">
              <el-input v-model="itemForm.specification" />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="Location">
              <el-select v-model="itemForm.warehouse_id" class="w-full">
                <el-option v-for="w in warehouseStore.warehouses" :key="w.id" :label="w.name" :value="w.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="Remarks">
              <el-input v-model="itemForm.item_remarks" />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="&nbsp;">
              <div class="flex gap-2">
                <el-tooltip content="Add Item to Table" placement="top">
                  <el-button class="flex-1 !h-[24px] !font-black !bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 transition-all font-bold" @click="addItem">Add</el-button>
                </el-tooltip>
                <el-tooltip content="Clear Entry Form" placement="top">
                  <el-button class="flex-1 !h-[24px] !font-black !bg-[var(--reset-btn-bg)] !text-[var(--reset-btn-color)] border-none hover:opacity-90 transition-all font-bold" @click="resetItemForm">Clear</el-button>
                </el-tooltip>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </fieldset>

    <!-- PO Item Table (PR Style) -->
    <div class="bg-white p-1 border border-gray-300 rounded shadow-sm">
      <el-tabs type="border-card" class="po-tabs">
        <el-tab-pane label="Item List">
          <div class="max-h-[300px] overflow-auto">
            <table class="min-w-full border-collapse text-[11px]">
              <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] font-bold select-none sticky top-0 z-10">
                <tr>
                  <th class="th w-[30px]"></th>
                  <th class="th w-[80px]">Code</th>
                  <th class="th">Item</th>
                  <th class="th w-[50px]">Unit</th>
                  <th class="th w-[70px] text-right">Quantity</th>
                  <th class="th w-[100px] text-right">Pending Qty</th>
                  <th class="th w-[60px]">Currency</th>
                  <th class="th w-[80px] text-right">Unit Price</th>
                  <th class="th w-[70px] text-right">Discount</th>
                  <th class="th w-[100px] text-right">Total Amount</th>
                  <th class="th w-[150px]">Location</th>
                  <th class="th w-[150px]">Remarks</th>
                  <th class="th w-[30px] text-center">X</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, idx) in form.items" :key="idx" 
                    @click="handleRowClick(item, idx)"
                    class="hover:bg-blue-50 cursor-pointer transition-colors"
                    :class="{ 'bg-blue-100/50': editingIndex === idx }"
                >
                  <td class="td text-center">
                    <el-icon v-if="editingIndex === idx"><CaretRight /></el-icon>
                    <span v-else>{{ idx + 1 }}</span>
                  </td>
                  <td class="td font-mono">{{ item.code || item.itemCode }}</td>
                  <td class="td text-blue-700 font-bold bg-blue-50/30">
                    {{ item.item_name || item.itemName }}
                    <div v-if="item.referenceNo" class="text-[9px] text-orange-600 font-black tracking-widest uppercase">REF: {{ item.referenceNo }}</div>
                  </td>
                  <td class="td text-center">{{ item.unit_name || item.unitName }}</td>
                  <td class="td text-right font-bold">{{ Number(item.quantity).toFixed(2) }}</td>
                  <td class="td text-right">{{ Number(item.pending_qty || 0).toFixed(2) }}</td>
                  <td class="td text-center">{{ form.currency }}</td>
                  <td class="td text-right text-blue-600 font-bold italic tracking-tighter">{{ Number(item.unit_price || item.rate).toFixed(3) }}</td>
                  <td class="td text-right">0.00</td>
                  <td class="td text-right font-black text-emerald-700">{{ ((item.quantity) * (item.unit_price || item.rate || 0)).toFixed(2) }}</td>
                  
                  <!-- Click to Edit Location -->
                  <td class="td" @click.stop>
                    <el-popover placement="top" :width="200" trigger="click">
                      <template #reference>
                        <div class="cursor-pointer hover:text-blue-600 underline decoration-dotted flex items-center justify-between">
                          <span>{{ item.location_name || item.locationName || 'Select...' }}</span>
                          <el-icon class="ml-1"><Edit /></el-icon>
                        </div>
                      </template>
                      <el-select v-model="item.warehouse_id" size="small" placeholder="Select Location" @change="(val) => updateRowLocation(item, val)">
                        <el-option v-for="w in warehouseStore.warehouses" :key="w.id" :label="w.name" :value="w.id" />
                      </el-select>
                    </el-popover>
                  </td>

                  <!-- Click to Edit Remarks -->
                  <td class="td" @click.stop>
                    <el-popover placement="top" :width="250" trigger="click">
                      <template #reference>
                        <div class="cursor-pointer hover:text-blue-600 underline decoration-dotted truncate max-w-[140px] flex items-center justify-between">
                          <span>{{ item.item_remarks || item.remarks || 'No remarks' }}</span>
                          <el-icon class="ml-1"><Edit /></el-icon>
                        </div>
                      </template>
                      <el-input v-model="item.item_remarks" type="textarea" :rows="2" size="small" placeholder="Enter remarks" />
                    </el-popover>
                  </td>

                  <td class="td text-center p-0" @click.stop>
                    <el-tooltip content="Remove Item" placement="top">
                      <button @click="removeItem(idx)" class="bg-[var(--delete-btn-bg)] text-[var(--delete-btn-color)] hover:opacity-90 px-2 rounded font-bold transition-all shadow-sm">X</button>
                    </el-tooltip>
                  </td>
                </tr>
                <tr v-if="!form.items.length">
                  <td colspan="13" class="td text-center py-20 text-gray-400 italic font-black uppercase tracking-widest bg-gray-50/50">No items added to this order.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </el-tab-pane>
        <el-tab-pane label="Attachment">Attachment content here</el-tab-pane>
      </el-tabs>
    </div>

    <!-- Item Detail Box / Editor Panel (Premium Design) -->
    <div v-if="editingIndex !== null" class="mt-4 bg-white rounded-2xl border-2 border-blue-500 shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-4 duration-300">
      <div class="bg-blue-500 p-3 flex justify-between items-center">
        <div class="flex items-center gap-2">
          <el-icon class="text-white text-xl"><Edit /></el-icon>
          <h3 class="text-white font-black uppercase tracking-widest text-xs">Item Detail Editor</h3>
        </div>
        <el-button circle size="small" class="!bg-white/20 !text-white border-none hover:!bg-white/40" @click="closeEditor">
          <el-icon><Close /></el-icon>
        </el-button>
      </div>
      
      <div class="p-6">
        <div class="grid grid-cols-12 gap-8">
          <!-- Readonly Info -->
          <div class="col-span-4 bg-slate-50 p-5 rounded-xl border border-slate-200">
            <h4 class="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Core Information</h4>
            <div class="space-y-4">
              <div class="flex flex-col">
                <span class="text-[9px] font-black text-slate-500 uppercase">Item Name</span>
                <span class="text-sm font-black text-slate-800 uppercase leading-tight">{{ itemEditor.item_name }}</span>
              </div>
              <div class="flex flex-col">
                <span class="text-[9px] font-black text-slate-500 uppercase">Item Code</span>
                <span class="text-xs font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-100 self-start mt-1">{{ itemEditor.code }}</span>
              </div>
              <div class="grid grid-cols-2 gap-4 mt-2">
                <div class="flex flex-col">
                  <span class="text-[9px] font-black text-slate-500 uppercase">Category</span>
                  <span class="text-[11px] font-bold text-slate-700 uppercase tracking-tighter">{{ itemEditor.category_name || 'N/A' }}</span>
                </div>
                <div class="flex flex-col">
                  <span class="text-[9px] font-black text-slate-500 uppercase">Group</span>
                  <span class="text-[11px] font-bold text-slate-700 uppercase tracking-tighter">{{ itemEditor.group_name || 'N/A' }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Editable Fields -->
          <div class="col-span-8">
            <el-form :model="itemEditor" label-position="top" size="default">
              <el-row :gutter="20">
                <el-col :span="6">
                  <el-form-item label="Brand/Origin">
                    <el-input v-model="itemEditor.brand" placeholder="e.g. Samsung/Korea" />
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="Specification">
                    <el-input v-model="itemEditor.specification" placeholder="Technical specs" />
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="Rate (Price)">
                    <el-input-number v-model="itemEditor.unit_price" :precision="3" :step="1" class="!w-full" controls-position="right" />
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="Quantity">
                    <el-input-number v-model="itemEditor.quantity" :min="0.01" :step="1" class="!w-full" controls-position="right" />
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="20" class="mt-2">
                <el-col :span="8">
                  <el-form-item label="Location (Warehouse)">
                    <el-select v-model="itemEditor.warehouse_id" class="w-full" @change="onEditorLocationChange">
                      <el-option v-for="w in warehouseStore.warehouses" :key="w.id" :label="w.name" :value="w.id" />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="16">
                  <el-form-item label="Remarks">
                    <el-input v-model="itemEditor.item_remarks" placeholder="Notes about this item..." />
                  </el-form-item>
                </el-col>
              </el-row>
            </el-form>

            <div class="mt-6 pt-4 border-t border-slate-100 flex justify-between items-center">
              <div class="flex items-center gap-6">
                <div class="flex flex-col">
                   <span class="text-[10px] font-black text-slate-400 uppercase">Calculation</span>
                   <span class="text-xl font-black text-emerald-600 tracking-tighter italic">Net: {{ (itemEditor.quantity * itemEditor.unit_price).toFixed(2) }} {{ form.currency }}</span>
                </div>
                <div v-if="itemEditor.referenceNo" class="bg-orange-50 px-3 py-1 rounded-lg border border-orange-200">
                   <span class="text-[9px] font-black text-orange-500 uppercase block">Source Ref</span>
                   <span class="text-[11px] font-black text-orange-700 tracking-tight">{{ itemEditor.referenceNo }}</span>
                </div>
              </div>
              <div class="flex gap-3">
                <el-button @click="closeEditor" class="!rounded-xl font-bold uppercase tracking-widest text-[10px] px-6">Cancel</el-button>
                <el-button type="primary" class="!rounded-xl font-black uppercase tracking-widest text-[10px] px-10 shadow-lg shadow-blue-200" @click="updateItem">Update Row</el-button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Footer & Bottom Actions -->
    <div class="bg-[var(--form-header-bg)] p-4 rounded border border-gray-400 mt-2 shadow-inner">
       <div class="grid grid-cols-12 gap-4">
          <div class="col-span-8">
             <div class="flex items-center mb-2">
                <span class="text-[11px] font-bold text-slate-700 w-24">Subject :</span>
                <el-input v-model="form.subject" placeholder="Purchase Order for Supply" class="flex-1" />
             </div>
             <div>
                <span class="text-[11px] font-bold text-slate-700 block mb-1">Terms and Condition:</span>
                <div class="flex gap-2">
                   <el-tooltip content="Fetch Preset Terms" placement="top">
                      <el-button size="small" class="!text-[10px] !h-10 !px-2 bg-white !border-slate-300 hover:!border-[var(--primary-btn-bg)] hover:!text-[var(--primary-btn-bg)] transition-colors" @click="openTCModal">Select New TC</el-button>
                   </el-tooltip>
                   <el-input v-model="form.terms_condition" type="textarea" :rows="6" class="flex-1 shadow-sm" />
                </div>
             </div>
          </div>
          <div class="col-span-4 space-y-1">
             <div class="calc-row">
                <span>Total Before Discount :</span>
                <el-input v-model="grossTotalDisplay" readonly class="!w-40" />
             </div>
             <div class="calc-row">
                <div class="flex gap-1 items-center">
                   <span>Discount :</span>
                   <el-input v-model="form.discount_percent" class="!w-16" size="small" />
                   <span>%</span>
                </div>
                <el-input v-model="form.discount_amount" class="!w-40" />
             </div>
             <div class="calc-row">
                <span>VAT:</span>
                <el-input v-model="form.vat_amount" class="!w-40" />
             </div>
             <div class="calc-row">
                <span>Delivery Charge:</span>
                <el-input v-model="form.delivery_charge" class="!w-40" />
             </div>
             <div class="calc-row border-t border-slate-400 pt-1">
                <span class="font-bold">Net Amount:</span>
                <el-input v-model="netAmount" readonly class="!w-40 font-bold" />
             </div>
          </div>
       </div>

       <!-- Action Footer -->
       <div class="mt-4 flex flex-wrap gap-2 pt-4 border-t border-slate-400">
          
          <div class="ml-auto flex items-center gap-4">
             <div class="flex items-center gap-2">
                <span class="text-[11px] font-bold">Reference Type:</span>
                <el-select v-model="form.ref_type" class="!w-48" size="small" @change="onRefTypeChange">
                   <el-option label="--Select--" :value="null" />
                   <el-option label="Purchase Requisition" value="Purchase Requisition" />
                   <el-option label="Direct Order" value="Direct Order" />
                </el-select>
             </div>
             <span class="text-[11px] font-bold text-slate-800">Total Record: {{ form.items.length }}</span>
          </div>
       </div>
    </div>

    <!-- TC Selection Modal -->
    <el-dialog title="Select Terms & Condition" v-model="isTCModalOpen" width="800px">
      <div class="max-h-[500px] overflow-auto border rounded shadow-sm">
        <table class="min-w-full border-collapse text-xs">
          <thead class="bg-gray-100 sticky top-0 font-bold">
            <tr>
              <th class="th w-[50px] text-center">SL</th>
              <th class="th w-[150px]">Subject</th>
              <th class="th">Terms Condition</th>
              <th class="th w-[100px] text-center">Action</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, index) in poTermsStore.poTerms" :key="row.id" class="hover:bg-blue-50 border-b">
              <td class="td text-center">{{ index + 1 }}</td>
              <td class="td">{{ row.subject }}</td>
              <td class="td">
                <div class="line-clamp-3 text-[11px]" v-html="row.terms_condition"></div>
              </td>
              <td class="td text-center">
                <el-button size="small" type="primary" plain @click="applyTC(row)">Apply</el-button>
              </td>
            </tr>
            <tr v-if="!poTermsStore.poTerms.length">
              <td colspan="4" class="td text-center text-gray-500 py-6">No terms found.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </el-dialog>

    <!-- PR Selection Modal -->
    <PRSelectionModal v-model="isPRModalOpen" @selected="handlePRSelected" />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { usePOStore } from '@/stores/inventory/transaction/poStore'
import { usePoTermsStore } from '@/stores/inventory/setup/poTermsStore'
import { useSupplierStore } from '@/stores/inventory/setup/supplierStore'
import { useWarehouseStore } from '@/stores/inventory/setup/warehouseStore'
import { useItemCategoryStore } from '@/stores/inventory/setup/itemCategoryStore'
import { useItemGroupStore } from '@/stores/inventory/setup/itemGroupStore'
import { useItemStore } from '@/stores/inventory/setup/itemStore'
import { ArrowLeft, CaretRight, Edit, Close, CaretBottom } from '@element-plus/icons-vue'
import { issueReturnRules } from '@/validation/Rules'
import { ElMessage } from 'element-plus'
import PRSelectionModal from './PRSelectionModal.vue'

const router = useRouter()
const route = useRoute()
const store = usePOStore()
const poTermsStore = usePoTermsStore()
const supplierStore = useSupplierStore()
const warehouseStore = useWarehouseStore()
const categoryStore = useItemCategoryStore()
const groupStore = useItemGroupStore()
const itemStore = useItemStore()

const isEdit = ref(false)
const isTCModalOpen = ref(false)
const isPRModalOpen = ref(false)
const editingIndex = ref(null)
const rules = issueReturnRules
const formRef = ref(null)

const form = reactive({
  id: null,
  po_no: '',
  supplier_id: null,
  date: new Date().toISOString().split('T')[0],
  delivery_date: new Date().toISOString().split('T')[0],
  remarks: '',
  payment_mode: 'Cheque',
  doc_status: 'Open',
  approval_status: 'Pending',
  purchase_type: 'Local',
  currency: 'BDT',
  exchange_rate: '1.000',
  attention_name: '',
  subject: '',
  terms_condition: '',
  discount_percent: 0,
  discount_amount: 0,
  vat_amount: 0,
  delivery_charge: 0,
  cancel_reason: '',
  ref_type: null,
  items: []
})

const itemForm = reactive({
  type: 'Item',
  item_id: null,
  item_name: '',
  code: '',
  category_id: null,
  group_id: null,
  warehouse_id: null,
  unit_name: '',
  quantity: 1,
  unit_price: 0,
  brand: '',
  specification: '',
  item_remarks: '',
  referenceTypeId: null,
  referenceId: null,
  referenceDetailId: null,
  locationId: null,
  departmentId: null
})

const itemEditor = reactive({
  item_id: null,
  item_name: '',
  code: '',
  category_name: '',
  group_name: '',
  warehouse_id: null,
  unit_name: '',
  quantity: 1,
  unit_price: 0,
  brand: '',
  specification: '',
  item_remarks: '',
  referenceNo: '',
  referenceTypeId: null,
  referenceId: null,
  referenceDetailId: null,
  locationId: null,
  departmentId: null
})

onMounted(async () => {
  // Fetch initial lookups
  supplierStore.fetchSuppliers(1)
  warehouseStore.fetchWarehouses(1)
  categoryStore.fetchCategories(1)
  groupStore.fetchGroups(1)

  if (route.params.id) {
    isEdit.value = true
    try {
      const data = await store.fetchPO(route.params.id)
      if (data) {
        Object.assign(form, data)
        // Normalize fields if backend sends them in different case
        form.id = data.id || data.purchaseOrderId
        form.po_no = data.poNo || data.po_no || data.refNo
        form.supplier_id = data.supplierId || data.supplier_id
        form.items = data.items || data.details || []
      }
    } catch (e) {
      ElMessage.error('Failed to load Purchase Order')
      router.push('/purchase-order-lists')
    }
  } else {
    // Generate next PO No
    const nextNo = await store.generatePoNo()
    if (nextNo) form.po_no = nextNo
  }
})

const grossTotalLineItems = computed(() => {
  return (form.items || []).reduce((sum, i) => sum + (Number(i.quantity || 0) * Number(i.unit_price || 0)), 0)
})

const grossTotalDisplay = computed(() => grossTotalLineItems.value.toFixed(2))

const netAmount = computed(() => {
  const total = grossTotalLineItems.value
  const discount = Number(form.discount_amount || 0)
  const vat = Number(form.vat_amount || 0)
  const delivery = Number(form.delivery_charge || 0)
  return (total - discount + vat + delivery).toFixed(2)
})

const fetchItems = async (query) => {
  if (!query) return
  itemStore.filters.SearchTerm = query
  await itemStore.fetchItems(1)
}

const onItemChange = (val) => {
  const selected = itemStore.items.find(i => i.id === val)
  if (selected) {
    itemForm.item_name = selected.name
    itemForm.code = selected.code
    itemForm.unit_name = selected.unit_name || 'Pcs'
    itemForm.unit_price = selected.last_purchase_price || 0
    itemForm.category_id = selected.category_id
    itemForm.group_id = selected.group_id
  }
}

const addItem = () => {
  if (!itemForm.item_id) {
    ElMessage.warning('Please select an item')
    return
  }
  if (!itemForm.warehouse_id) {
    ElMessage.warning('Please select a location')
    return
  }
  const warehouse = warehouseStore.warehouses.find(w => w.id === itemForm.warehouse_id)
  form.items.push({ 
    ...JSON.parse(JSON.stringify(itemForm)), 
    location_name: warehouse?.name || '' 
  })
  resetItemForm()
}

const removeItem = (idx) => form.items.splice(idx, 1)

const resetItemForm = () => {
  Object.assign(itemForm, {
    item_id: null, item_name: '', code: '', warehouse_id: null, unit_name: '', quantity: 1, unit_price: 0,
    brand: '', specification: '', item_remarks: '', referenceTypeId: null, referenceId: null, referenceDetailId: null,
    locationId: null, departmentId: null
  })
}

const onRefTypeChange = (val) => {
  if (val === 'Purchase Requisition') {
    isPRModalOpen.value = true
  } else if (val === null) {
    // Handled by el-option label="--Select--" :value="null"
  }
}

const handlePRSelected = (items) => {
  items.forEach(item => {
    // Prevent duplicate based on referenceDetailId (PR Item ID)
    const exists = form.items.find(i => i.referenceDetailId === (item.id || item.prDetailId))
    if (!exists) {
      form.items.push({
        invItemId: item.invItemId,
        item_name: item.itemName,
        code: item.itemCode,
        quantity: item.quantity,
        rate: item.rate || 0,
        unit_price: item.rate || 0,
        unit_name: item.unitName,
        invUnitId: item.invUnitId,
        specification: item.specification,
        remarks: item.remarks,
        item_remarks: item.remarks,
        brandOrigin: item.brandOrigin,
        brand: item.brandOrigin,
        referenceTypeId: 1, // PR Type
        referenceId: item.prId || item.invPurchaseRequisitionId,
        referenceNo: item.refNo || item.prNo,
        referenceDetailId: item.id || item.prDetailId,
        warehouse_id: item.warehouseId,
        locationId: item.warehouseId,
        location_name: item.warehouseName,
        departmentId: item.departmentId,
        category_name: item.categoryName,
        group_name: item.groupName,
        pending_qty: item.quantity
      })
    }
  })
  ElMessage.success(`Integrated ${items.length} items from PR`)
}

// Watch for modal close to unselect Ref Type
watch(isPRModalOpen, (newVal) => {
  if (!newVal) {
    form.ref_type = null
  }
})

const handleRowClick = (item, idx) => {
  editingIndex.value = idx
  Object.assign(itemEditor, {
    ...item,
    unit_price: item.unit_price || item.rate || 0,
    item_remarks: item.item_remarks || item.remarks || ''
  })
}

const closeEditor = () => {
  editingIndex.value = null
}

const updateItem = () => {
  if (editingIndex.value !== null) {
    const item = form.items[editingIndex.value]
    Object.assign(item, {
      ...itemEditor,
      rate: itemEditor.unit_price,
      remarks: itemEditor.item_remarks,
      brandOrigin: itemEditor.brand,
      locationId: itemEditor.warehouse_id
    })
    closeEditor()
    ElMessage.success('Item updated')
  }
}

const updateRowLocation = (item, warehouseId) => {
  const warehouse = warehouseStore.warehouses.find(w => w.id === warehouseId)
  item.warehouse_id = warehouseId
  item.locationId = warehouseId
  item.location_name = warehouse?.name || ''
}

const onEditorLocationChange = (val) => {
  const warehouse = warehouseStore.warehouses.find(w => w.id === val)
  itemEditor.location_name = warehouse?.name || ''
}

const handleSave = async () => {
  if (!form.items.length) {
    ElMessage.warning('Please add at least one item')
    return
  }

  try {
    await formRef.value.validate()
    
    // Map final payload for API (camelCase + proper structure)
    const payload = {
      ...form,
      invSupplierId: form.supplier_id,
      orderDate: form.date,
      deliveryDate: form.delivery_date,
      paymentMode: form.payment_mode,
      termsAndConditions: form.terms_condition,
      attentionName: form.attention_name,
      noOfDelivery: 1,
      isLocal: form.purchase_type === 'Local',
      vat: form.vat_amount,
      deliveryCharge: form.delivery_charge,
      discount: form.discount_amount,
      details: form.items.map(i => ({
        invItemId: i.invItemId || i.item_id,
        quantity: i.quantity,
        rate: i.unit_price || i.rate,
        netAmount: (i.quantity * (i.unit_price || i.rate || 0)),
        invUnitId: i.invUnitId || i.unit_id,
        specification: i.specification,
        remarks: i.item_remarks || i.remarks,
        brandOrigin: i.brand || i.brandOrigin,
        referenceTypeId: i.referenceTypeId,
        referenceId: i.referenceId,
        referenceDetailId: i.referenceDetailId,
        locationId: i.warehouse_id || i.locationId,
        departmentId: i.departmentId
      }))
    }

    await store.savePO(payload)
    router.push('/purchase-order-lists')
  } catch (error) {
    console.error('Validation or Save failed', error)
  }
}

const openTCModal = async () => {
  if (!poTermsStore.poTerms.length) {
    await poTermsStore.fetchPoTerms(1)
  }
  isTCModalOpen.value = true
}

const applyTC = (tc) => {
  const div = document.createElement('div')
  div.innerHTML = tc.terms_condition
  const plainText = div.innerText || div.textContent
  
  form.subject = tc.subject || form.subject
  form.terms_condition = plainText
  isTCModalOpen.value = false
}
</script>

<style scoped>
.po-form {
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
  border: 1px solid #e2e8f0;
  padding: 5px 3px;
  background-color: var(--table-header-bg);
  color: var(--table-header-color);
  text-transform: uppercase;
  font-size: 11px;
  font-weight: 700;
  line-height: 1.35;
  white-space: normal;
  word-break: break-word;
  overflow-wrap: anywhere;
  text-align: left;
}
.td { 
  border: 1px solid #f1f5f9;
  padding: 4px 8px;
  background-color: var(--table-body-bg);
  color: var(--table-body-color);
  vertical-align: middle;
  font-size: 11px;
  line-height: 1.45;
}

.calc-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 11px;
  font-weight: 700;
  color: #334155;
}

:deep(.el-tabs--border-card) {
  border: none !important;
  box-shadow: none !important;
}
:deep(.el-tabs--border-card > .el-tabs__header) {
  background-color: #f3f4f6 !important;
  border-bottom: 1px solid #94a3b8 !important;
}
:deep(.el-tabs--border-card > .el-tabs__header .el-tabs__item.is-active) {
  background-color: #fff !important;
  border-left: 1px solid #94a3b8 !important;
  border-right: 1px solid #94a3b8 !important;
  color: #1e293b !important;
  font-weight: 700 !important;
}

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
  .po-form {
    max-height: 100vh;
    overflow-x: auto;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
  }

  .po-form > .flex.justify-between {
    position: sticky;
    top: 0;
    left: 0;
    width: calc(100vw - 1rem);
    min-width: 0 !important;
    z-index: 50;
  }

  .po-form > .bg-\[var\(--form-header-bg\)\],
  .po-form > fieldset,
  .po-form > .bg-white,
  .po-form > .overflow-x-auto {
    min-width: 1100px;
  }

  .po-form > .bg-white table,
  .po-form > .overflow-x-auto table {
    min-width: 1100px;
  }
}
</style>
