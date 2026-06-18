<template>
  <div class="mob po-form !p-1">
    <!-- Action Header (PR Style) -->
    <el-affix :offset="60" :z-index="10">
      <div class="flex justify-between items-center mb-1 bg-white px-2 py-1 rounded shadow-sm border border-gray-200 action-header-sticky">
        <div class="flex items-center gap-3">
          <el-tooltip content="Back to List" placement="top">
            <el-button circle @click="$router.push('/purchase-order-lists')" size="small" class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] !border-none !w-6 !h-6 !min-w-0">
              <el-icon><ArrowLeft /></el-icon>
            </el-button>
          </el-tooltip>
          <div>
            <h1 class="text-base font-bold text-gray-800 tracking-tight leading-none">Purchase Order</h1>
            <p class="text-[9px] font-bold text-blue-500 uppercase tracking-widest mt-0.5">Aman Group Inventory System</p>
          </div>
        </div>
      </div>
    </el-affix>
<!-- {{ validSuppliers }} -->
    <!-- PO Header Grid (PR Color bg-[#c0d5e8]) -->
    <div class="bg-[var(--form-header-bg)] px-2 py-1 rounded border border-gray-400 shadow-inner mb-1">
      <el-form :model="purchaseOrderForm" :rules="rules" ref="formRef" label-position="left" label-width="110px" size="small" class="dense-form">
        <el-row :gutter="15">
          <!-- Column 1 -->
          <el-col :span="8">
            <el-form-item label="Ref No:" prop="refNo" class="!mb-1">
              <el-input v-model="purchaseOrderForm.refNo" placeholder="PO-1062/25" class="compact-input" readonly />
            </el-form-item>
            <small v-if="apiErrors.refNo" class="text-red-500 block mt-1">{{ apiErrors.refNo }}</small>
            <el-form-item label="Supplier:" prop="invSupplierId">
              <el-select v-model="purchaseOrderForm.invSupplierId" class="w-full" filterable placeholder="--Select--" :disabled="isMasterReadonly">
                <el-option v-for="s in validSuppliers" :key="getSupplierOptionId(s)" :label="s.name" :value="getSupplierOptionId(s)" />
              </el-select>
            </el-form-item>
            <small v-if="apiErrors.invSupplierId" class="text-red-500 block mt-1">{{ apiErrors.invSupplierId }}</small>
            <el-form-item label="Remarks:">
              <el-input v-model="purchaseOrderForm.remarks" type="textarea" :rows="3" placeholder="Remarks" :disabled="isMasterReadonly" />
            </el-form-item>
          </el-col>

          <!-- Column 2 -->
          <el-col :span="8">
            <el-form-item label="Date:" prop="orderDate">
              <el-date-picker v-model="purchaseOrderForm.orderDate" type="date" class="!w-full" format="DD-MMM-YYYY" value-format="YYYY-MM-DD" :disabled="isMasterReadonly" />
            </el-form-item>
            <small v-if="apiErrors.orderDate" class="text-red-500 block mt-1">{{ apiErrors.orderDate }}</small>
            <el-form-item label="Delivery Date:">
              <el-date-picker v-model="purchaseOrderForm.deliveryDate" type="date" class="!w-full" format="DD-MMM-YYYY" value-format="YYYY-MM-DD" :disabled="isMasterReadonly" />
            </el-form-item>
            <el-form-item label="Mode Of Payment:">
              <el-select v-model="purchaseOrderForm.paymentMode" class="w-full" :disabled="isMasterReadonly">
                <el-option label="Cash" :value="1" />
                <el-option label="Cheque" :value="2" />
              </el-select>
            </el-form-item>
            <div class="flex gap-2">
               <span class="text-[11px] font-bold text-slate-700 w-[110px]">Currency :</span>
               <el-select v-model="purchaseOrderForm.currencyId" class="!w-24" size="small" :disabled="isMasterReadonly">
                  <el-option label="BDT" :value="1" />
                  <el-option label="USD" :value="2" />
               </el-select>
               <span class="text-[11px] font-bold text-slate-700 px-1">Rate :</span>
               <el-input v-model.number="purchaseOrderForm.currencyRate" class="!w-20" size="small" :disabled="isMasterReadonly" />
            </div>
          </el-col>

          <!-- Column 3 -->
          <el-col :span="8">
            <el-form-item label=" Status:">
              <el-select v-model="docStatus" class="w-full" disabled>
                <el-option label="Open" :value="0" />
                <el-option label="Partial" :value="1" />
                <el-option label="Closed" :value="2" />
              </el-select>
            </el-form-item>
            <el-form-item label="Approval :">
              <span class="compact-approval-status" :class="approvalBadgeClass">
                {{ approvalStatusText }}
              </span>
            </el-form-item>
            <el-form-item label="Purchase Type:">
              <el-radio-group v-model="purchaseOrderForm.isLocal" :disabled="isMasterReadonly">
                <el-radio :label="true">Local</el-radio>
                <el-radio :label="false">Foreign</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="Attention Name:">
              <el-input v-model="purchaseOrderForm.attentionName" class="compact-input" :disabled="isMasterReadonly" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <!-- Item List Inline Input (PR fieldset Style) -->
    <fieldset class="border border-blue-400 p-1.5 rounded mb-1 bg-white/50">
      <legend class="px-1">
        <span class="item-list-header">
          <span class="item-list-title-box text-xs font-bold text-blue-800 uppercase bg-white border border-blue-400 rounded">Item List</span>
          <span class="reference-type-box bg-white border border-blue-400 rounded flex items-center px-1">
            <span class="legend-reference-label">Ref Type</span>
            <el-select v-model="selectedReferenceType" class="reference-type-select" placeholder="--Select--" size="small" @change="onRefTypeChange">
              <el-option label="--Select--" :value="null" />
              <el-option label="Purchase Requisition" value="Purchase Requisition" />
              <!-- <el-option label="Direct Order" value="Direct Order" /> -->
            </el-select>
            <el-tooltip content="Open PR Selection" placement="top" v-if="selectedReferenceType === 'Purchase Requisition'">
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
      <el-form v-show="showItemEditBox" :model="itemForm" size="small" label-position="top" class="dense-item-form">
        <el-row :gutter="5">
          <el-col :span="8">
            <div class="flex items-center gap-2 mb-[-4px]">
               <h3 class="text-[10px] font-black text-slate-500 uppercase tracking-tighter">Item Name</h3>
               <el-radio-group v-model="itemForm.type" size="small" :disabled="isItemEditMode">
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
              :disabled="isItemEditMode"
            >
              <el-option v-for="i in itemStore.items" :key="i.id" :label="i.name" :value="i.id" />
            </el-select>
          </el-col>
          <el-col :span="4">
            <el-form-item label="Category">
              <el-select v-model="itemForm.category_id" class="w-full" disabled>
                <el-option v-for="c in categoryOptions" :key="c.id" :label="c.name" :value="c.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="Group">
              <el-select v-model="itemForm.group_id" class="w-full" disabled>
                <el-option v-for="g in groupOptions" :key="g.id" :label="g.name" :value="g.id" />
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
              <el-input-number
                v-model="itemForm.quantity"
                :min="0"
                :max="itemMaxQuantity"
                controls-position="right"
                class="!w-full"
                @change="validateItemQuantity"
                @input="validateItemQuantity"
              />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="5" class="mt-1 items-end">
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
              <el-select v-model="itemForm.cmnLocationId" filterable class="w-full" placeholder="--Select--">
                <el-option v-for="l in locationStore.locations" :key="l.id" :label="l.locationName || l.name || l.location" :value="l.id" />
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
                  <el-button class="flex-1 !h-[24px] !font-black !bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 transition-all font-bold" @click="addItem">{{ isItemEditMode ? 'Update' : 'Add' }}</el-button>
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
<!-- {{  purchaseOrderForm.details }} -->
    <!-- PO Item Table (PR Style) -->
    <div class="bg-white p-1 border border-gray-300 rounded shadow-sm">
      <el-tabs type="border-card" class="po-tabs">
        <el-tab-pane label="Item List">
          <div class="max-h-[340px] overflow-auto">
            <table class="min-w-full border-collapse text-[11px]">
              <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] font-bold select-none sticky top-0 z-10">
                <tr>
                  <th class="th w-[30px]"></th>
                  <th class="th w-[80px]">Code</th>
                  <th class="th w-[75px] text-center">Status</th>
                  <th class="th">Item</th>
                  <th class="th w-[50px]">Unit</th>
                  <th class="th w-[100px]">Location</th>
                  <th class="th w-[70px] text-right">Quantity</th>
                  <th class="th w-[100px] text-right">Pending Qty</th>
                  <th class="th w-[60px]">Currency</th>
                  <th class="th w-[80px] text-right">Unit Price</th>
                  <th class="th w-[70px] text-right">Discount</th>
                  <th class="th w-[100px] text-right">Total Amount</th>
                  <th class="th w-[150px]">Remarks</th>
                  <th class="th w-[30px] text-center">X</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, idx) in purchaseOrderForm.details" :key="idx" 
                    @click="handleRowClick(item, idx)"
                    class="hover:bg-blue-50 cursor-pointer transition-colors"
                    :class="[
                        editingItemIndex === idx ? 'bg-blue-100/50' : '',
                        rowClass(item)
                    ]"
                >
                  <td class="td text-center">
                    <el-icon v-if="editingItemIndex === idx"><CaretRight /></el-icon>
                    <span v-else>{{ idx + 1 }}</span>
                  </td>
                  <td class="td font-mono">{{ getDetailItemCode(item) }}</td>
                  <td class="td text-center">
                      <span v-if="isRejectedDetail(item)" class="px-1.5 py-0.5 rounded bg-red-600 text-white text-[9px] font-black uppercase tracking-tighter shadow-sm">Rejected</span>
                      <span v-else-if="isApprovedDetail(item)" class="px-1.5 py-0.5 rounded bg-green-600 text-white text-[9px] font-black uppercase tracking-tighter shadow-sm">Approved</span>
                      <span v-else class="px-1.5 py-0.5 rounded bg-yellow-500 text-white text-[9px] font-black uppercase tracking-tighter shadow-sm">Pending</span>
                  </td>
                  <td class="td text-blue-700 font-bold bg-blue-50/30">
                    {{ getDetailItemName(item) }}
                    <small v-if="getApiError(`details.${idx}.invItemId`)" class="text-red-500 block mt-1">{{ getApiError(`details.${idx}.invItemId`) }}</small>
                    <div v-if="detailMeta(item).referenceNo" class="text-[9px] text-orange-600 font-black tracking-widest uppercase">REF: {{ detailMeta(item).referenceNo }}</div>
                  </td>
                  <td class="td text-center">
                    {{ getDetailUnitName(item) }}
                    <small v-if="getApiError(`details.${idx}.invUnitId`)" class="text-red-500 block mt-1">{{ getApiError(`details.${idx}.invUnitId`) }}</small>
                  </td>
                  <td class="td">
                    {{ getDetailLocationName(item) }}
                  </td>
                  <td class="td text-right font-bold">
                    {{ Number(item.quantity).toFixed(2) }}
                    <small v-if="getApiError(`details.${idx}.quantity`)" class="text-red-500 block mt-1">{{ getApiError(`details.${idx}.quantity`) }}</small>
                  </td>
                  <td class="td text-right">{{ Number(detailMeta(item).pendingQty || 0).toFixed(2) }}</td>
                  <td class="td text-center">{{ getCurrencyLabel(purchaseOrderForm.currencyId) }}</td>
                  <td class="td text-right text-blue-600 font-bold italic tracking-tighter">
                    {{ Number(item.rate ?? 0).toFixed(3) }}
                    <small v-if="getApiError(`details.${idx}.rate`)" class="text-red-700 block mt-1">{{ getApiError(`details.${idx}.rate`) }}</small>
                  </td>
                  <td class="td text-right">{{ Number(item.discount ?? 0).toFixed(2) }}</td>
                  <td class="td text-right font-black text-emerald-700">{{ Number(item.netAmount ?? (item.quantity * item.rate)).toFixed(2) }}</td>
                  
                  <!-- Click to Edit Remarks -->
                  <td class="td" @click.stop>
                    <el-popover placement="top" :width="250" trigger="click">
                      <template #reference>
                        <div class="cursor-pointer hover:text-blue-600 underline decoration-dotted truncate max-w-[140px] flex items-center justify-between">
                          <span>{{ item.remarks || 'No remarks' }}</span>
                          <el-icon class="ml-1"><Edit /></el-icon>
                        </div>
                      </template>
                      <el-input v-model="item.remarks" type="textarea" :rows="2" size="small" placeholder="Enter remarks" />
                    </el-popover>
                  </td>

                  <td class="td text-center p-0" @click.stop>
                    <el-tooltip content="Remove Item" placement="top">
                      <button v-if="!item.isApproved" @click="removeItem(idx)" class="bg-[var(--delete-btn-bg)] text-[var(--delete-btn-color)] hover:opacity-90 px-2 rounded font-bold transition-all shadow-sm">X</button>
                      <el-icon v-else class="text-green-600 font-black"><Check /></el-icon>
                    </el-tooltip>
                  </td>
                </tr>
                <tr v-if="!purchaseOrderForm.details.length">
                  <td colspan="14" class="td text-center py-20 text-gray-400 italic font-black uppercase tracking-widest bg-gray-50/50">No items added to this order.</td>
                </tr>
              </tbody>
            </table>
            <small v-if="apiErrors.details" class="text-red-500 block mt-2 px-2">{{ apiErrors.details }}</small>
          </div>
        </el-tab-pane>
        <el-tab-pane label="Attachment">Attachment content here</el-tab-pane>
      </el-tabs>
    </div>


    <!-- Footer & Bottom Actions -->
    <div class="bg-[var(--form-header-bg)] p-2 rounded border border-gray-400 mt-1 shadow-inner">
       <div class="grid grid-cols-12 gap-2">
          <div class="col-span-8">
             <div class="flex items-center mb-2">
                <span class="text-[11px] font-bold text-slate-700 w-24">Subject :</span>
                <el-input v-model="purchaseOrderForm.subject" placeholder="Purchase Order for Supply" class="flex-1" />
             </div>
             <div>
                <span class="text-[11px] font-bold text-slate-700 block mb-1">Terms and Condition Smart Note:</span>
                <div class="flex gap-2 items-stretch">
                   <el-tooltip content="Fetch Preset Terms" placement="top">
                      <el-button size="small" class="!text-[10px] !h-10 !px-2 bg-white !border-slate-300 hover:!border-[var(--primary-btn-bg)] hover:!text-[var(--primary-btn-bg)] transition-colors" @click="openTCModal">Select New TC</el-button>
                   </el-tooltip>
                   <div class="po-smart-note flex-1">
                     <QuillEditor
                       v-model:content="purchaseOrderForm.termsAndConditions"
                       content-type="html"
                       theme="snow"
                       :toolbar="smartNoteToolbar"
                       :read-only="isMasterReadonly"
                       placeholder="Write or select purchase order terms and conditions..."
                       class="po-smart-note-editor"
                     />
                   </div>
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
                   <el-input v-model="purchaseOrderForm.discountPercentage" class="!w-16" size="small" @input="handleDiscountPercentInput" @blur="formatSummaryFields" />
                   <span>%</span>
                </div>
                <el-input v-model="purchaseOrderForm.discount" class="!w-40" @input="handleDiscountAmountInput" @blur="formatSummaryFields" />
             </div>
             <div class="calc-row">
                <span>VAT:</span>
                <el-input v-model="purchaseOrderForm.vat" class="!w-40" @input="handleSummaryInput" @blur="formatSummaryFields" />
             </div>
             <div class="calc-row">
                <span>Delivery Charge:</span>
                <el-input v-model="purchaseOrderForm.deliveryCharge" class="!w-40" @input="handleSummaryInput" @blur="formatSummaryFields" />
             </div>
             <div class="calc-row border-t border-slate-400 pt-1">
                <span class="font-bold">Net Amount:</span>
                <el-input v-model="netAmount" readonly class="!w-40 font-bold" />
             </div>
          </div>
       </div>

       <!-- Action Footer -->
       <div class="mt-2 flex flex-wrap gap-2 pt-2 border-t border-slate-400">
          <div class="ml-auto flex items-center gap-2">
             <span class="text-[11px] font-bold text-slate-800">Total Record: {{ purchaseOrderForm.details.length }}</span>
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
              <th class="th w-[160px] text-center">Action</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, index) in tcList" :key="row.id" class="hover:bg-blue-50 border-b">
              <td class="td text-center">{{ index + 1 }}</td>
              <td class="td">{{ row.subject }}</td>
              <td class="td">
                <div class="line-clamp-3 text-[11px]" v-html="row.tcdescription || row.terms_condition"></div>
              </td>
              <td class="td text-center">
                <div class="flex justify-center gap-1">
                  <el-button size="small" type="primary" plain @click="applyTC(row)">Apply</el-button>
                  <el-button size="small" type="warning" plain @click="openLocalTCEditor(row)">Edit</el-button>
                </div>
              </td>
            </tr>
            <tr v-if="!tcList.length">
              <td colspan="4" class="td text-center text-gray-500 py-6">No terms found.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </el-dialog>

    <el-dialog title="Edit Terms & Condition For This PO" v-model="isLocalTCEditorOpen" width="850px" append-to-body>
      <el-form label-position="top" size="small" class="local-tc-form">
        <el-form-item label="Subject">
          <el-input v-model="localTCDraft.subject" placeholder="Subject" />
        </el-form-item>

        <el-form-item label="Terms & Condition">
          <QuillEditor
            v-model:content="localTCDraft.termsAndConditions"
            content-type="html"
            theme="snow"
            :toolbar="smartNoteToolbar"
            placeholder="Edit terms and condition for this PO only..."
            class="local-tc-editor"
          />
        </el-form-item>

        <el-form-item label="Top Content">
          <QuillEditor
            v-model:content="localTCDraft.topContent"
            content-type="html"
            theme="snow"
            :toolbar="smartNoteToolbar"
            placeholder="Edit top content for this PO only..."
            class="local-tc-editor compact-local-tc-editor"
          />
        </el-form-item>

        <el-form-item label="Bottom Content">
          <QuillEditor
            v-model:content="localTCDraft.bottomContent"
            content-type="html"
            theme="snow"
            :toolbar="smartNoteToolbar"
            placeholder="Edit bottom content for this PO only..."
            class="local-tc-editor compact-local-tc-editor"
          />
        </el-form-item>

        <el-form-item label="Signature">
          <QuillEditor
            v-model:content="localTCDraft.signatureContent"
            content-type="html"
            theme="snow"
            :toolbar="smartNoteToolbar"
            placeholder="Edit signature text for this PO only..."
            class="local-tc-editor compact-local-tc-editor"
          />
        </el-form-item>

        <el-form-item label="Enclosure">
          <QuillEditor
            v-model:content="localTCDraft.enclosureContent"
            content-type="html"
            theme="snow"
            :toolbar="smartNoteToolbar"
            placeholder="Edit enclosure content for this PO only..."
            class="local-tc-editor compact-local-tc-editor"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button size="small" @click="isLocalTCEditorOpen = false">Cancel</el-button>
        <el-button size="small" type="primary" @click="applyLocalTCToPO">Apply to PO</el-button>
      </template>
    </el-dialog>

    <!-- PR Selection Modal -->
    <PRSelectionModal v-model="isPRModalOpen" @selected="handlePRSelected" />

    <!-- Floating Action Buttons -->
    <div class="fixed bottom-6 right-6 z-[50] flex gap-3 p-3 bg-white/90 backdrop-blur-sm rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-slate-200">
      <el-tooltip content="Save Purchase Order" placement="top">
        <el-button 
          v-if="isEdit"
          v-can:edit="'purchaseOrderTSMI'"
          size="small" 
          class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold min-w-[80px] !h-8 px-4 shadow" 
          @click="handleSave" 
          :loading="store.submitting"
        >Update</el-button>
        <el-button 
          v-else
          v-can:add="'purchaseOrderTSMI'"
          size="small" 
          class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold min-w-[80px] !h-8 px-4 shadow" 
          @click="handleSave" 
          :loading="store.submitting"
        >Save</el-button>
      </el-tooltip>
      <el-tooltip content="Print Purchase Order" placement="top">
        <el-button 
          v-if="isEdit"
          v-can:print="'purchaseOrderTSMI'"
          size="small" 
          :loading="pdfLoading" 
          :icon="pdfLoading ? undefined : Printer"
          class="!bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] border-none hover:opacity-90 font-bold min-w-[80px] !h-8 px-4 shadow" 
          @click="handlePrint(route.params.id)"
        >Print</el-button>
      </el-tooltip>
      <el-tooltip content="Back to PO List" placement="top">
        <el-button size="small" class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold min-w-[80px] !h-8 px-4 shadow" @click="$router.push('/purchase-order-lists')">Back</el-button>
      </el-tooltip>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import Swal from 'sweetalert2'
import { usePOStore } from '@/stores/inventory/transaction/poStore'
import { useSupplierStore } from '@/stores/inventory/setup/supplierStore'
import { useWarehouseStore } from '@/stores/inventory/setup/warehouseStore'
import { useLocationStore } from '@/stores/inventory/setup/locationStore'
import { useItemCategoryStore } from '@/stores/inventory/setup/itemCategoryStore'
import { useItemGroupStore } from '@/stores/inventory/setup/itemGroupStore'
import { useItemStore } from '@/stores/inventory/setup/itemStore'
import { useItemUnitStore } from '@/stores/inventory/setup/itemUnitStore'
import api from '@/plugins/axios'
import { ArrowLeft, CaretRight, Edit, Printer } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import toastr from 'toastr'
import { showApiError } from '@/utils/errorHandler'
import { markRejectedItemEdited, buildApprovalResetFields, resetEditedRejectedItems } from '@/utils/approvalReset'
import {
  getTransactionApprovalBadgeClass,
  getTransactionApprovalText,
  getTransactionApprovalValue,
} from '@/utils/transactionApprovalStatus'
import PRSelectionModal from './PRSelectionModal.vue'
import { QuillEditor } from '@vueup/vue-quill'
import '@vueup/vue-quill/dist/vue-quill.snow.css'

const router = useRouter()
const route = useRoute()
const store = usePOStore()
const supplierStore = useSupplierStore()
const warehouseStore = useWarehouseStore()
const locationStore = useLocationStore()
const categoryStore = useItemCategoryStore()
const groupStore = useItemGroupStore()
const itemStore = useItemStore()
const itemUnitStore = useItemUnitStore()

const smartNoteToolbar = [
  ['bold', 'italic', 'underline'],
  [{ list: 'ordered' }, { list: 'bullet' }],
  [{ align: [] }],
  ['clean']
]

const isEdit = ref(false)
const isTCModalOpen = ref(false)
const isLocalTCEditorOpen = ref(false)
const isPRModalOpen = ref(false)
const tcList = ref([])
const selectedTC = ref(null)
const localTCDraft = reactive({
  subject: '',
  termsAndConditions: '',
  topContent: '',
  bottomContent: '',
  signatureContent: '',
  enclosureContent: '',
})
const showItemEditBox = ref(false)
const selectedItemIndex = ref(null)
const editingItemIndex = selectedItemIndex
const isItemEditMode = computed(() => selectedItemIndex.value !== null)
const isMasterReadonly = computed(() => isEdit.value && purchaseOrderForm.details.some(item => item.isApproved || item.isRejected))

const isApprovedDetail = (item = {}) => [true, 'true', 'True', 1, '1', 'Approved', 'approved'].includes(item.isApproved || item.IsApproved)
const isRejectedDetail = (item = {}) => [true, 'true', 'True', 1, '1', 'Rejected', 'rejected'].includes(item.isRejected || item.IsRejected)

const rowClass = (item) => {
    if (isInvalidDetailRate(item)) return 'invalid-rate-detail-row border-l-4 border-red-600'
    if (isRejectedDetail(item)) return 'rejected-detail-row bg-red-100 border-l-4 border-red-500'
    if (isApprovedDetail(item)) return 'approved-detail-row bg-green-50 border-l-4 border-green-500'
    return ''
}
const itemMaxQuantity = computed(() => {
  const openQty = toNumber(itemForm.pending_qty || itemForm.openQty)
  return openQty > 0 ? openQty : Number.MAX_SAFE_INTEGER
})
const rules = {
  orderDate: [{ required: true, message: 'Order Date is required.', trigger: 'change' }],
  invSupplierId: [{ required: true, message: 'Supplier is required.', trigger: 'change' }],
  cmnLocationId: [{ required: true, message: 'Location is required.', trigger: 'change' }]
}
const formRef = ref(null)
const apiErrors = ref({})

const todayIsoDate = () => new Date().toISOString().split('T')[0]

const createDefaultDetail = (overrides = {}) => ({
  id: 0,
  prcPurchaseOrderId: null,
  invItemId: null,
  quantity: 0,
  rate: 0,
  netAmount: 0,
  vat: 0,
  deliveryCharge: 0,
  discount: 0,
  discountPercentage: 0,
  invUnitId: null,
  specification: '',
  remarks: '',
  brandOrigin: '',
  referenceTypeId: null,
  referenceId: null,
  referenceDetailId: null,
  locationId: null,
  cmnLocationId: null,
  departmentId: null,
  ...overrides
})

const purchaseOrderForm = reactive({
  challanNo: '',
  refNo: '',
  cmnLocationId: null,
  invSupplierId: null,
  supplierId: null,
  orderDate: todayIsoDate(),
  deliveryDate: todayIsoDate(),
  paymentMode: 1,
  termsAndConditions: '',
  attentionName: '',
  remarks: '',
  noOfDelivery: 0,
  subject: '',
  body: '',
  deliverySchedule: '',
  contactPerson: '',
  contactPersonPhone: '',
  purchaseValue: 0,
  vat: 0,
  deliveryCharge: 0,
  discount: 0,
  totalPrice: 0,
  prcQuotationsId: null,
  useTransactionTypeId: null,
  partyRefNo: '',
  isLocal: true,
  discountPercentage: 0,
  isService: false,
  topContent: '',
  bottomContent: '',
  signatureContent: '',
  enclosureContent: '',
  supplierDocuments: '',
  endoresByBank: '',
  forwardToCandF: '',
  lcno: '',
  lcdate: null,
  valueOfLc: 0,
  natureOfLc: '',
  upastendor: '',
  expiryDate: null,
  lastShipmentDate: null,
  natureofGoods: '',
  blno: '',
  bldate: null,
  numberOfContainer: null,
  bankName: '',
  nameOfBeneficiary: '',
  originOfGoods: '',
  lartno: '',
  pino: '',
  pidate: null,
  currencyRate: 1,
  currencyId: 1,
  details: []
})

const detailMetaByKey = reactive({})
const selectedReferenceType = ref(null)
const docStatus = ref(0)
const approvalStatus = ref(0)
const approvalStatusText = computed(() => getTransactionApprovalText(approvalStatus.value))
const approvalBadgeClass = computed(() => getTransactionApprovalBadgeClass(approvalStatus.value, 'po'))

const itemForm = reactive({
  type: 'Item',
  item_id: null,
  item_name: '',
  code: '',
  category_id: null,
  category_name: '',
  group_id: null,
  group_name: '',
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
  cmnLocationId: null,
  departmentId: null,
  invUnitId: null,
  unitId: null,
  referenceNo: '',
  pending_qty: 0,
  openQty: 0,
  isApproved: false,
  isRejected: false
})

const mergeSelectedLookupOption = (items = [], id, name) => {
  if (!id || items.some((item) => String(item.id) === String(id))) return items

  return [
    {
      id,
      name: name || `Selected #${id}`,
    },
    ...items,
  ]
}

const categoryOptions = computed(() => mergeSelectedLookupOption(categoryStore.categories || [], itemForm.category_id, itemForm.category_name))
const groupOptions = computed(() => mergeSelectedLookupOption(groupStore.groups || [], itemForm.group_id, itemForm.group_name))

const summary = reactive({
  purchaseValue: 0,
  vat: 0,
  discount: 0,
  deliveryCharge: 0,
  totalPrice: 0
})

const getItemCode = (row = {}) => {
  return row.itemCode
    ?? row.ItemCode
    ?? row.item_code
    ?? row.Item_Code
    ?? row.invItemCode
    ?? row.InvItemCode
    ?? row.inv_item_code
    ?? row.code
    ?? row.Code
    ?? row.item?.code
    ?? row.item?.Code
    ?? ''
}

const firstValue = (row = {}, keys = [], fallback = null) => {
  for (const key of keys) {
    const value = row?.[key]
    if (value !== null && value !== undefined && value !== '') return value
  }
  return fallback
}

const lookupSources = (row = {}) => [
  row,
  row.item,
  row.Item,
  row.invItem,
  row.InvItem,
  row.itemMaster,
  row.ItemMaster,
]

const firstFromSources = (row = {}, keys = [], fallback = null) => {
  for (const source of lookupSources(row)) {
    const value = firstValue(source, keys)
    if (value !== null && value !== undefined && value !== '') return value
  }
  return fallback
}

const categoryIdKeys = [
  'category_id',
  'categoryId',
  'CategoryId',
  'itemCategoryId',
  'ItemCategoryId',
  'invItemCategoryId',
  'InvItemCategoryId',
  'invCategoryId',
  'InvCategoryId',
]

const categoryNameKeys = [
  'category_name',
  'categoryName',
  'CategoryName',
  'itemCategoryName',
  'ItemCategoryName',
  'invItemCategoryName',
  'InvItemCategoryName',
]

const groupIdKeys = [
  'group_id',
  'groupId',
  'GroupId',
  'itemGroupId',
  'ItemGroupId',
  'invItemGroupId',
  'InvItemGroupId',
  'invGroupId',
  'InvGroupId',
]

const groupNameKeys = [
  'group_name',
  'groupName',
  'GroupName',
  'itemGroupName',
  'ItemGroupName',
  'invItemGroupName',
  'InvItemGroupName',
]

const resolveCategoryId = (row = {}) => normalizeId(
  firstFromSources(row, categoryIdKeys)
  ?? row.category?.id
  ?? row.Category?.Id
  ?? row.item?.category?.id
  ?? row.Item?.Category?.Id
)

const resolveCategoryName = (row = {}) => (
  firstFromSources(row, categoryNameKeys)
  ?? row.category?.name
  ?? row.Category?.Name
  ?? row.item?.category?.name
  ?? row.Item?.Category?.Name
  ?? ''
)

const resolveGroupId = (row = {}) => normalizeId(
  firstFromSources(row, groupIdKeys)
  ?? row.group?.id
  ?? row.Group?.Id
  ?? row.item?.group?.id
  ?? row.Item?.Group?.Id
)

const resolveGroupName = (row = {}) => (
  firstFromSources(row, groupNameKeys)
  ?? row.group?.name
  ?? row.Group?.Name
  ?? row.item?.group?.name
  ?? row.Item?.Group?.Name
  ?? ''
)

const itemUnits = computed(() => (itemUnitStore.uoms || itemUnitStore.items_units || []).map((unit) => ({
  id: normalizeId(firstValue(unit, ['id', 'Id', 'unitId', 'UnitId', 'invUnitId', 'InvUnitId'])),
  name: firstValue(unit, ['name', 'Name', 'unitName', 'UnitName'], ''),
  shortName: firstValue(unit, ['short_name', 'shortName', 'ShortName', 'code', 'Code'], ''),
})).filter((unit) => unit.id))

const resolveUnitIdByName = (row = {}) => {
  const unitName = String(firstValue(row, [
    'unit_name',
    'unitName',
    'UnitName',
    'uomName',
    'UomName',
    'unit',
    'Unit'
  ], '') || '').trim().toLowerCase()

  if (!unitName || typeof firstValue(row, ['unit', 'Unit']) === 'object') return null

  return itemUnits.value.find((unit) => {
    const name = String(unit.name || '').trim().toLowerCase()
    const shortName = String(unit.shortName || '').trim().toLowerCase()
    return name === unitName || shortName === unitName
  })?.id || null
}

const resolveInvUnitId = (row = {}) => {
  const directUnitId = normalizeId(firstValue(row, [
    'invUnitId',
    'InvUnitId',
    'unitId',
    'UnitId',
    'inv_unit_id',
    'unit_id',
    'invItemUnitId',
    'itemUnitId',
    'item_unit_id',
    'uomId',
    'UomId',
    'baseUnitId',
    'BaseUnitId',
  ]))
  if (directUnitId) return directUnitId

  const itemUnitId = normalizeId(firstValue(row.item, ['invUnitId', 'InvUnitId', 'unitId', 'UnitId', 'inv_unit_id', 'unit_id']))
  if (itemUnitId) return itemUnitId

  const unitObjectId = normalizeId(row.unit?.id ?? row.unit?.Id ?? row.Unit?.id ?? row.Unit?.Id)
  if (unitObjectId) return unitObjectId

  const nameUnitId = normalizeId(resolveUnitIdByName(row))
  if (nameUnitId) return nameUnitId

  return normalizeId(detailMeta(row).unitId)
}

const normalizeRowForInlineEdit = (row = {}) => {
  const rate = Number(row.unit_price ?? row.unitPrice ?? row.rate ?? 0)
  const quantity = Number(row.quantity ?? 0)
  const itemCode = getItemCode(row)

  return {
    id: row.id ?? row.Id ?? 0,
    prcPurchaseOrderId: row.prcPurchaseOrderId ?? row.PrcPurchaseOrderId ?? row.purchaseOrderId ?? null,
    invItemId: normalizeId(row.invItemId ?? row.InvItemId ?? row.item_id ?? row.itemId ?? row.ItemId),
    quantity,
    rate,
    netAmount: Number(row.netAmount ?? row.NetAmount ?? row.net_amount ?? (quantity * rate)),
    vat: Number(row.vat ?? row.Vat ?? 0),
    deliveryCharge: Number(row.deliveryCharge ?? row.DeliveryCharge ?? row.delivery_charge ?? 0),
    discount: Number(row.discount ?? row.Discount ?? 0),
    discountPercentage: Number(row.discountPercentage ?? row.DiscountPercentage ?? row.discount_percent ?? 0),
    invUnitId: resolveInvUnitId(row),
    unitId: resolveInvUnitId(row),
    specification: row.specification ?? row.Specification ?? '',
    remarks: row.item_remarks ?? row.remarks ?? row.Remarks ?? '',
    brandOrigin: row.brandOrigin ?? row.BrandOrigin ?? row.brand ?? '',
    referenceTypeId: row.referenceTypeId ?? row.ReferenceTypeId ?? null,
    referenceId: row.referenceId ?? row.ReferenceId ?? null,
    referenceDetailId: row.referenceDetailId ?? row.ReferenceDetailId ?? null,
    locationId: row.locationId ?? row.LocationId ?? row.warehouse_id ?? row.warehouseId ?? null,
    cmnLocationId: row.cmnLocationId ?? row.CmnLocationId ?? row.locationId ?? row.LocationId ?? null,
    departmentId: row.departmentId ?? row.DepartmentId ?? null
  }
}

const getDetailKey = (row = {}) => row.referenceDetailId || row.invItemId || row.id

const setDetailMeta = (row = {}, meta = {}) => {
  const key = getDetailKey(row)
  if (key) {
    const unitId = meta.unitId ?? resolveInvUnitId(row)
    detailMetaByKey[key] = {
      ...detailMetaByKey[key],
      ...meta
    }
    if (unitId) {
      detailMetaByKey[key].unitId = unitId
    }
  }
}

const detailMeta = (row = {}) => detailMetaByKey[getDetailKey(row)] || {}

const getDetailItem = (row = {}) => itemStore.items.find(i => String(i.id) === String(row.invItemId))
const getCurrencyLabel = (currencyId) => Number(currencyId) === 2 ? 'USD' : 'BDT'
const getDetailItemCode = (row = {}) => detailMeta(row).itemCode || getItemCode(getDetailItem(row)) || ''
const getDetailItemName = (row = {}) => detailMeta(row).itemName || getDetailItem(row)?.name || ''
const getDetailUnitName = (row = {}) => {
  const metaName = detailMeta(row).unitName || getDetailItem(row)?.unit_name || getDetailItem(row)?.unitName || row.item?.unit_name || row.Item?.UnitName
  if (metaName) return metaName
  const unitId = resolveInvUnitId(row)
  if (unitId) {
    const unitMatch = itemUnitStore.uoms.find(u => String(u.id) === String(unitId))
    if (unitMatch) return unitMatch.name
  }
  return ''
}
const getDetailCategoryId = (row = {}) => detailMeta(row).categoryId || resolveCategoryId(getDetailItem(row)) || resolveCategoryId(row) || null
const getDetailCategoryName = (row = {}) => {
  const metaName = detailMeta(row).categoryName || resolveCategoryName(getDetailItem(row)) || resolveCategoryName(row)
  if (metaName) return metaName
  const catId = getDetailCategoryId(row)
  if (catId) {
    const catMatch = categoryStore.categories.find(c => String(c.id) === String(catId))
    if (catMatch) return catMatch.name
  }
  return ''
}
const getDetailGroupId = (row = {}) => detailMeta(row).groupId || resolveGroupId(getDetailItem(row)) || resolveGroupId(row) || null
const getDetailGroupName = (row = {}) => {
  const metaName = detailMeta(row).groupName || resolveGroupName(getDetailItem(row)) || resolveGroupName(row)
  if (metaName) return metaName
  const groupId = getDetailGroupId(row)
  if (groupId) {
    const groupMatch = groupStore.groups.find(g => String(g.id) === String(groupId))
    if (groupMatch) return groupMatch.name
  }
  return ''
}
const getDetailLocationName = (row = {}) => {
  const locId = normalizeId(row.cmnLocationId || row.locationId || row.warehouseId || row.warehouse_id)
  if (locId) {
    const loc = locationStore.locations.find(l => l.id === locId)
    if (loc) return loc.locationName || loc.name || loc.location
  }
  return detailMeta(row).cmnLocationName || detailMeta(row).locationName || ''
}

const toCamelCaseKey = (key = '') => {
  if (!key) return ''

  return String(key)
    .replace(/\[(\d+)\]/g, '.$1')
    .split('.')
    .filter((part, index) => !(index === 0 && part.toLowerCase() === 'createdto'))
    .map((part) => part ? part.charAt(0).toLowerCase() + part.slice(1) : part)
    .join('.')
}

const getApiError = (key) => apiErrors.value[key] || ''

const setApiError = (key, message) => {
  apiErrors.value[key] = message || 'Invalid value'
}

const getValidationFieldLabel = (key = '') => {
  const detailMatch = String(key).match(/^details\.(\d+)\.(.+)$/)
  if (detailMatch) {
    const rowNumber = Number(detailMatch[1]) + 1
    const fieldLabels = {
      invItemId: 'Item',
      invUnitId: 'Unit',
      quantity: 'Quantity',
      rate: 'Rate',
      locationId: 'Location',
      referenceId: 'Reference',
      referenceDetailId: 'Reference Detail',
    }
    return `Item ${rowNumber} ${fieldLabels[detailMatch[2]] || detailMatch[2]}`
  }

  const labels = {
    refNo: 'Ref No',
    invSupplierId: 'Supplier',
    supplierId: 'Supplier',
    orderDate: 'Order Date',
    deliveryDate: 'Delivery Date',
    paymentMode: 'Mode Of Payment',
    termsAndConditions: 'Terms and Conditions',
    details: 'Item List',
    totalPrice: 'Total Price',
    purchaseValue: 'Purchase Value',
    currencyId: 'Currency',
    currencyRate: 'Currency Rate',
  }

  return labels[key] || key
}

const showValidationToastr = (title = 'Validation failed') => {
  const messages = Object.entries(apiErrors.value || {})
    .map(([key, message]) => `${getValidationFieldLabel(key)}: ${Array.isArray(message) ? message[0] : message}`)
    .filter(Boolean)

  toastr.error(messages.length ? messages.join('<br>') : title, title, {
    closeButton: true,
    timeOut: 7000,
    extendedTimeOut: 3000,
  })
}

const showInvalidRateToastr = () => {
  toastr.error('PO cannot be saved. Item rate must be greater than 0.', 'Validation failed', {
    closeButton: true,
    timeOut: 7000,
    extendedTimeOut: 3000,
  })
}

const mapValidationErrors = (validationErrors) => {
  apiErrors.value = {}

  Object.entries(validationErrors || {}).forEach(([key, messages]) => {
    const camelKey = toCamelCaseKey(key)
    setApiError(camelKey, Array.isArray(messages) ? messages[0] : messages)
  })
}

const clearApiErrors = () => {
  apiErrors.value = {}
}

const validateRequiredBeforeSubmit = () => {
  clearApiErrors()

  if (!purchaseOrderForm.orderDate) {
    setApiError('orderDate', 'Order Date is required.')
  }

  if (!resolveSupplierId()) {
    setApiError('invSupplierId', 'Supplier is required.')
  }

  if (!purchaseOrderForm.details.length) {
    setApiError('details', 'Please add at least one item.')
  }

  purchaseOrderForm.details.forEach((row, index) => {
    if (!normalizeId(row.invItemId)) {
      setApiError(`details.${index}.invItemId`, 'Item is required.')
    }

    if (isZeroQuantity(row.quantity)) {
      setApiError(`details.${index}.quantity`, 'Quantity is required.')
    }

    if (!normalizeId(resolveInvUnitId(row))) {
      setApiError(`details.${index}.invUnitId`, 'Unit is required.')
    }

    if (isInvalidDetailRate(row)) {
      setApiError(`details.${index}.rate`, 'Item rate must be greater than 0.')
    }
  })

  return !Object.keys(apiErrors.value).length
}

onMounted(async () => {
  // Fetch initial lookups
  itemUnitStore.pagination.per_page = 1000
  await Promise.allSettled([
    supplierStore.fetchSuppliers(1, 1000),
    warehouseStore.fetchWarehouses(1),
    locationStore.fetchLocations(1),
    categoryStore.fetchCategories(1),
    groupStore.fetchGroups(1),
    itemUnitStore.fetchItemUnits(1),
  ])

  if (route.params.id) {
    isEdit.value = true
    try {
      const data = await store.fetchPO(route.params.id)
      if (data) {
        Object.keys(purchaseOrderForm).forEach((key) => {
          if (key !== 'details' && data[key] !== undefined) {
            purchaseOrderForm[key] = data[key]
          }
        })
        purchaseOrderForm.refNo = data.refNo || data.poNo || data.po_no || purchaseOrderForm.refNo
        applySavedPOTerms(data)
        purchaseOrderForm.cmnLocationId = data.details?.length ? data.details[0].locationId : null
        purchaseOrderForm.invSupplierId = data.invSupplierId || data.InvSupplierId || data.supplier_id || data.supplierId || purchaseOrderForm.invSupplierId
        purchaseOrderForm.supplierId = data.supplierId || purchaseOrderForm.invSupplierId
        purchaseOrderForm.orderDate = data.orderDate || data.date || todayIsoDate()
        purchaseOrderForm.deliveryDate = data.deliveryDate || data.delivery_date || todayIsoDate()
        purchaseOrderForm.paymentMode = normalizePaymentMode(data.paymentMode || data.payment_mode || purchaseOrderForm.paymentMode)
        docStatus.value = data.doc_status || data.docStatus || data.statusText || data.status || docStatus.value
        approvalStatus.value = getTransactionApprovalValue(data)
        purchaseOrderForm.isLocal = typeof data.isLocal === 'boolean' ? data.isLocal : normalizePurchaseType(data.purchaseType ?? data.purchase_type ?? 0) === 0
        purchaseOrderForm.details = (data.details || data.items || []).map((row) => {
          const detail = normalizeRowForInlineEdit(row)
          setDetailMeta(detail, {
            itemCode: getItemCode(row),
            itemName: row.item_name ?? row.itemName ?? row.item?.name ?? '',
            unitName: row.invUnitName ?? row.inv_unit_name ?? row.unit_name ?? row.unitName ?? row.uomName ?? row.item?.unit_name ?? row.item?.unitName ?? row.Item?.unit_name ?? row.Item?.UnitName ?? row.Item?.unitName ?? '',
            categoryId: resolveCategoryId(row),
            categoryName: resolveCategoryName(row),
            groupId: resolveGroupId(row),
            groupName: resolveGroupName(row),
            locationName: row.location_name ?? row.locationName ?? row.warehouseName ?? '',
            cmnLocationName: row.cmnLocationName ?? '',
            referenceNo: row.referenceRefNo ?? row.referenceNo ?? row.refNo ?? '',
            pendingQty: row.pendingQty ?? row.pending_qty ?? row.openQty ?? 0,
            isApproved: !!(row.isApproved ?? row.IsApproved),
            isRejected: !!(row.isRejected ?? row.IsRejected)
          })
          detail.isApproved = !!(row.isApproved ?? row.IsApproved)
          detail.isRejected = !!(row.isRejected ?? row.IsRejected)
          return detail
        })
      }
    } catch (e) {
      ElMessage.error('Failed to load Purchase Order')
      router.push('/purchase-order-lists')
    }
  } else {
    // Generate next PO No
    const nextNo = await store.generatePoNo()
    if (nextNo) purchaseOrderForm.refNo = nextNo
    await applyFirstTCIfEmpty()
  }
})

const grossTotalLineItems = computed(() => {
  return (purchaseOrderForm.details || []).reduce((sum, i) => sum + Number(i.netAmount ?? (Number(i.quantity || 0) * Number(i.rate || 0))), 0)
})

const grossTotalDisplay = computed(() => grossTotalLineItems.value.toFixed(2))

const toNumber = (value) => {
  const number = Number(value)
  return Number.isFinite(number) ? number : 0
}

const formatMoney = (value) => toNumber(value).toFixed(2)

const isInvalidDetailRate = (row = {}) => {
  const rate = Number(row.rate)
  return !Number.isFinite(rate) || rate <= 0
}

const hasInvalidDetailRate = () => {
  return (purchaseOrderForm.details || []).some(isInvalidDetailRate)
}

const normalizePaymentMode = (value) => {
  if (value === null || value === undefined || value === '') return 1
  if (typeof value === 'number') return value

  const normalized = String(value).trim().toLowerCase()
  if (normalized === 'cash') return 1
  if (normalized === 'cheque' || normalized === 'check') return 2

  const numeric = Number(value)
  return Number.isFinite(numeric) ? numeric : 1
}

const normalizeStatusValue = (value) => {
  if (typeof value === 'number') return value

  const normalized = String(value || '').trim().toLowerCase()
  const statuses = {
    open: 0,
    partial: 1,
    closed: 2,
    close: 2
  }

  const numeric = Number(value)
  if (Number.isFinite(numeric)) return numeric

  return statuses[normalized] ?? 0
}

const normalizeId = (value) => {
  const numeric = Number(value)
  return Number.isFinite(numeric) && numeric > 0 ? numeric : null
}

const getSupplierOptionId = (supplier = {}) => normalizeId(
  supplier.invSupplierId
    ?? supplier.InvSupplierId
    ?? supplier.invSupplierID
    ?? supplier.InvSupplierID
    ?? supplier.inv_supplier_id
    ?? supplier.Inv_Supplier_Id
    ?? supplier.id
    ?? supplier.Id
)

const validSuppliers = computed(() => supplierStore.suppliers.filter((supplier) => getSupplierOptionId(supplier)))

const normalizePurchaseType = (value) => {
  if (typeof value === 'number') return value
  if (typeof value === 'boolean') return value ? 0 : 1

  const normalized = String(value ?? '').trim().toLowerCase()
  if (normalized === 'local') return 0
  if (normalized === 'foreign') return 1

  const numeric = Number(value)
  return Number.isFinite(numeric) ? numeric : 0
}

const normalizeQuantity = (quantity, maxQuantity = 0) => {
  const numericQuantity = toNumber(quantity)
  const normalizedMax = toNumber(maxQuantity)

  if (numericQuantity < 1) return 1
  if (normalizedMax > 0 && numericQuantity > normalizedMax) return normalizedMax

  return numericQuantity
}

const isZeroQuantity = (quantity) => toNumber(quantity) <= 0

const getItemLabel = (row = {}, index = 0) => {
  return getDetailItemName(row) || `Item ${index + 1}`
}

const findZeroQuantityItem = () => {
  return (purchaseOrderForm.details || []).find((row) => isZeroQuantity(row.quantity))
}

const resolveSupplierId = (value = purchaseOrderForm.invSupplierId) => {
  const selectedSupplier = supplierStore.suppliers.find((supplier) => String(getSupplierOptionId(supplier)) === String(value))
  return normalizeId(
   selectedSupplier?.id ?? value
  )
}

watch(() => purchaseOrderForm.invSupplierId, (value) => {
  purchaseOrderForm.supplierId = value
})

const validateItemQuantity = () => {
  if (itemForm.referenceTypeId !== 1 && !itemForm.referenceDetailId) return

  const maxQuantity = toNumber(itemForm.pending_qty || itemForm.openQty)
  const quantity = toNumber(itemForm.quantity)

  if (maxQuantity > 0 && quantity > maxQuantity) {
    ElMessage.warning('PO Qty cannot exceed the available quantity of the linked PR item.')
    itemForm.quantity = maxQuantity
  }
}

const netAmount = computed(() => {
  const total = grossTotalLineItems.value
  const discount = toNumber(purchaseOrderForm.discount)
  const vat = toNumber(purchaseOrderForm.vat)
  const delivery = toNumber(purchaseOrderForm.deliveryCharge)
  return (total - discount + vat + delivery).toFixed(2)
})

const formatSummaryFields = () => {
  purchaseOrderForm.discount = toNumber(purchaseOrderForm.discount).toFixed(2)
  purchaseOrderForm.discountPercentage = toNumber(purchaseOrderForm.discountPercentage).toFixed(2)
  purchaseOrderForm.vat = toNumber(purchaseOrderForm.vat).toFixed(2)
  purchaseOrderForm.deliveryCharge = toNumber(purchaseOrderForm.deliveryCharge).toFixed(2)
}

const calculateDiscountFromPercent = () => {
  const total = grossTotalLineItems.value
  const percent = toNumber(purchaseOrderForm.discountPercentage)
  purchaseOrderForm.discount = toNumber((total * percent) / 100).toFixed(2)
  calculateSummary()
}

const calculateDiscountPercentFromAmount = () => {
  const total = grossTotalLineItems.value
  const amount = toNumber(purchaseOrderForm.discount)
  purchaseOrderForm.discountPercentage = total > 0 ? Number(((amount / total) * 100).toFixed(2)).toFixed(2) : '0.00'
  calculateSummary()
}

const handleDiscountPercentInput = () => {
  calculateDiscountFromPercent()
}

const handleDiscountAmountInput = () => {
  calculateDiscountPercentFromAmount()
}

const handleSummaryInput = () => {
  calculateSummary()
}

const calculateSummary = () => {
  purchaseOrderForm.details.forEach((x) => {
    x.quantity = toNumber(x.quantity)
    x.rate = toNumber(x.rate)
    x.vat = toNumber(x.vat)
    x.deliveryCharge = toNumber(x.deliveryCharge)
    x.discount = toNumber(x.discount)
    x.discountPercentage = toNumber(x.discountPercentage)
    x.netAmount = x.quantity * x.rate
  })
  summary.purchaseValue = (purchaseOrderForm.details || []).reduce(
    (sum, x) => sum + Number(x.netAmount ?? (Number(x.quantity || 0) * Number(x.rate || 0))),
    0
  )
  summary.vat = toNumber(purchaseOrderForm.vat)
  summary.discount = toNumber(purchaseOrderForm.discount)
  summary.deliveryCharge = toNumber(purchaseOrderForm.deliveryCharge)
  summary.totalPrice = summary.purchaseValue + summary.vat + summary.deliveryCharge - summary.discount
  purchaseOrderForm.purchaseValue = summary.purchaseValue
  purchaseOrderForm.totalPrice = summary.totalPrice
}

watch(grossTotalLineItems, () => {
  if (toNumber(purchaseOrderForm.discountPercentage) > 0) {
    calculateDiscountFromPercent()
  } else {
    calculateSummary()
  }
})

watch(() => itemForm.quantity, validateItemQuantity)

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
    itemForm.unit_name = selected.unit_name || selected.unitName || selected.uomName || 'Pcs'
    itemForm.unit_price = selected.last_purchase_price || 0
    itemForm.invUnitId = normalizeId(resolveInvUnitId({ ...selected, unit_name: itemForm.unit_name }))
    itemForm.unitId = itemForm.invUnitId
    itemForm.category_id = selected.category_id
    itemForm.group_id = selected.group_id
    itemForm.category_name = selected.category_name || selected.categoryName || selected.category?.name || ''
    itemForm.group_name = selected.group_name || selected.groupName || selected.group?.name || ''
  }
}

const ensureItemOption = (row = {}) => {
  const itemId = row.invItemId
  if (!itemId || itemStore.items.some(i => String(i.id) === String(itemId))) return

    itemStore.items.push({
    id: itemId,
    name: detailMeta(row).itemName || 'N/A',
    code: detailMeta(row).itemCode || '',
    unit_name: detailMeta(row).unitName || '',
    category_id: detailMeta(row).categoryId || null,
    category_name: detailMeta(row).categoryName || '',
    group_id: detailMeta(row).groupId || null,
    group_name: detailMeta(row).groupName || ''
  })
}

const handleRowClick = (item, idx) => {
  if (!canEditRejectedDetailOnly(item)) {
    ElMessage.warning('If there are rejected details, only rejected items can be edited.')
    resetItemForm()
    return
  }
  // Rule 21: Block editing approved items
  if (item.isApproved) {
    ElMessage.warning('Approved items cannot be edited or deleted.')
    resetItemForm()
    return
  }

  selectedItemIndex.value = idx
  showItemEditBox.value = true
  ensureItemOption(item)

  Object.assign(itemForm, {
    type: purchaseOrderForm.isService ? 'Service' : 'Item',
    item_id: item.invItemId,
    item_name: getDetailItemName(item),
    code: getDetailItemCode(item),
    category_id: getDetailCategoryId(item),
    category_name: getDetailCategoryName(item),
    group_id: getDetailGroupId(item),
    group_name: getDetailGroupName(item),
    warehouse_id: item.locationId,
    unit_name: getDetailUnitName(item),
    quantity: Number(item.quantity ?? 0),
    unit_price: Number(item.rate ?? 0),
    brand: item.brandOrigin || '',
    specification: item.specification || '',
    item_remarks: item.remarks || '',
    referenceTypeId: item.referenceTypeId || null,
    referenceId: item.referenceId || null,
    referenceDetailId: item.referenceDetailId || null,
    locationId: item.locationId || item.warehouse_id || null,
    cmnLocationId: item.cmnLocationId || item.locationId || item.warehouse_id || null,
    departmentId: item.departmentId || null,
    invUnitId: item.invUnitId || null,
    unitId: resolveInvUnitId(item),
    referenceNo: detailMeta(item).referenceNo || '',
    pending_qty: detailMeta(item).pendingQty || 0,
    openQty: detailMeta(item).pendingQty || 0,
    isApproved: !!item.isApproved,
    isRejected: !!item.isRejected
  })

  // Rule 22: Reset rejection flags
  if (itemForm.isRejected) {
    markRejectedItemEdited(itemForm)
    itemForm.isApproved = false
    itemForm.isRejected = false
  }
}

const addItem = () => {
  if (hasRejectedDetailItems() && !isItemEditMode.value) {
    ElMessage.warning('Cannot add new items while there are rejected details; please edit the rejected items.')
    return
  }
  if (!itemForm.item_id) {
    ElMessage.warning('Please select an item')
    return
  }
  if (isZeroQuantity(itemForm.quantity)) {
    ElMessage.warning('Quantity cannot be zero')
    return
  }
  if (!normalizeId(itemForm.invUnitId || itemForm.unitId)) {
    ElMessage.warning('Please select an item unit')
    return
  }
  const warehouse = warehouseStore.warehouses.find(w => w.id === itemForm.warehouse_id)
  validateItemQuantity()
  const quantity = normalizeQuantity(itemForm.quantity, itemForm.pending_qty || itemForm.openQty)
  const rate = Number(itemForm.unit_price || 0)
  const row = createDefaultDetail({
    id: 0,
    prcPurchaseOrderId: null,
    invItemId: normalizeId(itemForm.item_id),
    invUnitId: normalizeId(itemForm.invUnitId || itemForm.unitId),
    quantity,
    rate,
    netAmount: quantity * rate,
    specification: itemForm.specification || '',
    remarks: itemForm.item_remarks || '',
    brandOrigin: itemForm.brand || '',
    referenceTypeId: itemForm.referenceTypeId,
    referenceId: itemForm.referenceId,
    referenceDetailId: itemForm.referenceDetailId,
    locationId: itemForm.warehouse_id,
    cmnLocationId: itemForm.cmnLocationId,
    departmentId: itemForm.departmentId,
    isApproved: !!itemForm.isApproved,
    isRejected: !!itemForm.isRejected,
    ...buildApprovalResetFields(itemForm)
  })

  if (!updateRow(row)) return
  setDetailMeta(row, {
    itemCode: itemForm.code,
    itemName: itemForm.item_name,
    unitName: itemForm.unit_name,
    unitId: normalizeId(itemForm.invUnitId || itemForm.unitId),
    categoryId: itemForm.category_id,
    categoryName: itemForm.category_name,
    groupId: itemForm.group_id,
    groupName: itemForm.group_name,
    referenceNo: itemForm.referenceNo,
    pendingQty: itemForm.pending_qty || itemForm.openQty || 0
  })

  if (isItemEditMode.value) {
    purchaseOrderForm.details.splice(selectedItemIndex.value, 1, row)
    ElMessage.success('Item updated')
  } else {
    purchaseOrderForm.details.push(row)
  }

  calculateSummary()
  resetItemForm()
}

const removeItem = (idx) => {
  const item = purchaseOrderForm.details[idx]
  if (item?.isApproved || !canEditRejectedDetailOnly(item)) {
    ElMessage.warning('Cannot delete other items while there are rejected details.')
    return
  }
  purchaseOrderForm.details.splice(idx, 1)
  if (selectedItemIndex.value === idx) {
    resetItemForm()
  } else if (selectedItemIndex.value !== null && selectedItemIndex.value > idx) {
    selectedItemIndex.value -= 1
  }
  calculateSummary()
}

const hasRejectedDetailItems = () => isEdit.value && purchaseOrderForm.details.some(item => item.isRejected)

const canEditRejectedDetailOnly = (item = {}) => {
  if (!hasRejectedDetailItems()) return true
  return !!item.isRejected && !isDetailUsedInNextStep(item)
}

const isDetailUsedInNextStep = (item = {}) => Number(firstValue(item, [
  'alreadyPOQty', 'alreadyPoQty', 'usedPOQty', 'usedPoQty',
  'alreadyMRRQty', 'alreadyMrrQty', 'usedMRRQty', 'usedMrrQty',
  'alreadyQCQty', 'alreadyQcQty', 'usedQCQty', 'usedQcQty',
  'alreadyIssuedQty', 'usedIssueQty', 'alreadyReturnQty', 'usedReturnQty'
], 0)) > 0

const resetEditedRejectedApprovalFields = (payload = {}, item = {}) => {
  const resetFields = buildApprovalResetFields(item)
  if (!item.isRejected && !resetFields.approvalResetRequired) {
    return {
      ...payload,
      ...resetFields,
    }
  }
  return {
    ...payload,
    ...resetFields,
    isApproved: false,
    isRejected: false,
    approvedBy: null,
    approveDate: null,
    approvedDate: null,
    rejectedBy: null,
    rejectDate: null,
  }
}

const resetItemForm = () => {
  selectedItemIndex.value = null
  showItemEditBox.value = false
  Object.assign(itemForm, {
    type: 'Item', item_id: null, item_name: '', code: '', category_id: null, category_name: '', group_id: null, group_name: '',
    warehouse_id: null, unit_name: '', quantity: 1, unit_price: 0,
    brand: '', specification: '', item_remarks: '', referenceTypeId: null, referenceId: null, referenceDetailId: null,
    locationId: null, cmnLocationId: null, departmentId: null, invUnitId: null, unitId: null, referenceNo: '', pending_qty: 0, openQty: 0,
    isApproved: false, isRejected: false, wasRejected: false, approvalResetRequired: false
  })
}

const onRefTypeChange = (val) => {
  if (val === 'Purchase Requisition') {
    isPRModalOpen.value = true
  } else if (val === null) {
    // Handled by el-option label="--Select--" :value="null"
  }
}

const addItemsToTable = (apiItems = []) => {
  apiItems.forEach(item => {
    // Prevent duplicate based on referenceDetailId (PR Item ID)
    const referenceId = item.prId || item.PrId || item.invPurchaseRequisitionId || item.InvPurchaseRequisitionId || item.purchaseRequisitionId || item.PurchaseRequisitionId || item.referenceId || item.ReferenceId
    const referenceDetailId = item.prDetailId || item.PrDetailId || item.invPurchaseRequisitionDetailId || item.InvPurchaseRequisitionDetailId || item.purchaseRequisitionDetailId || item.PurchaseRequisitionDetailId || item.referenceDetailId || item.ReferenceDetailId || item.id || item.Id
    const exists = purchaseOrderForm.details.find(i => i.referenceDetailId === referenceDetailId)
    if (!exists) {
      const openQty = Number(item.pendingQty ?? item.pending_qty ?? item.openQty ?? item.quantity ?? 0)
      const warehouseId = item.warehouseId || item.locationId
      const warehouse = warehouseStore.warehouses.find(w => String(w.id) === String(warehouseId))
      const brandOrigin = item.brandOrigin || `${item.brand || ''}${item.origin ? ` / ${item.origin}` : ''}`
      const itemCode = getItemCode(item)

      const row = createDefaultDetail({
        id: 0,
        invItemId: item.itemId || item.invItemId,
        quantity: openQty > 0 ? openQty : 1,
        rate: 0,
        netAmount: 0,
        invUnitId: resolveInvUnitId(item),
        specification: item.specification || '',
        remarks: item.remarks || '',
        brandOrigin,
        referenceTypeId: 2,
        referenceId,
        referenceDetailId,
        departmentId: item.departmentId
      })
      setDetailMeta(row, {
        itemCode,
        itemName: item.itemName || '',
    unitName: item.unitName || item.unit_name || item.uomName || item.unit || '',
        unitId: resolveInvUnitId(item),
        categoryId: resolveCategoryId(item),
        categoryName: resolveCategoryName(item),
        groupId: resolveGroupId(item),
        groupName: resolveGroupName(item),
        referenceNo: item.refNo || item.prNo || '',
        pendingQty: openQty
      })
      purchaseOrderForm.details.push(row)
    }
  })
  calculateSummary()
}

const handlePRSelected = (items) => {
  addItemsToTable(items)
  ElMessage.success(`Integrated ${items.length} items from PR`)
}

// Watch for modal close to unselect Ref Type
watch(isPRModalOpen, (newVal) => {
  if (!newVal) {
    selectedReferenceType.value = null
  }
})

const updateRow = (row) => {
  const openQty = Number(detailMeta(row).pendingQty || 0)
  if (Number(row.quantity || 0) < 1) {
    ElMessage.warning('Quantity cannot be zero')
    return false
  }
  const isPrItem = row.referenceTypeId === 1 || row.referenceDetailId
  if (isPrItem && openQty > 0 && Number(row.quantity || 0) > openQty) {
    ElMessage.warning('PO Qty cannot exceed the available quantity of the linked PR item.')
    row.quantity = openQty
  }

  row.rate = Number(row.rate ?? 0)
  row.netAmount = Number(row.quantity || 0) * row.rate
  calculateSummary()
  return true
}

const pdfLoading = ref(false)

const handlePrint = async (id) => {
  if (!id) return
  try {
    pdfLoading.value = true
    const blob = await store.downloadPOPdf(id)
    const url = URL.createObjectURL(blob)
    window.open(url, '_blank')
    ElMessage.success('PDF opened successfully!')
  } catch (error) {
    ElMessage.error('Failed to open PDF')
  } finally {
    pdfLoading.value = false
  }
}

const handleSave = async () => {
  if (!validateRequiredBeforeSubmit()) {
    if (hasInvalidDetailRate()) {
      showInvalidRateToastr()
    } else {
      showValidationToastr()
    }
    ElMessage.error('Validation failed')
    return
  }

  const zeroQuantityItem = findZeroQuantityItem()
  if (zeroQuantityItem) {
    const rowIndex = purchaseOrderForm.details.indexOf(zeroQuantityItem)
    const message = `${getItemLabel(zeroQuantityItem, rowIndex)} quantity cannot be zero`
    toastr.warning(message)
    ElMessage.warning(message)
    return
  }

  const result = await Swal.fire({
    title: 'Are you sure?',
    text: isEdit.value ? 'Are you sure you want to update this Purchase Order data?' : 'Are you sure you want to save this Purchase Order data?',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Yes',
    cancelButtonText: 'No',
    confirmButtonColor: '#3085d6',
    cancelButtonColor: '#d33',
  })

  if (!result.isConfirmed) return

  try {
    await formRef.value.validate()
    if (!resolveSupplierId()) {
      toastr.warning('Please select a valid supplier')
      ElMessage.warning('Please select a valid supplier')
      return
    }

    if (isEdit.value) {
      await updatePO(route.params.id)
    } else {
      await createPO()
    }
    clearApiErrors()
    Swal.fire({
      title: 'Success',
      text: isEdit.value ? 'Purchase Order updated successfully' : 'Purchase Order saved successfully',
      icon: 'success',
      timer: 2000,
      showConfirmButton: false
    })
    router.push('/purchase-order-lists')
  } catch (error) {
    console.error('Validation or Save failed', error)
    const res = error.response?.data
    const validationErrors = getResponseValidationErrors(error)

    if (validationErrors && Object.keys(validationErrors).length) {
      mapValidationErrors(validationErrors)
      showValidationToastr(res.message || 'Validation failed')
      ElMessage.error(res.message || 'Validation failed')
      return
    }

    showApiError(error)
  }
}

const getResponseValidationErrors = (error) => (
  error.response?.data?.validationErrors
  || error.response?.data?.errors
  || error.response?.data?.Errors
  || store.errors
)

const createPO = async () => {
  console.log('createPO', buildPayload())
  return store.savePO(buildPayload())
}

const updatePO = async (id) => {
  const result = await store.savePO(buildPayload(), id)
  await resetEditedRejectedItems('PO', id, purchaseOrderForm.details)
  return result
}

const normalizeNullableString = (value) => {
  if (value === null || value === undefined) return null
  if (Array.isArray(value)) return value.length ? String(value) : null
  if (typeof value === 'object') return Object.keys(value).length ? String(value) : null

  const stringValue = String(value).trim()
  return stringValue ? stringValue : null
}

const decodeHtmlEntities = (value = '') => {
  if (typeof document === 'undefined') {
    return String(value)
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'")
  }

  const textarea = document.createElement('textarea')
  textarea.innerHTML = value
  return textarea.value
}

const normalizePrintableText = (value) => {
  const rawValue = String(value ?? '')

  if (!rawValue.trim()) return ''
  if (!/<[a-z][\s\S]*>/i.test(rawValue) && !/&[a-z0-9#]+;/i.test(rawValue)) {
    return rawValue.trim()
  }

  const fallbackText = rawValue
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<li[^>]*>/gi, '- ')
    .replace(/<\/(p|div|li|tr|h[1-6])>/gi, '\n')
    .replace(/<[^>]+>/g, '')

  const text = typeof document === 'undefined'
    ? fallbackText
    : (() => {
        const container = document.createElement('div')
        container.innerHTML = rawValue

        container.querySelectorAll('br').forEach((node) => node.replaceWith('\n'))
        container.querySelectorAll('li').forEach((node) => {
          const prefix = document.createTextNode(`- ${node.textContent || ''}\n`)
          node.replaceWith(prefix)
        })
        container.querySelectorAll('p, div, h1, h2, h3, h4, h5, h6, tr').forEach((node) => {
          node.appendChild(document.createTextNode('\n'))
        })

        return container.textContent || ''
      })()

  return decodeHtmlEntities(text)
    .replace(/\u00a0/g, ' ')
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .filter(Boolean)
    .join('\n')
}

const toApiDetailPayload = (row = {}) => {
  const unitId = normalizeId(resolveInvUnitId(row))

  return resetEditedRejectedApprovalFields({
    id: normalizeId(row.id) || 0,
    prcPurchaseOrderId: normalizeId(row.prcPurchaseOrderId),
    invItemId: normalizeId(row.invItemId),
    invUnitId: unitId,
    quantity: toNumber(row.quantity),
    rate: toNumber(row.rate),
    netAmount: toNumber(row.netAmount),
    vat: toNumber(row.vat),
    deliveryCharge: toNumber(row.deliveryCharge),
    discount: toNumber(row.discount),
    discountPercentage: toNumber(row.discountPercentage),
    specification: row.specification || null,
    remarks: row.remarks || null,
    brandOrigin: row.brandOrigin || null,
    referenceTypeId: normalizeId(row.referenceTypeId),
    referenceId: normalizeId(row.referenceId),
    referenceDetailId: normalizeId(row.referenceDetailId),
    locationId: normalizeId(purchaseOrderForm.cmnLocationId),
    departmentId: normalizeId(row.departmentId),
    isApproved: !!row.isApproved,
    isRejected: !!row.isRejected
  }, row)
}

const toApiPayload = (source = {}) => ({
  refNo: source.refNo || '',
  status: isEdit.value ? normalizeStatusValue(source.status) : 0,
  invSupplierId: normalizeId(source.invSupplierId),
  supplierId: normalizeId(source.supplierId),
  orderDate: source.orderDate || null,
  deliveryDate: source.deliveryDate || null,
  paymentMode: normalizePaymentMode(source.paymentMode),
  termsAndConditions: normalizePrintableText(source.termsAndConditions),
  attentionName: source.attentionName || '',
  remarks: source.remarks || '',
  noOfDelivery: toNumber(source.noOfDelivery),
  subject: source.subject || '',
  body: normalizePrintableText(source.body),
  deliverySchedule: normalizePrintableText(source.deliverySchedule),
  contactPerson: source.contactPerson || '',
  contactPersonPhone: source.contactPersonPhone || '',
  purchaseValue: toNumber(source.purchaseValue),
  vat: toNumber(source.vat),
  deliveryCharge: toNumber(source.deliveryCharge),
  discount: toNumber(source.discount),
  totalPrice: toNumber(source.totalPrice),
  prcQuotationsId: normalizeId(source.prcQuotationsId),
  useTransactionTypeId: normalizeId(source.useTransactionTypeId),
  partyRefNo: source.partyRefNo || null,
  isLocal: source.isLocal,
  discountPercentage: toNumber(source.discountPercentage),
  isService: source.isService,
  topContent: normalizePrintableText(source.topContent) || null,
  bottomContent: normalizePrintableText(source.bottomContent) || null,
  signatureContent: normalizePrintableText(source.signatureContent) || null,
  enclosureContent: normalizePrintableText(source.enclosureContent) || null,
  supplierDocuments: normalizePrintableText(source.supplierDocuments) || null,
  endoresByBank: source.endoresByBank || null,
  forwardToCandF: source.forwardToCandF || null,
  lcno: source.lcno || null,
  lcdate: source.lcdate || null,
  valueOfLc: source.valueOfLc === null ? null : toNumber(source.valueOfLc),
  natureOfLc: source.natureOfLc || null,
  upastendor: source.upastendor || null,
  expiryDate: source.expiryDate || null,
  lastShipmentDate: source.lastShipmentDate || null,
  natureofGoods: source.natureofGoods || null,
  blno: source.blno || null,
  bldate: source.bldate || null,
  numberOfContainer: normalizeNullableString(source.numberOfContainer),
  bankName: source.bankName || null,
  nameOfBeneficiary: source.nameOfBeneficiary || null,
  originOfGoods: source.originOfGoods || null,
  lartno: source.lartno || null,
  pino: source.pino || null,
  pidate: source.pidate || null,
  currencyRate: toNumber(source.currencyRate),
  currencyId: normalizeId(source.currencyId),
  details: (source.details || []).map(toApiDetailPayload)
})

const buildPayload = () => {
  calculateSummary()
  const supplierId = resolveSupplierId()
  purchaseOrderForm.invSupplierId = supplierId
  purchaseOrderForm.supplierId = supplierId
  purchaseOrderForm.paymentMode = normalizePaymentMode(purchaseOrderForm.paymentMode)
  purchaseOrderForm.currencyRate = toNumber(purchaseOrderForm.currencyRate)
  purchaseOrderForm.currencyId = normalizeId(purchaseOrderForm.currencyId)

  return toApiPayload(JSON.parse(JSON.stringify(purchaseOrderForm)))
}

const extractTCItems = (response) => {
  const root = response?.data || {}
  const data = root.data || root.Data || root

  if (Array.isArray(data)) return data
  if (Array.isArray(data.items)) return data.items
  if (Array.isArray(data.Items)) return data.Items
  if (Array.isArray(root.items)) return root.items
  if (Array.isArray(root.Items)) return root.Items

  return []
}

const fetchTCList = async () => {
  const endpoints = ['prc-terms-conditions', 'prc-purchase-order-tcs']
  let lastError = null

  for (const endpoint of endpoints) {
    try {
      const res = await api.get(endpoint)
      tcList.value = extractTCItems(res)
      lastError = null
      break
    } catch (error) {
      lastError = error
    }
  }

  if (lastError) throw lastError

  return tcList.value
}

const hasTermsContent = () => Boolean(String(purchaseOrderForm.termsAndConditions || '').trim())

const applyFirstTCIfEmpty = async () => {
  if (hasTermsContent()) return

  try {
    const items = tcList.value.length ? tcList.value : await fetchTCList()
    if (items.length && !hasTermsContent()) {
      applyTC(items[0], false)
    }
  } catch (error) {
    showApiError(error, 'Failed to load terms and conditions')
  }
}

const openTCModal = async () => {
  try {
    const items = await fetchTCList()
    if (items.length && !hasTermsContent()) {
      applyTC(items[0], false)
    }

    isTCModalOpen.value = true
  } catch (error) {
    showApiError(error, 'Failed to load terms and conditions')
  }
}

const getTCValue = (tc = {}, keys = []) => {
  for (const key of keys) {
    const value = tc?.[key]
    if (value !== null && value !== undefined && value !== '') return value
  }
  return ''
}

const poTCFieldKeys = {
  termsAndConditions: ['termsAndConditions', 'TermsAndConditions', 'tcdescription', 'tcDescription', 'TCDescription', 'terms_condition'],
  topContent: ['topContent', 'TopContent', 'top_content'],
  bottomContent: ['bottomContent', 'BottomContent', 'bottom_text'],
  signatureContent: ['signatureContent', 'SignatureContent', 'signature'],
  enclosureContent: ['enclosureContent', 'EnclosureContent', 'enclosure']
}

const applySavedPOTerms = (source = {}) => {
  Object.entries(poTCFieldKeys).forEach(([field, keys]) => {
    purchaseOrderForm[field] = getTCValue(source, keys)
  })
}

const applyTC = (tc, closeModal = true) => {
  selectedTC.value = tc
  purchaseOrderForm.subject = getTCValue(tc, ['subject', 'Subject'])
  applySavedPOTerms(tc)

  if (closeModal) {
    isTCModalOpen.value = false
  }
}

const openLocalTCEditor = (tc = {}) => {
  selectedTC.value = tc
  localTCDraft.subject = getTCValue(tc, ['subject', 'Subject'])
  localTCDraft.termsAndConditions = getTCValue(tc, ['tcdescription', 'tcDescription', 'TCDescription', 'terms_condition', 'termsAndConditions'])
  localTCDraft.topContent = getTCValue(tc, ['topContent', 'top_content', 'TopContent'])
  localTCDraft.bottomContent = getTCValue(tc, ['bottomContent', 'bottom_text', 'BottomContent'])
  localTCDraft.signatureContent = getTCValue(tc, ['signatureContent', 'signature', 'SignatureContent'])
  localTCDraft.enclosureContent = getTCValue(tc, ['enclosureContent', 'enclosure', 'EnclosureContent'])
  isLocalTCEditorOpen.value = true
}

const applyLocalTCToPO = () => {
  purchaseOrderForm.subject = localTCDraft.subject || ''
  purchaseOrderForm.termsAndConditions = localTCDraft.termsAndConditions || ''
  purchaseOrderForm.topContent = localTCDraft.topContent || ''
  purchaseOrderForm.bottomContent = localTCDraft.bottomContent || ''
  purchaseOrderForm.signatureContent = localTCDraft.signatureContent || ''
  purchaseOrderForm.enclosureContent = localTCDraft.enclosureContent || ''
  isLocalTCEditorOpen.value = false
  isTCModalOpen.value = false
}
</script>

<style scoped>
.po-form {
  background-color: #f9fafb;
}

.action-header-sticky {
  position: -webkit-sticky;
  position: sticky;
  top: 4px;
  z-index: 10;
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

.compact-approval-status {
  min-height: 1.5rem;
}

.dense-item-form :deep(.el-form-item) {
  margin-bottom: 4px !important;
}
.dense-item-form :deep(.el-form-item__label) {
  font-size: 10px !important;
  font-weight: 900 !important;
  line-height: 16px !important;
  padding-bottom: 2px !important;
  margin-bottom: -4px !important;
  text-transform: uppercase !important;
  color: #64748b !important;
  letter-spacing: -0.025em !important;
}
.dense-item-form :deep(.el-input__wrapper),
.dense-item-form :deep(.el-select__wrapper) {
  min-height: 24px !important;
}
.dense-item-form :deep(.el-input__inner) {
  height: 24px !important;
  line-height: 24px !important;
}

.th { 
  border: 1px solid #e2e8f0;
  padding: 3px 5px;
  background-color: var(--table-header-bg);
  color: var(--table-header-color);
  text-transform: uppercase;
  font-size: 11px;
  font-weight: 700;
  line-height: 14px;
  white-space: normal;
  word-break: break-word;
  overflow-wrap: anywhere;
  text-align: left;
}
.td { 
  border: 1px solid #f1f5f9;
  padding: 2px 5px;
  background-color: var(--table-body-bg);
  color: var(--table-body-color);
  vertical-align: middle;
  font-size: 11px;
  line-height: 14px;
}

.rejected-detail-row > .td {
  background-color: #fef2f2 !important;
}

.rejected-detail-row:hover > .td {
  background-color: #fee2e2 !important;
}

.invalid-rate-detail-row > .td {
  background-color: #fee2e2 !important;
}

.invalid-rate-detail-row:hover > .td {
  background-color: #fecaca !important;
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

.po-smart-note {
  min-width: 0;
  overflow: hidden;
  border: 1px solid #cbd5e1;
  border-radius: 4px;
  background: #fff;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.06);
}

.po-smart-note-editor :deep(.ql-toolbar) {
  display: flex;
  flex-wrap: wrap;
  gap: 2px;
  padding: 4px 6px;
  border: 0;
  border-bottom: 1px solid #e2e8f0;
  background: #f8fafc;
}

.po-smart-note-editor :deep(.ql-toolbar .ql-formats) {
  margin-right: 4px;
}

.po-smart-note-editor :deep(.ql-container) {
  min-height: 82px;
  border: 0;
  font-family: inherit;
}

.po-smart-note-editor :deep(.ql-editor) {
  min-height: 82px;
  max-height: 150px;
  overflow-y: auto;
  padding: 8px 10px;
  font-size: 12px;
  line-height: 1.45;
}

.po-smart-note-editor :deep(.ql-editor.ql-blank::before) {
  color: #94a3b8;
  font-style: italic;
}

.local-tc-editor :deep(.ql-container) {
  min-height: 120px;
  font-family: inherit;
}

.local-tc-editor :deep(.ql-editor) {
  min-height: 120px;
  max-height: 220px;
  overflow-y: auto;
  font-size: 12px;
  line-height: 1.45;
}

.compact-local-tc-editor :deep(.ql-container),
.compact-local-tc-editor :deep(.ql-editor) {
  min-height: 90px;
}

.compact-local-tc-editor :deep(.ql-editor) {
  max-height: 160px;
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


