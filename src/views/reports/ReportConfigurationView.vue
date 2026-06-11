<template>
  <main class="report-config-page">
    <header class="page-shell">
      <div class="page-title-block">
        <div class="title-icon">
          <el-icon><Setting /></el-icon>
        </div>
        <div>
          <p class="page-kicker">Report Builder</p>
          <h1>Report Configuration</h1>
          <p class="page-subtitle">Manage stored procedure connections, filters, and output columns from one workspace.</p>
        </div>
      </div>
      <div class="header-actions">
        <el-button :icon="Refresh" :loading="store.loadingSetup" @click="loadSetup">Refresh</el-button>
        <el-button type="primary" :icon="Check" :loading="store.savingSetup" @click="saveConfiguration">Save</el-button>
      </div>
    </header>

    <el-alert v-if="error" :title="error" type="error" show-icon class="mt-3" @close="error = ''" />

    <section class="overview-strip" aria-label="Configuration overview">
      <div class="overview-item">
        <span class="overview-label">Reports</span>
        <strong>{{ store.reportConfigurations.length }}</strong>
      </div>
      <div class="overview-item success">
        <span class="overview-label">Active</span>
        <strong>{{ activeReportCount }}</strong>
      </div>
      <div class="overview-item muted">
        <span class="overview-label">Inactive</span>
        <strong>{{ inactiveReportCount }}</strong>
      </div>
      <div class="overview-item">
        <span class="overview-label">Current Filters</span>
        <strong>{{ form.parameters.length }}</strong>
      </div>
      <div class="overview-item">
        <span class="overview-label">Current Columns</span>
        <strong>{{ form.columns.length }}</strong>
      </div>
    </section>

    <div class="config-layout">
      <aside class="report-list">
        <div class="list-title">
          <div>
            <strong>Configured Reports</strong>
            <span>{{ filteredReportConfigurations.length }} shown</span>
          </div>
          <el-button type="primary" :icon="Plus" plain @click="newConfiguration">New</el-button>
        </div>

        <div class="search-wrap">
          <el-input
            v-model="searchQuery"
            placeholder="Search configurations..."
            clearable
            :prefix-icon="Search"
            class="sidebar-search"
          />
        </div>

        <el-skeleton v-if="store.loadingSetup && !store.reportConfigurations.length" :rows="5" animated />
        <div v-else-if="!filteredReportConfigurations.length" class="empty-panel">
          <el-icon><Document /></el-icon>
          <strong>No report matched</strong>
          <span>Try a different name, code, or title.</span>
        </div>

        <div v-else class="report-items-container">
          <button
            v-for="report in filteredReportConfigurations"
            :key="report.id || report.Id"
            type="button"
            class="report-list-item"
            :class="{ active: form.id === (report.id || report.Id) }"
            @click="editConfiguration(report)"
          >
            <div class="report-item-header">
              <strong>{{ report.reportTitle || report.ReportTitle || report.reportName || report.ReportName }}</strong>
              <span class="status-dot" :class="{ active: (report.isActive ?? report.IsActive ?? true) }"></span>
            </div>
            <div class="report-item-body">
              <span>{{ report.reportCode || report.ReportCode }}</span>
              <small>{{ report.storedProcedureName || report.StoredProcedureName || 'Stored procedure' }}</small>
            </div>
          </button>
        </div>
      </aside>

      <section class="config-editor">
        <div class="editor-summary">
          <div>
            <span class="summary-eyebrow">{{ form.id ? 'Editing' : 'New Configuration' }}</span>
            <h2>{{ currentReportTitle }}</h2>
            <p>{{ selectedMenuName }}<template v-if="selectedSubMenuName"> / {{ selectedSubMenuName }}</template></p>
          </div>
          <div class="summary-pills">
            <el-tag :type="form.isActive ? 'success' : 'info'" effect="light">{{ form.isActive ? 'Active' : 'Inactive' }}</el-tag>
            <el-tag v-if="form.allowExcelExport" type="success" effect="plain">Excel</el-tag>
            <el-tag v-if="form.allowPdfExport" type="danger" effect="plain">PDF</el-tag>
          </div>
        </div>

        <div class="config-tabs" role="tablist" aria-label="Report configuration steps">
          <button
            v-for="tab in configTabs"
            :key="tab.key"
            type="button"
            class="config-tab-button"
            :class="{ active: activeConfigTab === tab.key }"
            role="tab"
            :aria-selected="activeConfigTab === tab.key"
            @click="activeConfigTab = tab.key"
          >
            <span>{{ tab.step }}</span>
            <strong>{{ tab.label }}</strong>
          </button>
        </div>

        <el-form label-position="top">
          <section v-show="activeConfigTab === 'connection'" class="editor-section config-card">
            <div class="section-heading">
              <div>
                <span>Step 1</span>
                <h2>SP Connection</h2>
              </div>
              <el-tag effect="plain">{{ requiredFieldCount }}/3 required</el-tag>
            </div>
            <div class="editor-grid">
              <el-form-item label="Report Menu">
                <div class="input-with-action">
                  <el-select v-model="form.reportMenuId" clearable filterable placeholder="Select menu" @change="form.reportSubMenuId = null">
                    <el-option
                      v-for="menu in menus"
                      :key="menu.id || menu.Id"
                      :label="menu.menuName || menu.MenuName"
                      :value="menu.id || menu.Id"
                    />
                  </el-select>
                  <el-button :icon="Plus" circle @click="openMenuModal" title="Create New Menu" />
                </div>
              </el-form-item>

              <el-form-item label="Report Submenu">
                <div class="input-with-action">
                  <el-select v-model="form.reportSubMenuId" clearable filterable placeholder="Optional submenu">
                    <el-option
                      v-for="subMenu in filteredSubMenus"
                      :key="subMenu.id || subMenu.Id"
                      :label="subMenu.subMenuName || subMenu.SubMenuName"
                      :value="subMenu.id || subMenu.Id"
                    />
                  </el-select>
                  <el-button :icon="Plus" circle @click="openSubMenuModal" title="Create New Submenu" />
                </div>
              </el-form-item>

              <el-form-item label="Report Name" required>
                <el-input v-model="form.reportName" placeholder="Supplier Ledger" />
              </el-form-item>

              <el-form-item label="Report Code" required>
                <el-input v-model="form.reportCode" placeholder="SUPPLIER_LEDGER" />
              </el-form-item>

              <el-form-item label="Report Title">
                <el-input v-model="form.reportTitle" placeholder="Supplier Ledger Report" />
              </el-form-item>

              <el-form-item label="Stored Procedure Name" required>
                <el-input v-model="form.storedProcedureName" placeholder="dbo.rpt_SupplierLedger" />
              </el-form-item>

              <el-form-item label="Permission Name">
                <el-input v-model="form.permissionName" placeholder="Reports" />
              </el-form-item>

              <el-form-item label="Sort Order">
                <el-input-number v-model="form.sortOrder" class="w-full" controls-position="right" />
              </el-form-item>
            </div>

            <div class="switch-row" aria-label="Report availability and export options">
              <label class="toggle-tile">
                <span>Report Status</span>
                <el-switch v-model="form.isActive" active-text="Active" inactive-text="Inactive" />
              </label>
              <label class="toggle-tile">
                <span>Excel Export</span>
                <el-switch v-model="form.allowExcelExport" />
              </label>
              <label class="toggle-tile">
                <span>PDF Export</span>
                <el-switch v-model="form.allowPdfExport" />
              </label>
            </div>

            <el-form-item label="Description">
              <el-input v-model="form.description" type="textarea" :rows="2" placeholder="Report purpose or admin notes" />
            </el-form-item>
          </section>

          <section v-show="activeConfigTab === 'filters'" class="editor-section config-card">
            <div class="section-title">
              <div class="section-heading compact">
                <div>
                  <span>Step 2</span>
                  <h2>Filters</h2>
                </div>
              </div>
              <el-button :icon="Plus" @click="addParameter">Add Filter</el-button>
            </div>

            <div v-if="!form.parameters.length" class="empty-editor-state">
              <el-icon><Filter /></el-icon>
              <div>
                <strong>No filters yet</strong>
                <p>Add date, select, autocomplete, or hidden parameters for the stored procedure.</p>
              </div>
              <el-button type="primary" plain :icon="Plus" @click="addParameter">Add Filter</el-button>
            </div>

            <div v-else class="table-wrap">
              <table class="config-table">
                <thead>
                  <tr>
                    <th>Parameter</th>
                    <th>Input</th>
                    <th>Store/API Source</th>
                    <th>Default</th>
                    <th>Layout</th>
                    <th>Flags</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(parameter, index) in form.parameters" :key="parameter.localId">
                    <td>
                      <el-input v-model="parameter.parameterName" placeholder="@SupplierId" />
                      <el-input v-model="parameter.displayName" placeholder="Supplier" class="mt-1" />
                    </td>
                    <td>
                      <el-select v-model="parameter.inputType" class="w-full" @change="onInputTypeChange(parameter)">
                        <el-option v-for="item in inputTypes" :key="item" :label="item" :value="item" />
                      </el-select>
                      <el-select v-model="parameter.dataType" class="w-full mt-1" placeholder="Data type">
                        <el-option v-for="item in dataTypes" :key="item" :label="item" :value="item" />
                      </el-select>
                    </td>
                    <td>
                      <el-select
                        v-model="parameter.filterSourceCode"
                        class="w-full"
                        clearable
                        filterable
                        :disabled="!usesFilterSource(parameter)"
                        placeholder="Select source"
                      >
                        <el-option
                          v-for="source in filterSources"
                          :key="sourceOptionValue(source)"
                          :label="sourceOptionLabel(source)"
                          :value="sourceOptionValue(source)"
                        />
                      </el-select>
                      <el-input v-model="parameter.parentParameterName" placeholder="Parent parameter" class="mt-1" />
                      <el-input v-model="parameter.parentValueField" placeholder="Parent value field" class="mt-1" />
                    </td>
                    <td>
                      <el-select v-model="parameter.defaultValue" clearable filterable allow-create placeholder="Default rule">
                        <el-option v-for="item in defaultRules" :key="item" :label="item" :value="item" />
                      </el-select>
                    </td>
                    <td>
                      <el-select v-model="parameter.gridColumn" class="w-full">
                        <el-option label="col-3" :value="3" />
                        <el-option label="col-4" :value="4" />
                        <el-option label="col-6" :value="6" />
                        <el-option label="col-12" :value="12" />
                      </el-select>
                      <el-input-number v-model="parameter.rowNo" class="w-full mt-1" :min="1" controls-position="right" />
                    </td>
                    <td>
                      <el-checkbox v-model="parameter.isRequired">Required</el-checkbox>
                      <el-checkbox v-model="parameter.isMultiple" :disabled="!['select', 'autocomplete'].includes(parameter.inputType)">Multiple</el-checkbox>
                      <el-checkbox v-model="parameter.isActive">Active</el-checkbox>
                    </td>
                    <td class="action-cell">
                      <el-button :icon="Delete" circle text type="danger" @click="removeParameter(index)" />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section v-show="activeConfigTab === 'columns'" class="editor-section config-card">
            <div class="section-title">
              <div class="section-heading compact">
                <div>
                  <span>Step 3</span>
                  <h2>Table Columns</h2>
                </div>
              </div>
              <el-button :icon="Plus" @click="addColumn">Add Column</el-button>
            </div>

            <div v-if="!form.columns.length" class="empty-editor-state">
              <el-icon><Grid /></el-icon>
              <div>
                <strong>No output columns yet</strong>
                <p>Add the fields that should render in the dynamic report table.</p>
              </div>
              <el-button type="primary" plain :icon="Plus" @click="addColumn">Add Column</el-button>
            </div>

            <div v-else class="table-wrap">
              <table class="config-table compact">
                <thead>
                  <tr>
                    <th>Column</th>
                    <th>Display</th>
                    <th>Data Type</th>
                    <th>Width</th>
                    <th>Flags</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(column, index) in form.columns" :key="column.localId">
                    <td><el-input v-model="column.columnName" placeholder="SupplierName" /></td>
                    <td><el-input v-model="column.displayName" placeholder="Supplier Name" /></td>
                    <td>
                      <el-select v-model="column.dataType" class="w-full">
                        <el-option v-for="item in dataTypes" :key="item" :label="item" :value="item" />
                      </el-select>
                    </td>
                    <td><el-input-number v-model="column.width" class="w-full" :min="80" controls-position="right" /></td>
                    <td>
                      <el-checkbox v-model="column.isVisible">Visible</el-checkbox>
                      <el-checkbox v-model="column.showSummary">Summary</el-checkbox>
                    </td>
                    <td class="action-cell">
                      <el-button :icon="Delete" circle text type="danger" @click="removeColumn(index)" />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </el-form>
      </section>
    </div>

    <!-- Add Menu Modal -->
    <el-dialog v-model="menuModalVisible" title="Create New Report Menu" width="500px" append-to-body>
      <el-form :model="menuForm" label-position="top">
        <el-form-item label="Menu Name" required>
          <el-input v-model="menuForm.menuName" placeholder="e.g., Procurement Reports" />
        </el-form-item>
        <el-form-item label="Menu Code">
          <el-input v-model="menuForm.menuCode" placeholder="e.g., PROCUREMENT_REPORTS" />
        </el-form-item>
        <el-form-item label="Icon">
          <el-input v-model="menuForm.icon" placeholder="e.g., Document" />
        </el-form-item>
        <el-form-item label="Sort Order">
          <el-input-number v-model="menuForm.sortOrder" controls-position="right" class="w-full" />
        </el-form-item>
        <el-form-item>
          <el-checkbox v-model="menuForm.isActive">Active</el-checkbox>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="menuModalVisible = false">Cancel</el-button>
        <el-button type="primary" :loading="savingMenu" @click="saveNewMenu">Create Menu</el-button>
      </template>
    </el-dialog>

    <!-- Add Submenu Modal -->
    <el-dialog v-model="subMenuModalVisible" title="Create New Report Submenu" width="500px" append-to-body>
      <el-form :model="subMenuForm" label-position="top">
        <el-form-item label="Parent Menu" required>
          <el-select v-model="subMenuForm.reportMenuId" filterable placeholder="Select parent menu" class="w-full">
            <el-option
              v-for="menu in menus"
              :key="menu.id || menu.Id"
              :label="menu.menuName || menu.MenuName"
              :value="menu.id || menu.Id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="Submenu Name" required>
          <el-input v-model="subMenuForm.subMenuName" placeholder="e.g., Supplier Reports" />
        </el-form-item>
        <el-form-item label="Submenu Code">
          <el-input v-model="subMenuForm.subMenuCode" placeholder="e.g., SUPPLIER_REPORTS" />
        </el-form-item>
        <el-form-item label="Icon">
          <el-input v-model="subMenuForm.icon" placeholder="e.g., Folder" />
        </el-form-item>
        <el-form-item label="Sort Order">
          <el-input-number v-model="subMenuForm.sortOrder" controls-position="right" class="w-full" />
        </el-form-item>
        <el-form-item>
          <el-checkbox v-model="subMenuForm.isActive">Active</el-checkbox>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="subMenuModalVisible = false">Cancel</el-button>
        <el-button type="primary" :loading="savingSubMenu" @click="saveNewSubMenu">Create Submenu</el-button>
      </template>
    </el-dialog>
  </main>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Check, Delete, Document, Filter, Grid, Plus, Refresh, Search, Setting } from '@element-plus/icons-vue'
import { useReportStore } from '@/stores/reports/reportStore'
import { getApiErrorContext, getApiErrorMessage } from '@/utils/errorHandler'

const store = useReportStore()
const error = ref('')
const searchQuery = ref('')
const activeConfigTab = ref('connection')
const configTabs = [
  { key: 'connection', step: 'Step 1', label: 'SP Connection' },
  { key: 'filters', step: 'Step 2', label: 'Filters' },
  { key: 'columns', step: 'Step 3', label: 'Table Columns' },
]

const filteredReportConfigurations = computed(() => {
  const query = searchQuery.value.toLowerCase().trim()
  if (!query) return store.reportConfigurations
  return store.reportConfigurations.filter((report) => {
    const name = (report.reportName || report.ReportName || '').toLowerCase()
    const title = (report.reportTitle || report.ReportTitle || '').toLowerCase()
    const code = (report.reportCode || report.ReportCode || '').toLowerCase()
    return name.includes(query) || title.includes(query) || code.includes(query)
  })
})

const activeReportCount = computed(() => store.reportConfigurations.filter((report) => report.isActive ?? report.IsActive ?? true).length)
const inactiveReportCount = computed(() => Math.max(store.reportConfigurations.length - activeReportCount.value, 0))
const currentReportTitle = computed(() => form.reportTitle || form.reportName || 'Untitled report')
const selectedMenuName = computed(() => {
  const menu = menus.value.find((item) => (item.id || item.Id) === form.reportMenuId)
  return menu?.menuName || menu?.MenuName || 'No menu selected'
})
const selectedSubMenuName = computed(() => {
  const subMenu = subMenus.value.find((item) => (item.id || item.Id) === form.reportSubMenuId)
  return subMenu?.subMenuName || subMenu?.SubMenuName || ''
})
const requiredFieldCount = computed(() => [form.reportName, form.reportCode, form.storedProcedureName].filter(Boolean).length)
const inputTypes = ['hidden', 'text', 'number', 'date', 'datetime', 'date-range', 'select', 'autocomplete', 'checkbox']
const dataTypes = ['string', 'int', 'long', 'decimal', 'bool', 'date', 'datetime']
const defaultRules = ['currentCompanyId', 'currentUserId', 'today', 'firstDayOfMonth', 'lastDayOfMonth']

const emptyForm = () => ({
  id: 0,
  reportMenuId: null,
  reportSubMenuId: null,
  reportName: '',
  reportCode: '',
  reportTitle: '',
  storedProcedureName: '',
  description: '',
  permissionName: '',
  isActive: true,
  allowExcelExport: true,
  allowPdfExport: true,
  sortOrder: 0,
  parameters: [],
  columns: [],
})

const form = reactive(emptyForm())

// Menu & SubMenu Creation Dialogs
const menuModalVisible = ref(false)
const subMenuModalVisible = ref(false)
const savingMenu = ref(false)
const savingSubMenu = ref(false)

const menuForm = reactive({
  menuName: '',
  menuCode: '',
  icon: '',
  sortOrder: 0,
  isActive: true,
})

const subMenuForm = reactive({
  reportMenuId: null,
  subMenuName: '',
  subMenuCode: '',
  icon: '',
  sortOrder: 0,
  isActive: true,
})

function openMenuModal() {
  menuForm.menuName = ''
  menuForm.menuCode = ''
  menuForm.icon = 'Document'
  menuForm.sortOrder = menus.value.length + 1
  menuForm.isActive = true
  menuModalVisible.value = true
}

function openSubMenuModal() {
  subMenuForm.reportMenuId = form.reportMenuId
  subMenuForm.subMenuName = ''
  subMenuForm.subMenuCode = ''
  subMenuForm.icon = 'Folder'
  subMenuForm.sortOrder = filteredSubMenus.value.length + 1
  subMenuForm.isActive = true
  subMenuModalVisible.value = true
}

async function saveNewMenu() {
  if (!menuForm.menuName.trim()) {
    ElMessage.warning('Menu Name is required')
    return
  }
  savingMenu.value = true
  try {
    const saved = await store.createReportMenu({ ...menuForm })
    form.reportMenuId = saved.id || saved.Id || null
    menuModalVisible.value = false
    ElMessage.success('Report Menu created successfully')
  } catch (err) {
    ElMessage.error(err?.response?.data?.message || 'Failed to create Report Menu')
  } finally {
    savingMenu.value = false
  }
}

async function saveNewSubMenu() {
  if (!subMenuForm.reportMenuId) {
    ElMessage.warning('Parent Menu is required')
    return
  }
  if (!subMenuForm.subMenuName.trim()) {
    ElMessage.warning('Submenu Name is required')
    return
  }
  savingSubMenu.value = true
  try {
    const saved = await store.createReportSubMenu({ ...subMenuForm })
    form.reportSubMenuId = saved.id || saved.Id || null
    subMenuModalVisible.value = false
    ElMessage.success('Report Submenu created successfully')
  } catch (err) {
    ElMessage.error(err?.response?.data?.message || 'Failed to create Report Submenu')
  } finally {
    savingSubMenu.value = false
  }
}

const menus = computed(() => store.configurationLookups.menus || [])
const subMenus = computed(() => store.configurationLookups.subMenus || [])
const filterSources = computed(() => store.configurationLookups.filterSources || [])
const filteredSubMenus = computed(() => subMenus.value.filter((item) => (item.reportMenuId || item.ReportMenuId) === form.reportMenuId))

function readSource(source, key) {
  return source?.[key] ?? source?.[`${key[0].toUpperCase()}${key.slice(1)}`] ?? ''
}

function sourceOptionLabel(source) {
  const name = readSource(source, 'sourceName')
  const code = readSource(source, 'sourceCode')
  const store = readSource(source, 'storeName') || 'API'
  const action = readSource(source, 'storeAction')
  const value = readSource(source, 'valueField') || 'id'
  const label = readSource(source, 'labelField') || 'name'
  return `${name || code} (${code}) - ${store}${action ? `.${action}` : ''} [${value}/${label}]`
}

function sourceOptionValue(source) {
  const id = readSource(source, 'id')
  return id !== '' && id !== null && id !== undefined
    ? `id:${id}`
    : `code:${readSource(source, 'sourceCode')}`
}

function normalizeFilterSourceId(value) {
  const rawValue = String(value ?? '').startsWith('id:') ? String(value).slice(3) : value
  const numberValue = Number(rawValue)
  return Number.isInteger(numberValue) && numberValue > 0 ? numberValue : null
}

function normalizeFilterSourceValue(value) {
  if (value === null || value === undefined || value === '') return null
  const stringValue = String(value)
  if (stringValue.startsWith('id:') || stringValue.startsWith('code:')) return stringValue

  const matchingSource = filterSources.value.find((source) => {
    const id = readSource(source, 'id')
    const code = readSource(source, 'sourceCode')
    return String(id) === stringValue || String(code) === stringValue
  })

  return matchingSource ? sourceOptionValue(matchingSource) : `code:${stringValue}`
}

function normalizeFilterSourceCode(value) {
  const stringValue = String(value ?? '')
  if (!stringValue) return null
  if (stringValue.startsWith('code:')) return stringValue.slice(5)

  const id = stringValue.startsWith('id:') ? stringValue.slice(3) : stringValue
  const matchingSource = filterSources.value.find((source) => String(readSource(source, 'id')) === String(id))
  return matchingSource ? readSource(matchingSource, 'sourceCode') : null
}

function createLocalId() {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID()
  }

  return `local-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

function assignForm(data) {
  Object.assign(form, emptyForm(), {
    id: data?.id || data?.Id || 0,
    reportMenuId: data?.reportMenuId ?? data?.ReportMenuId ?? null,
    reportSubMenuId: data?.reportSubMenuId ?? data?.ReportSubMenuId ?? null,
    reportName: data?.reportName ?? data?.ReportName ?? '',
    reportCode: data?.reportCode ?? data?.ReportCode ?? '',
    reportTitle: data?.reportTitle ?? data?.ReportTitle ?? '',
    storedProcedureName: data?.storedProcedureName ?? data?.StoredProcedureName ?? '',
    description: data?.description ?? data?.Description ?? '',
    permissionName: data?.permissionName ?? data?.PermissionName ?? '',
    isActive: data?.isActive ?? data?.IsActive ?? true,
    allowExcelExport: data?.allowExcelExport ?? data?.AllowExcelExport ?? true,
    allowPdfExport: data?.allowPdfExport ?? data?.AllowPdfExport ?? true,
    sortOrder: data?.sortOrder ?? data?.SortOrder ?? 0,
    parameters: (data?.parameters || data?.Parameters || []).map(normalizeParameter),
    columns: (data?.columns || data?.Columns || []).map(normalizeColumn),
  })
}

function normalizeParameter(item = {}) {
  const rawFilterSource = item.reportFilterSourceId ?? item.ReportFilterSourceId ?? item.filterSource?.id ?? item.FilterSource?.Id ?? item.filterSourceCode ?? item.FilterSourceCode ?? item.filterSource?.sourceCode ?? item.FilterSource?.SourceCode ?? null

  return {
    localId: createLocalId(),
    id: item.id || item.Id || 0,
    filterSourceCode: normalizeFilterSourceValue(rawFilterSource),
    parameterName: item.parameterName ?? item.ParameterName ?? '',
    displayName: item.displayName ?? item.DisplayName ?? '',
    inputType: item.inputType ?? item.InputType ?? 'text',
    dataType: item.dataType ?? item.DataType ?? 'string',
    defaultValue: item.defaultValue ?? item.DefaultValue ?? '',
    isRequired: item.isRequired ?? item.IsRequired ?? false,
    isMultiple: item.isMultiple ?? item.IsMultiple ?? false,
    parentParameterName: item.parentParameterName ?? item.ParentParameterName ?? '',
    parentValueField: item.parentValueField ?? item.ParentValueField ?? '',
    gridColumn: item.gridColumn ?? item.GridColumn ?? 3,
    sectionName: item.sectionName ?? item.SectionName ?? '',
    rowNo: item.rowNo ?? item.RowNo ?? 1,
    sortOrder: item.sortOrder ?? item.SortOrder ?? 0,
    isActive: item.isActive ?? item.IsActive ?? true,
  }
}

function normalizeColumn(item = {}) {
  return {
    localId: createLocalId(),
    id: item.id || item.Id || 0,
    columnName: item.columnName ?? item.ColumnName ?? '',
    displayName: item.displayName ?? item.DisplayName ?? '',
    dataType: item.dataType ?? item.DataType ?? 'string',
    format: item.format ?? item.Format ?? '',
    width: item.width ?? item.Width ?? 150,
    sortOrder: item.sortOrder ?? item.SortOrder ?? 0,
    isVisible: item.isVisible ?? item.IsVisible ?? true,
    isSortable: item.isSortable ?? item.IsSortable ?? true,
    isResizable: item.isResizable ?? item.IsResizable ?? true,
    showSummary: item.showSummary ?? item.ShowSummary ?? false,
    summaryType: item.summaryType ?? item.SummaryType ?? '',
  }
}

function newConfiguration() {
  assignForm(emptyForm())
}

function getReportDiagnostic(report = {}) {
  return {
    id: report?.id || report?.Id || report,
    code: report?.reportCode || report?.ReportCode || '',
    title: report?.reportTitle || report?.ReportTitle || report?.reportName || report?.ReportName || '',
    storedProcedure: report?.storedProcedureName || report?.StoredProcedureName || '',
  }
}

async function editConfiguration(report) {
  const diagnostic = getReportDiagnostic(report)
  try {
    const data = await store.fetchReportConfigurationById(diagnostic.id)
    assignForm(data)
  } catch (err) {
    const backendMessage = getApiErrorMessage(err, 'Configuration load failed')
    const context = getApiErrorContext(err)
    const detailPrefix = [
      diagnostic.title || diagnostic.code ? `Report: ${diagnostic.title || diagnostic.code}` : '',
      diagnostic.code ? `Code: ${diagnostic.code}` : '',
      diagnostic.storedProcedure ? `SP: ${diagnostic.storedProcedure}` : '',
      context.status ? `HTTP ${context.status}` : '',
    ].filter(Boolean).join(' | ')
    const message = detailPrefix ? `${detailPrefix}\n${backendMessage}` : backendMessage

    error.value = message
    console.error('[Report Configuration Load Failed]', {
      report: diagnostic,
      request: context,
      backendMessage,
    })
    ElMessage.error(backendMessage.split('\n')[0] || 'Configuration load failed')
  }
}

function addParameter() {
  form.parameters.push(normalizeParameter({ sortOrder: form.parameters.length + 1 }))
}

function removeParameter(index) {
  form.parameters.splice(index, 1)
}

function addColumn() {
  form.columns.push(normalizeColumn({ sortOrder: form.columns.length + 1 }))
}

function removeColumn(index) {
  form.columns.splice(index, 1)
}

function usesFilterSource(parameter) {
  return ['select', 'autocomplete'].includes(parameter.inputType)
}

function onInputTypeChange(parameter) {
  if (!usesFilterSource(parameter)) {
    parameter.filterSourceCode = null
    parameter.isMultiple = false
  }
  if (parameter.inputType === 'checkbox') parameter.dataType = 'bool'
}

function buildPayload() {
  return {
    ...form,
    parameters: form.parameters.map((item, index) => ({
      ...item,
      reportFilterSourceId: normalizeFilterSourceId(item.filterSourceCode),
      filterSourceCode: normalizeFilterSourceCode(item.filterSourceCode),
      sortOrder: index + 1,
    })),
    columns: form.columns.map((item, index) => ({ ...item, sortOrder: index + 1 })),
  }
}

async function saveConfiguration() {
  error.value = ''
  if (!form.reportName || !form.reportCode || !form.storedProcedureName) {
    error.value = 'Report name, report code, and stored procedure name are required'
    return
  }

  try {
    const saved = await store.saveReportConfiguration(buildPayload())
    assignForm(saved)
    ElMessage.success('Report configuration saved')
  } catch (err) {
    error.value = getApiErrorMessage(err, 'Report configuration save failed')
  }
}

async function loadSetup() {
  error.value = ''
  await Promise.all([
    store.fetchReportConfigurationLookups(),
    store.fetchReportConfigurations(),
  ]).catch((err) => {
    error.value = getApiErrorMessage(err, 'Report setup load failed')
  })
}

onMounted(loadSetup)
</script>

<style scoped>
.report-config-page {
  width: min(100%, 1680px);
  margin: 0 auto;
  padding: 20px;
  background: #f6f8fb;
  min-height: 100vh;
  color: #172033;
}

.page-shell {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 18px;
  margin-bottom: 16px;
  padding: 18px 20px;
  background: #ffffff;
  border: 1px solid #dfe7f1;
  border-radius: 8px;
  box-shadow: 0 10px 28px rgba(15, 23, 42, 0.06);
}

.page-title-block {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
}

.title-icon {
  display: grid;
  flex: 0 0 46px;
  width: 46px;
  height: 46px;
  place-items: center;
  border-radius: 8px;
  background: #1d4ed8;
  color: #ffffff;
  font-size: 22px;
}

.page-kicker {
  margin: 0 0 4px;
  color: #2563eb;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

h1 {
  margin: 0;
  color: #111827;
  font-size: 25px;
  font-weight: 800;
  letter-spacing: 0;
  line-height: 1.2;
}

.page-subtitle {
  margin: 6px 0 0;
  color: #64748b;
  font-size: 13px;
}

.header-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: flex-end;
}

.header-actions :deep(.el-button) {
  border-radius: 7px;
  font-weight: 600;
}

.header-actions :deep(.el-button--primary) {
  background: #1d4ed8;
  border-color: #1d4ed8;
  box-shadow: 0 8px 18px rgba(29, 78, 216, 0.18);
}

.overview-strip {
  display: grid;
  grid-template-columns: repeat(5, minmax(120px, 1fr));
  gap: 10px;
  margin-bottom: 16px;
}

.overview-item {
  padding: 13px 14px;
  background: #ffffff;
  border: 1px solid #dfe7f1;
  border-radius: 8px;
  box-shadow: 0 8px 20px rgba(15, 23, 42, 0.04);
}

.overview-item strong {
  display: block;
  margin-top: 2px;
  color: #0f172a;
  font-size: 24px;
  line-height: 1;
}

.overview-label {
  display: block;
  color: #64748b;
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.overview-item.success {
  border-color: #bbf7d0;
  background: #f0fdf4;
}

.overview-item.success strong {
  color: #15803d;
}

.overview-item.muted strong {
  color: #64748b;
}

.config-layout {
  display: grid;
  grid-template-columns: 330px minmax(0, 1fr);
  gap: 16px;
  align-items: start;
}

.report-list {
  position: sticky;
  top: 16px;
  background: #ffffff;
  border: 1px solid #dfe7f1;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 10px 28px rgba(15, 23, 42, 0.05);
}

.list-title {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 14px;
}

.list-title strong {
  display: block;
  font-size: 14px;
  color: #1f2937;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.list-title span {
  display: block;
  margin-top: 2px;
  color: #94a3b8;
  font-size: 12px;
}

.search-wrap {
  margin-bottom: 16px;
}

.sidebar-search :deep(.el-input__wrapper) {
  border-radius: 8px;
  box-shadow: none;
  border: 1px solid #dbe3ee;
}

.report-items-container {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: calc(100vh - 302px);
  overflow-y: auto;
  padding-right: 4px;
}

.report-items-container::-webkit-scrollbar {
  width: 4px;
}
.report-items-container::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 4px;
}

.report-list-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  padding: 12px;
  border: 1px solid #e5edf6;
  border-radius: 8px;
  background: #ffffff;
  color: #1f2937;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s, box-shadow 0.2s;
  position: relative;
  overflow: hidden;
}

.report-list-item:hover {
  border-color: #bfdbfe;
  background: #f8fbff;
}

.report-list-item.active {
  border-color: #2563eb;
  background: #eff6ff;
  box-shadow: 0 8px 18px rgba(37, 99, 235, 0.1);
}

.report-list-item.active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 4px;
  background: #2563eb;
}

.report-item-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.report-item-header strong {
  font-size: 14px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.3;
}

.report-list-item.active .report-item-header strong {
  color: #1d4ed8;
}

.status-dot {
  flex: 0 0 9px;
  width: 9px;
  height: 9px;
  margin-top: 4px;
  border-radius: 999px;
  background: #94a3b8;
}

.status-dot.active {
  background: #22c55e;
  box-shadow: 0 0 0 3px #dcfce7;
}

.report-item-body {
  display: grid;
  gap: 3px;
  font-size: 11px;
}

.report-item-body span {
  width: fit-content;
  max-width: 100%;
  padding: 3px 7px;
  border-radius: 6px;
  background: #f1f5f9;
  color: #475569;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  overflow: hidden;
  text-overflow: ellipsis;
}

.report-item-body small {
  color: #94a3b8;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.config-editor {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.editor-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 16px 18px;
  background: #ffffff;
  border: 1px solid #dfe7f1;
  border-radius: 8px;
  box-shadow: 0 10px 28px rgba(15, 23, 42, 0.05);
}

.editor-summary h2 {
  margin: 2px 0 4px;
  color: #0f172a;
  font-size: 20px;
  font-weight: 800;
}

.editor-summary p {
  margin: 0;
  color: #64748b;
  font-size: 13px;
}

.summary-eyebrow {
  color: #2563eb;
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.summary-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: flex-end;
}

.config-tabs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  padding: 6px;
  background: #e8eef7;
  border: 1px solid #d4deec;
  border-radius: 8px;
}

.config-tab-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-width: 0;
  min-height: 42px;
  padding: 8px 10px;
  border: 1px solid transparent;
  border-radius: 6px;
  background: transparent;
  color: #475569;
  cursor: pointer;
  transition: background 0.16s ease, border-color 0.16s ease, color 0.16s ease, box-shadow 0.16s ease;
}

.config-tab-button span {
  flex: 0 0 auto;
  color: #64748b;
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
}

.config-tab-button strong {
  min-width: 0;
  overflow: hidden;
  color: inherit;
  font-size: 13px;
  font-weight: 800;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.config-tab-button:hover,
.config-tab-button.active {
  background: #ffffff;
  border-color: #c7d5ea;
  color: #1d4ed8;
  box-shadow: 0 8px 18px rgba(15, 23, 42, 0.08);
}

.config-tab-button.active span {
  color: #1d4ed8;
}

.config-card {
  background: #ffffff;
  border: 1px solid #dfe7f1;
  border-radius: 8px;
  padding: 18px;
  box-shadow: 0 10px 28px rgba(15, 23, 42, 0.05);
}

.section-heading,
.section-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 14px;
  margin-bottom: 16px;
}

.section-heading.compact {
  margin-bottom: 0;
}

.section-heading span {
  display: block;
  margin-bottom: 3px;
  color: #2563eb;
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.config-card h2 {
  margin: 0;
  font-size: 17px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.2;
}

.editor-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px 16px;
}

.switch-row {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  margin: 16px 0;
}

.toggle-tile {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 46px;
  padding: 10px 12px;
  background: #f8fafc;
  border: 1px solid #e5edf6;
  border-radius: 8px;
}

.toggle-tile span {
  color: #334155;
  font-size: 13px;
  font-weight: 700;
}

.table-wrap {
  overflow-x: auto;
  border: 1px solid #dfe7f1;
  border-radius: 8px;
  margin-top: 14px;
}

.config-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.config-table th {
  background: #f1f5f9;
  color: #475569;
  font-weight: 800;
  text-align: left;
  padding: 11px 12px;
  border-bottom: 1px solid #dfe7f1;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  white-space: nowrap;
}

.config-table td {
  padding: 10px 12px;
  border-bottom: 1px solid #edf2f7;
  background: #ffffff;
  vertical-align: top;
}

.config-table tr:last-child td {
  border-bottom: none;
}

.config-table tr:hover td {
  background: #fbfdff;
}

.input-with-action {
  display: flex;
  gap: 8px;
  width: 100%;
}

.input-with-action :deep(.el-select) {
  flex: 1;
}

.input-with-action :deep(.el-button) {
  flex: 0 0 32px;
}

.input-with-action :deep(.el-button:hover) {
  background: #2563eb;
  color: #ffffff;
  border-color: #2563eb;
}

.action-cell {
  width: 48px;
  text-align: center;
}

.mt-1 {
  margin-top: 6px;
}

.mt-3 {
  margin-top: 16px;
}

:deep(.el-form-item__label) {
  font-weight: 700;
  color: #475569;
  padding-bottom: 4px !important;
  line-height: 1.2;
}

:deep(.el-input__wrapper),
:deep(.el-select .el-input__wrapper),
:deep(.el-textarea__inner) {
  border-radius: 7px;
  box-shadow: none;
  border: 1px solid #dbe3ee;
}

:deep(.el-input__wrapper:hover),
:deep(.el-select .el-input__wrapper:hover),
:deep(.el-textarea__inner:hover) {
  border-color: #bfdbfe;
}

:deep(.el-input__wrapper.is-focus),
:deep(.el-select .el-input__wrapper.is-focus),
:deep(.el-textarea__inner:focus) {
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
}

.empty-panel,
.empty-editor-state {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 18px;
  background: #f8fafc;
  border: 1px dashed #cbd5e1;
  border-radius: 8px;
  color: #64748b;
}

.empty-panel {
  flex-direction: column;
  justify-content: center;
  min-height: 190px;
  text-align: center;
}

.empty-panel .el-icon,
.empty-editor-state .el-icon {
  color: #2563eb;
  font-size: 28px;
}

.empty-panel strong,
.empty-editor-state strong {
  color: #1f2937;
}

.empty-panel span,
.empty-editor-state p {
  margin: 0;
  color: #64748b;
  font-size: 13px;
}

.empty-editor-state > div {
  flex: 1;
  min-width: 0;
}

:deep(.el-dialog) {
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 18px 44px rgba(15, 23, 42, 0.18);
}

:deep(.el-dialog__header) {
  background: #f8fafc;
  padding: 18px 24px;
  border-bottom: 1px solid #dfe7f1;
  margin-right: 0;
}

:deep(.el-dialog__title) {
  font-size: 16px;
  font-weight: 700;
  color: #0f172a;
}

:deep(.el-dialog__body) {
  padding: 24px;
}

:deep(.el-dialog__footer) {
  border-top: 1px solid #dfe7f1;
  padding: 14px 24px;
  background: #f8fafc;
}

@media (max-width: 1440px) {
  .overview-strip {
    grid-template-columns: repeat(3, minmax(120px, 1fr));
  }
}

@media (max-width: 1280px) {
  .editor-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 1024px) {
  .config-layout {
    grid-template-columns: 1fr;
  }

  .report-list {
    position: static;
    margin-bottom: 16px;
  }

  .report-items-container {
    max-height: 360px;
  }
}

@media (max-width: 640px) {
  .report-config-page {
    padding: 12px;
  }

  .page-shell,
  .editor-summary,
  .section-title,
  .section-heading {
    flex-direction: column;
    align-items: flex-start;
  }

  .page-title-block {
    align-items: flex-start;
  }

  .header-actions,
  .header-actions :deep(.el-button),
  .summary-pills {
    width: 100%;
  }

  .header-actions :deep(.el-button) {
    justify-content: center;
  }

  .overview-strip,
  .switch-row,
  .config-tabs {
    grid-template-columns: 1fr;
  }

  .config-tab-button {
    justify-content: flex-start;
  }

  .editor-grid {
    grid-template-columns: 1fr;
  }

  .empty-editor-state {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
