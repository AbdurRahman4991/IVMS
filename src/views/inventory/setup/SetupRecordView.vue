<template>
  <div class="mob !pt-1">
    <!-- Premium Lightweight Header Toolbar -->
    <div class="bg-white px-3 py-1.5 border border-slate-100 rounded-lg shadow-sm mb-2 flex flex-wrap items-center justify-between gap-2 relative overflow-hidden">
      <!-- Minimalist Top Accent Accent Line -->
      <div class="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500 to-indigo-600"></div>

      <div class="flex items-center gap-2">
        <span class="relative flex h-1.5 w-1.5">
          <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
          <span class="relative inline-flex rounded-full h-1.5 w-1.5 bg-blue-500"></span>
        </span>
        <div>
          <h2 class="text-xs font-bold text-slate-800 whitespace-nowrap">{{ pageTitle }}</h2>
          <p class="text-[9px] text-slate-400 font-bold uppercase tracking-wider leading-none mt-0.5">Setup Record Details</p>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="inventory-setup-header-actions flex items-center gap-1.5">
        <el-tooltip content="Go Back" placement="top" :enterable="false">
          <el-button 
            :icon="Back" 
            class="!bg-slate-50 !text-slate-600 border border-slate-200/60 hover:bg-slate-100 font-semibold px-3 transition-all duration-150 active:scale-95" 
            size="small" 
            @click="$router.back()"
          >
            Back
          </el-button>
        </el-tooltip>
        <el-tooltip content="Download PDF Report" placement="top" :enterable="false">
          <el-button
            :loading="pdfLoading"
            :icon="Download"
            size="small"
            class="!bg-blue-600 !text-white !border-none hover:bg-blue-700 transition-all duration-150 font-bold px-3 active:scale-95 shadow-sm shadow-blue-200"
            @click="downloadCurrentPdf"
          >
            PDF Download
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- Main Content details card -->
    <div v-loading="loading" class="bg-white border border-slate-100 rounded-lg shadow-sm overflow-hidden">
      
      <!-- Sub-header Interactive Toolbar -->
      <div class="px-3 py-1.5 border-b border-slate-100 bg-slate-50/40 flex flex-wrap items-center justify-between gap-2">
        <!-- Left Side: ID & Badge -->
        <div class="flex items-center gap-2">
          <div v-if="route.params.entityName !== 'user'" class="flex items-center gap-1">
            <span class="text-[9px] font-black uppercase tracking-wider text-slate-400 bg-slate-100 px-1 py-0.5 rounded">ID</span>
            <span class="text-xs font-bold text-slate-600">#{{ route.params.id }}</span>
          </div>
          <span class="px-2 py-0.5 rounded-full text-[9px] font-bold bg-blue-50 text-blue-600 border border-blue-100/30">
            {{ record?.title || pageTitle }}
          </span>
        </div>

        <!-- Right Side: Interactive Layout Switch & Real-time Search -->
        <div class="flex items-center gap-2">
          <!-- Real-time Filter Search Input -->
          <el-input
            v-model="searchQuery"
            placeholder="Search fields..."
            size="small"
            clearable
            class="!w-44 field-search-input"
            :prefix-icon="Search"
          />

          <!-- Grid vs List View Segmented Controller -->
          <div class="bg-slate-100 p-0.5 rounded-md flex items-center shadow-inner border border-slate-200/30 select-none">
            <button 
              @click="isGridView = true" 
              :class="['px-2 py-0.5 rounded text-[9px] font-bold transition-all duration-150', isGridView ? 'bg-white text-blue-600 shadow-sm font-black' : 'text-slate-500 hover:text-slate-800']"
              title="Grid View"
            >
              Grid
            </button>
            <button 
              @click="isGridView = false" 
              :class="['px-2 py-0.5 rounded text-[9px] font-bold transition-all duration-150', !isGridView ? 'bg-white text-blue-600 shadow-sm font-black' : 'text-slate-500 hover:text-slate-800']"
              title="Compact List View"
            >
              List
            </button>
          </div>
        </div>
      </div>

      <!-- Smart Interactive Stats & Helpful Info -->
      <div v-if="!loading && fields.length" class="px-3 py-1.5 bg-slate-50/20 border-b border-slate-100/60 flex flex-wrap items-center justify-between gap-2 text-[10px]">
        <div class="flex items-center gap-4 flex-wrap">
          <span class="text-slate-500 flex items-center gap-1">
            <el-icon class="text-slate-400"><Tickets /></el-icon>
            Total Attributes: <strong class="text-slate-700">{{ fields.length }}</strong>
          </span>
          <span v-if="searchQuery" class="text-slate-500 flex items-center gap-1">
            <el-icon class="text-blue-500"><Search /></el-icon>
            Matching: <strong class="text-blue-600">{{ filteredFields.length }}</strong>
          </span>
        </div>
        <span class="text-slate-400 flex items-center gap-1 italic">
          <el-icon class="text-slate-300"><Timer /></el-icon>
          Double-click any card/row to copy value
        </span>
      </div>

      <!-- Interactive Categorized Tags (Chips) -->
      <div v-if="!loading && fields.length" class="px-3 pt-2 pb-1.5 flex flex-wrap gap-1.5 items-center border-b border-slate-50 bg-slate-50/10">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          :disabled="tab.disabled"
          @click="activeTab = tab.id"
          :class="[
            'px-2.5 py-0.5 rounded-full text-[10px] font-bold transition-all duration-200 flex items-center gap-1.5 border select-none',
            tab.disabled ? 'opacity-40 cursor-not-allowed border-transparent bg-transparent text-slate-300' :
            activeTab === tab.id
              ? 'bg-blue-50 text-blue-600 border-blue-200/50 shadow-sm'
              : 'bg-white text-slate-500 border-slate-200/60 hover:bg-slate-50 hover:text-slate-800'
          ]"
        >
          <span>{{ tab.label }}</span>
          <span :class="['text-[8px] px-1 rounded-full font-black', activeTab === tab.id ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-500']">
            {{ tab.count }}
          </span>
        </button>
      </div>

      <!-- Smart Fields Grid / List container -->
      <div v-if="!loading && fields.length" class="p-3">
        <!-- No fields found after searching/filtering -->
        <div v-if="filteredFields.length === 0" class="text-center text-slate-400 py-10 text-xs italic">
          No fields found in "{{ tabs.find(t => t.id === activeTab)?.label }}" matching "{{ searchQuery }}".
        </div>

        <div v-else>
          <!-- Layout 1: Dynamic Interactive Grid -->
          <div v-if="isGridView" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            <el-tooltip
              v-for="field in filteredFields"
              :key="field.label"
              content="Double-click card to copy value"
              placement="top"
              :show-after="600"
              :enterable="false"
            >
              <div 
                @dblclick="copyValue(field.value, field.label)"
                class="detail-field relative group cursor-pointer select-none active:scale-[0.99] transition-all duration-150"
              >
                <div class="flex items-start gap-2.5">
                  <!-- Intelligent Colored Icon Circle Badge -->
                  <div :class="['w-7 h-7 rounded-lg flex items-center justify-center border shadow-sm transition-transform duration-200 field-icon-badge flex-shrink-0 mt-0.5', getFieldMeta(field.label).bgColor]">
                    <el-icon class="text-sm"><component :is="getFieldMeta(field.label).icon" /></el-icon>
                  </div>
                  
                  <!-- Field Details -->
                  <div class="flex-1 min-w-0">
                    <p class="detail-label" v-html="highlightText(field.label, searchQuery)"></p>
                    
                    <!-- Highly-readable smart formatted values -->
                    <div class="mt-0.5">
                      <!-- Case 1: Status Badges -->
                      <span v-if="field.value === 'Active'" class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-50 text-emerald-700 border border-emerald-100/50">
                        <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5 animate-pulse"></span>
                        Active
                      </span>
                      <span v-else-if="field.value === 'Inactive'" class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black bg-slate-50 text-slate-500 border border-slate-200/50">
                        <span class="w-1.5 h-1.5 rounded-full bg-slate-400 mr-1.5"></span>
                        Inactive
                      </span>
                      <span v-else-if="field.value === 'Not Set'" class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-100/50 italic">
                        Not Set
                      </span>
                      
                      <!-- Case 2: Monospace for Codes, numeric, dates, keys -->
                      <span v-else-if="isMonospaceValue(field.label, field.value)" class="inline-block font-mono text-[11px] bg-slate-50 text-slate-700 border border-slate-100/80 px-1.5 py-0.5 rounded font-bold tracking-tight select-all" v-html="highlightText(field.value, searchQuery)">
                      </span>
                      
                      <!-- Case 3: Standard highly-readable value -->
                      <p v-else class="detail-value" v-html="highlightText(field.value, searchQuery)"></p>
                    </div>
                  </div>
                </div>

                <!-- Instant Click-to-Copy Button -->
                <button 
                  @click.stop="copyValue(field.value, field.label)"
                  class="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-blue-600"
                  :title="'Copy ' + field.label"
                >
                  <el-icon class="text-[12px]">
                    <component :is="copiedField === field.label ? Check : DocumentCopy" />
                  </el-icon>
                </button>
              </div>
            </el-tooltip>
          </div>

          <!-- Layout 2: Dynamic Interactive High-Density List -->
          <div v-else class="border border-slate-200/80 rounded-lg overflow-hidden divide-y divide-slate-100 bg-white">
            <el-tooltip
              v-for="field in filteredFields"
              :key="field.label"
              content="Double-click row to copy value"
              placement="top"
              :show-after="600"
              :enterable="false"
            >
              <div 
                @dblclick="copyValue(field.value, field.label)"
                class="detail-field-list flex items-center justify-between py-2 px-3 hover:bg-slate-50/60 transition-colors group cursor-pointer select-none"
              >
                <div class="flex items-center gap-2">
                  <el-icon class="text-xs text-slate-400"><component :is="getFieldMeta(field.label).icon" /></el-icon>
                  <span class="text-xs font-bold text-slate-600" v-html="highlightText(field.label, searchQuery)"></span>
                </div>
                
                <div class="flex items-center gap-2">
                  <!-- Case 1: Status Badges -->
                  <span v-if="field.value === 'Active'" class="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-black bg-emerald-50 text-emerald-700 border border-emerald-100/50">
                    <span class="w-1 h-1 rounded-full bg-emerald-500 mr-1 animate-pulse"></span>
                    Active
                  </span>
                  <span v-else-if="field.value === 'Inactive'" class="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-black bg-slate-50 text-slate-500 border border-slate-200/50">
                    <span class="w-1.5 h-1.5 rounded-full bg-slate-400 mr-1.5"></span>
                    Inactive
                  </span>
                  <span v-else-if="field.value === 'Not Set'" class="inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-amber-50 text-amber-700 border border-amber-100/50 italic">
                    Not Set
                  </span>
                  
                  <!-- Case 2: Monospace for Codes, numeric, dates, keys -->
                  <span v-else-if="isMonospaceValue(field.label, field.value)" class="inline-block font-mono text-[10.5px] bg-slate-50 text-slate-700 border border-slate-100 px-1 py-0.5 rounded font-bold tracking-tight select-all" v-html="highlightText(field.value, searchQuery)">
                  </span>
                  
                  <!-- Case 3: Standard -->
                  <span v-else class="text-xs font-semibold text-slate-800" v-html="highlightText(field.value, searchQuery)"></span>
                  
                  <button 
                    @click.stop="copyValue(field.value, field.label)"
                    class="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 rounded hover:bg-slate-200 text-slate-400 hover:text-blue-600"
                    :title="'Copy ' + field.label"
                  >
                    <el-icon class="text-xs">
                      <component :is="copiedField === field.label ? Check : DocumentCopy" />
                    </el-icon>
                  </button>
                </div>
              </div>
            </el-tooltip>
          </div>
        </div>

        <!-- 4-Column Audit Section (Single row, clean layout) -->
        <div class="mt-4 border-t border-slate-100 pt-3">
          <div class="flex items-center gap-1.5 mb-2 select-none">
            <el-icon class="text-xs text-slate-400"><List /></el-icon>
            <h3 class="text-[9px] font-black uppercase tracking-widest text-slate-400">Audit Information</h3>
          </div>
          
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <!-- Created By -->
            <el-tooltip content="Double-click card to copy" placement="top" :show-after="600" :enterable="false">
              <div @dblclick="copyValue(record?.createdBy || 'N/A', 'Created By')" class="detail-field audit-field relative group cursor-pointer select-none">
                <div class="flex items-start gap-2.5">
                  <div class="w-7 h-7 rounded-lg flex items-center justify-center border border-slate-200/60 shadow-sm bg-slate-50 text-slate-500 transition-transform duration-200 field-icon-badge flex-shrink-0 mt-0.5">
                    <el-icon class="text-sm"><User /></el-icon>
                  </div>
                  <div class="flex-1 min-w-0">
                    <p class="detail-label">Created By</p>
                    <span class="inline-block font-mono text-[11px] bg-slate-100 text-slate-700 border border-slate-200/40 px-1.5 py-0.5 rounded font-bold tracking-tight">
                      {{ record?.createdBy || 'N/A' }}
                    </span>
                  </div>
                </div>
                <button 
                  @click.stop="copyValue(record?.createdBy || 'N/A', 'Created By')"
                  class="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-blue-600"
                  title="Copy User"
                >
                  <el-icon class="text-[12px]">
                    <component :is="copiedField === 'Created By' ? Check : DocumentCopy" />
                  </el-icon>
                </button>
              </div>
            </el-tooltip>

            <!-- Created Date -->
            <el-tooltip content="Double-click card to copy" placement="top" :show-after="600" :enterable="false">
              <div @dblclick="copyValue(formatDate(record?.createdDate), 'Created Date')" class="detail-field audit-field relative group cursor-pointer select-none">
                <div class="flex items-start gap-2.5">
                  <div class="w-7 h-7 rounded-lg flex items-center justify-center border border-slate-200/60 shadow-sm bg-slate-50 text-slate-500 transition-transform duration-200 field-icon-badge flex-shrink-0 mt-0.5">
                    <el-icon class="text-sm"><Calendar /></el-icon>
                  </div>
                  <div class="flex-1 min-w-0">
                    <p class="detail-label">Created Date</p>
                    <span class="inline-block font-mono text-[11px] bg-slate-100 text-slate-700 border border-slate-200/40 px-1.5 py-0.5 rounded font-bold tracking-tight">
                      {{ formatDate(record?.createdDate) }}
                    </span>
                  </div>
                </div>
                <button 
                  @click.stop="copyValue(formatDate(record?.createdDate), 'Created Date')"
                  class="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-blue-600"
                  title="Copy Date"
                >
                  <el-icon class="text-[12px]">
                    <component :is="copiedField === 'Created Date' ? Check : DocumentCopy" />
                  </el-icon>
                </button>
              </div>
            </el-tooltip>

            <!-- Updated By -->
            <el-tooltip content="Double-click card to copy" placement="top" :show-after="600" :enterable="false">
              <div @dblclick="copyValue(record?.updatedBy || 'N/A', 'Updated By')" class="detail-field audit-field relative group cursor-pointer select-none">
                <div class="flex items-start gap-2.5">
                  <div class="w-7 h-7 rounded-lg flex items-center justify-center border border-slate-200/60 shadow-sm bg-slate-50 text-slate-500 transition-transform duration-200 field-icon-badge flex-shrink-0 mt-0.5">
                    <el-icon class="text-sm"><Edit /></el-icon>
                  </div>
                  <div class="flex-1 min-w-0">
                    <p class="detail-label">Updated By</p>
                    <span class="inline-block font-mono text-[11px] bg-slate-100 text-slate-700 border border-slate-200/40 px-1.5 py-0.5 rounded font-bold tracking-tight">
                      {{ record?.updatedBy || 'N/A' }}
                    </span>
                  </div>
                </div>
                <button 
                  @click.stop="copyValue(record?.updatedBy || 'N/A', 'Updated By')"
                  class="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-blue-600"
                  title="Copy User"
                >
                  <el-icon class="text-[12px]">
                    <component :is="copiedField === 'Updated By' ? Check : DocumentCopy" />
                  </el-icon>
                </button>
              </div>
            </el-tooltip>

            <!-- Updated Date -->
            <el-tooltip content="Double-click card to copy" placement="top" :show-after="600" :enterable="false">
              <div @dblclick="copyValue(formatDate(record?.updatedDate), 'Updated Date')" class="detail-field audit-field relative group cursor-pointer select-none">
                <div class="flex items-start gap-2.5">
                  <div class="w-7 h-7 rounded-lg flex items-center justify-center border border-slate-200/60 shadow-sm bg-slate-50 text-slate-500 transition-transform duration-200 field-icon-badge flex-shrink-0 mt-0.5">
                    <el-icon class="text-sm"><Calendar /></el-icon>
                  </div>
                  <div class="flex-1 min-w-0">
                    <p class="detail-label">Updated Date</p>
                    <span class="inline-block font-mono text-[11px] bg-slate-100 text-slate-700 border border-slate-200/40 px-1.5 py-0.5 rounded font-bold tracking-tight">
                      {{ formatDate(record?.updatedDate) }}
                    </span>
                  </div>
                </div>
                <button 
                  @click.stop="copyValue(formatDate(record?.updatedDate), 'Updated Date')"
                  class="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-blue-600"
                  title="Copy Date"
                >
                  <el-icon class="text-[12px]">
                    <component :is="copiedField === 'Updated Date' ? Check : DocumentCopy" />
                  </el-icon>
                </button>
              </div>
            </el-tooltip>
          </div>
        </div>
      </div>

      <div v-else-if="!loading" class="text-center text-slate-400 py-8 text-xs italic">
        No record details found.
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { 
  Download,
  Back,
  User,
  Message,
  Key,
  Tickets,
  Location,
  Calendar,
  Document,
  Timer,
  Edit,
  List,
  Search,
  Check,
  DocumentCopy
} from '@element-plus/icons-vue'
import api from '@/plugins/axios'
import { downloadBlob, getFileNameFromDisposition } from '@/utils/downloadBlob'
import { showApiError } from '@/utils/errorHandler'

const route = useRoute()
const loading = ref(false)
const pdfLoading = ref(false)
const record = ref(null)

const isGridView = ref(true)
const searchQuery = ref('')
const copiedField = ref(null)
const activeTab = ref('all')

const pageTitle = computed(() => record.value?.title || humanize(route.params.entityName))

// Filter fields dynamically based on query
const fields = computed(() => {
  const data = record.value?.fields || {}
  return Object.entries(data)
    .filter(([label]) => {
      if (route.params.entityName === 'user') {
        const cleanLabel = label.toLowerCase().replace(/\s+/g, '')
        return cleanLabel !== 'uid' && cleanLabel !== 'id' && cleanLabel !== 'userid' && cleanLabel !== 'user id'
      }
      return true
    })
    .map(([label, value]) => ({
      label,
      value: value ?? 'N/A',
    }))
})

// Tab Categorization logic
const tabs = computed(() => {
  const list = fields.value
  const contactCount = list.filter(f => isContactField(f.label)).length
  const accessCount = list.filter(f => isAccessField(f.label)).length
  const otherCount = list.length - contactCount - accessCount
  
  return [
    { id: 'all', label: 'All Fields', count: list.length, disabled: list.length === 0 },
    { id: 'contact', label: 'Contact & Location', count: contactCount, disabled: contactCount === 0 },
    { id: 'access', label: 'Security & Access', count: accessCount, disabled: accessCount === 0 },
    { id: 'other', label: 'General Info', count: otherCount, disabled: otherCount === 0 }
  ]
})

function isContactField(label) {
  const l = String(label).toLowerCase()
  return l.includes('email') || l.includes('phone') || l.includes('contact') || l.includes('mobile') || 
         l.includes('location') || l.includes('address') || l.includes('city') || l.includes('country') || 
         l.includes('zip') || l.includes('district') || l.includes('warehouse') || l.includes('office')
}

function isAccessField(label) {
  const l = String(label).toLowerCase()
  return l.includes('role') || l.includes('permission') || l.includes('login') || l.includes('password') || 
         l.includes('status') || l.includes('active') || l.includes('type') || l.includes('code') || 
         l.includes('id') || l.includes('key')
}

function isMonospaceValue(label, value) {
  if (!value || value === 'N/A') return false
  const l = String(label).toLowerCase()
  const valStr = String(value)
  
  if (l.includes('code') || l.includes('date') || l.includes('phone') || l.includes('mobile') || l.includes('contact') || l.includes('email') || l.includes('ip') || l.includes('version')) {
    return true
  }
  if (/^\d+$/.test(valStr)) return true
  if (valStr.includes('@')) return true
  
  return false
}

const filteredFields = computed(() => {
  let list = fields.value
  
  // Filter by Tab Selection
  if (activeTab.value === 'contact') {
    list = list.filter(f => isContactField(f.label))
  } else if (activeTab.value === 'access') {
    list = list.filter(f => isAccessField(f.label))
  } else if (activeTab.value === 'other') {
    list = list.filter(f => !isContactField(f.label) && !isAccessField(f.label))
  }
  
  // Filter by Search Query
  const query = searchQuery.value.trim().toLowerCase()
  if (!query) return list
  return list.filter(field => 
    String(field.label).toLowerCase().includes(query) || 
    String(field.value).toLowerCase().includes(query)
  )
})

// Text highlighting with secure character escaping
function highlightText(text, query) {
  if (!text) return 'N/A'
  const str = String(text)
  const escaped = str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
  
  if (!query) return escaped
  const term = query.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')
  const regex = new RegExp(`(${term})`, 'gi')
  return escaped.replace(regex, '<mark class="bg-amber-100/95 text-amber-950 font-bold px-0.5 rounded-sm">$1</mark>')
}

// Clipboard copy action
async function copyValue(text, label) {
  if (!text || text === 'N/A') return
  try {
    await navigator.clipboard.writeText(text)
    copiedField.value = label
    
    ElMessage({
      message: `Copied "${label}" value to clipboard!`,
      type: 'success',
      duration: 1500,
    })

    setTimeout(() => {
      if (copiedField.value === label) {
        copiedField.value = null
      }
    }, 2000)
  } catch (err) {
    console.error('Failed to copy to clipboard:', err)
  }
}

// Dynamic contextual icon resolver to match record attributes beautifully
function getFieldMeta(label) {
  const cleanLabel = String(label || '').toLowerCase()
  
  if (cleanLabel.includes('email')) {
    return {
      icon: Message,
      bgColor: 'bg-emerald-50 text-emerald-600 border-emerald-100/55',
    }
  }
  if (cleanLabel.includes('phone') || cleanLabel.includes('contact') || cleanLabel.includes('mobile')) {
    return {
      icon: Message,
      bgColor: 'bg-teal-50 text-teal-600 border-teal-100/55',
    }
  }
  if (cleanLabel.includes('user') || cleanLabel.includes('name') || cleanLabel.includes('login')) {
    return {
      icon: User,
      bgColor: 'bg-blue-50 text-blue-600 border-blue-100/55',
    }
  }
  if (cleanLabel.includes('role') || cleanLabel.includes('permission') || cleanLabel.includes('key')) {
    return {
      icon: Key,
      bgColor: 'bg-indigo-50 text-indigo-600 border-indigo-100/55',
    }
  }
  if (cleanLabel.includes('company') || cleanLabel.includes('office') || cleanLabel.includes('group')) {
    return {
      icon: Tickets,
      bgColor: 'bg-purple-50 text-purple-600 border-purple-100/55',
    }
  }
  if (cleanLabel.includes('location') || cleanLabel.includes('address') || cleanLabel.includes('city') || cleanLabel.includes('country') || cleanLabel.includes('zip') || cleanLabel.includes('district') || cleanLabel.includes('warehouse')) {
    return {
      icon: Location,
      bgColor: 'bg-rose-50 text-rose-600 border-rose-100/55',
    }
  }
  if (cleanLabel.includes('date') || cleanLabel.includes('time') || cleanLabel.includes('created') || cleanLabel.includes('updated')) {
    return {
      icon: Calendar,
      bgColor: 'bg-amber-50 text-amber-600 border-amber-100/55',
    }
  }
  if (cleanLabel.includes('status') || cleanLabel.includes('active')) {
    return {
      icon: Timer,
      bgColor: 'bg-sky-50 text-sky-600 border-sky-100/55',
    }
  }
  
  // Default fallback
  return {
    icon: Document,
    bgColor: 'bg-slate-50 text-slate-600 border-slate-100/55',
  }
}

function humanize(value) {
  return String(value || '')
    .replace(/[-_]+/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\b\w/g, (char) => char.toUpperCase())
}

function formatDate(value) {
  if (!value) return 'N/A'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  const day = date.getDate()
  const month = date.getMonth() + 1
  const year = date.getFullYear()
  return `${day}/${month}/${year}`
}

async function loadRecord() {
  loading.value = true
  try {
    const res = await api.get(`setup-reports/${route.params.entityName}/${route.params.id}`)
    record.value = res.data
    // Reset active tab if it's disabled on the newly loaded record
    activeTab.value = 'all'
  } catch (error) {
    showApiError(error, 'Failed to load record details')
  } finally {
    loading.value = false
  }
}

async function downloadCurrentPdf() {
  pdfLoading.value = true
  try {
    const res = await api.get(`setup-reports/${route.params.entityName}/${route.params.id}/pdf`, {
      responseType: 'blob',
    })
    const fileName = getFileNameFromDisposition(
      res.headers?.['content-disposition'],
      `${route.params.entityName}-${route.params.id}.pdf`
    )
    downloadBlob(res.data, fileName)
    ElMessage.success('PDF downloaded successfully.')
  } catch (error) {
    showApiError(error, 'Failed to download PDF')
  } finally {
    pdfLoading.value = false
  }
}

onMounted(loadRecord)
watch(() => [route.params.entityName, route.params.id], loadRecord)
</script>

<style scoped>
.detail-field {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #ffffff;
  padding: 8px 12px;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.02);
}

.detail-field:hover {
  border-color: #cbd5e1;
  background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
  box-shadow: 0 4px 6px -1px rgba(15, 23, 42, 0.05), 0 2px 4px -2px rgba(15, 23, 42, 0.05);
}

/* Micro-scale interaction on icons */
.detail-field:hover .field-icon-badge {
  transform: scale(1.06);
}

/* Unique metadata look for audit fields to separate them from core model attributes */
.audit-field {
  background: #fafbfc;
  border-color: #e2e8f0;
}

.audit-field:hover {
  background: #f1f5f9;
  border-color: #cbd5e1;
}

.detail-label {
  font-size: 10px;
  line-height: 1.1;
  font-weight: 700;
  text-transform: uppercase;
  color: #64748b; /* slate-500: extremely readable */
  margin-bottom: 1.5px;
  letter-spacing: 0.05em;
}

.detail-value {
  font-size: 12.5px;
  line-height: 1.35;
  font-weight: 600;
  color: #0f172a; /* slate-900: deep rich dark color for contrast */
  word-break: break-word;
}

.field-search-input :deep(.el-input__wrapper) {
  box-shadow: 0 0 0 1px #e2e8f0 inset !important;
  border-radius: 6px;
  background-color: #fafbfc;
}
.field-search-input :deep(.el-input__wrapper):hover {
  box-shadow: 0 0 0 1px #cbd5e1 inset !important;
}
.field-search-input :deep(.el-input__wrapper).is-focus {
  box-shadow: 0 0 0 1px #3b82f6 inset !important;
  background-color: #fff;
}
</style>
