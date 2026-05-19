<template>
  <main class="report-config-page">
    <div class="page-header">
      <div>
        <p class="page-kicker">Reports</p>
        <h1>Report Configuration</h1>
      </div>
      <div class="header-actions">
        <el-button :icon="Refresh" :loading="store.loadingSetup" @click="loadSetup">Refresh</el-button>
        <el-button type="primary" :icon="Check" :loading="store.savingSetup" @click="saveConfiguration">Save Configuration</el-button>
      </div>
    </div>

    <el-alert v-if="error" :title="error" type="error" show-icon class="mt-3" @close="error = ''" />

    <div class="config-layout">
      <aside class="report-list">
        <div class="list-title">
          <strong>Configured Reports</strong>
          <el-button text type="primary" @click="newConfiguration">New</el-button>
        </div>

        <el-skeleton v-if="store.loadingSetup && !store.reportConfigurations.length" :rows="5" animated />
        <el-empty v-else-if="!store.reportConfigurations.length" description="No report configured" />

        <button
          v-for="report in store.reportConfigurations"
          v-else
          :key="report.id || report.Id"
          type="button"
          class="report-list-item"
          :class="{ active: form.id === (report.id || report.Id) }"
          @click="editConfiguration(report.id || report.Id)"
        >
          <strong>{{ report.reportTitle || report.ReportTitle || report.reportName || report.ReportName }}</strong>
          <span>{{ report.reportCode || report.ReportCode }}</span>
        </button>
      </aside>

      <section class="config-editor">
        <el-form label-position="top">
          <section class="editor-section">
            <h2>SP Connection</h2>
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

            <div class="switch-row">
              <el-switch v-model="form.isActive" active-text="Active" />
              <el-switch v-model="form.allowExcelExport" active-text="Excel Export" />
              <el-switch v-model="form.allowPdfExport" active-text="PDF Export" />
            </div>

            <el-form-item label="Description">
              <el-input v-model="form.description" type="textarea" :rows="2" placeholder="Report purpose or admin notes" />
            </el-form-item>
          </section>

          <section class="editor-section">
            <div class="section-title">
              <h2>Filters</h2>
              <el-button :icon="Plus" @click="addParameter">Add Filter</el-button>
            </div>

            <div class="table-wrap">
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
                        v-model="parameter.reportFilterSourceId"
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

          <section class="editor-section">
            <div class="section-title">
              <h2>Table Columns</h2>
              <el-button :icon="Plus" @click="addColumn">Add Column</el-button>
            </div>

            <div class="table-wrap">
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
import { Check, Delete, Plus, Refresh } from '@element-plus/icons-vue'
import { useReportStore } from '@/stores/reports/reportStore'

const store = useReportStore()
const error = ref('')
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
  return `${name} (${code}) - ${store}${action ? `.${action}` : ''} [${value}/${label}]`
}

function sourceOptionValue(source) {
  return readSource(source, 'id') || readSource(source, 'sourceCode')
}

function normalizeFilterSourceId(value) {
  const numberValue = Number(value)
  return Number.isInteger(numberValue) && numberValue > 0 ? numberValue : null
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
  return {
    localId: crypto.randomUUID(),
    id: item.id || item.Id || 0,
    reportFilterSourceId: item.reportFilterSourceId ?? item.ReportFilterSourceId ?? null,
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
    localId: crypto.randomUUID(),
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

async function editConfiguration(id) {
  try {
    const data = await store.fetchReportConfigurationById(id)
    assignForm(data)
  } catch (err) {
    ElMessage.error(err?.response?.data?.message || 'Configuration load failed')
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
    parameter.reportFilterSourceId = null
    parameter.isMultiple = false
  }
  if (parameter.inputType === 'checkbox') parameter.dataType = 'bool'
}

function buildPayload() {
  return {
    ...form,
    parameters: form.parameters.map((item, index) => ({
      ...item,
      reportFilterSourceId: normalizeFilterSourceId(item.reportFilterSourceId),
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
    error.value = err?.response?.data?.message || 'Report configuration save failed'
  }
}

async function loadSetup() {
  error.value = ''
  await Promise.all([
    store.fetchReportConfigurationLookups(),
    store.fetchReportConfigurations(),
  ]).catch((err) => {
    error.value = err?.response?.data?.message || 'Report setup load failed'
  })
}

onMounted(loadSetup)
</script>

<style scoped>
.report-config-page {
  width: min(100%, 1500px);
  margin: 0 auto;
  padding: 16px;
}

.page-header,
.section-title,
.list-title,
.header-actions,
.switch-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.page-header,
.section-title,
.list-title {
  justify-content: space-between;
}

.page-header {
  padding-bottom: 12px;
  border-bottom: 1px solid #e2e8f0;
}

.page-kicker {
  margin: 0 0 3px;
  color: #64748b;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
}

h1,
h2 {
  margin: 0;
  color: #0f172a;
}

h1 {
  font-size: 24px;
}

h2 {
  font-size: 16px;
}

.config-layout {
  display: grid;
  grid-template-columns: 280px minmax(0, 1fr);
  gap: 16px;
  margin-top: 16px;
}

.report-list {
  border-right: 1px solid #e2e8f0;
  padding-right: 12px;
}

.report-list-item {
  display: grid;
  gap: 3px;
  width: 100%;
  margin-top: 8px;
  padding: 9px 10px;
  border: 1px solid #dbe3ef;
  border-radius: 6px;
  background: #fff;
  color: #0f172a;
  text-align: left;
}

.report-list-item.active,
.report-list-item:hover {
  border-color: #2563eb;
  color: #1d4ed8;
}

.report-list-item span {
  color: #64748b;
  font-size: 12px;
}

.config-editor,
.editor-section {
  min-width: 0;
}

.editor-section {
  padding-bottom: 18px;
  margin-bottom: 18px;
  border-bottom: 1px solid #e2e8f0;
}

.editor-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-top: 12px;
}

.switch-row {
  flex-wrap: wrap;
  margin: 4px 0 12px;
}

.table-wrap {
  overflow-x: auto;
  margin-top: 10px;
}

.config-table {
  width: 100%;
  min-width: 1050px;
  border-collapse: collapse;
}

.config-table.compact {
  min-width: 850px;
}

.config-table th,
.config-table td {
  padding: 8px;
  border: 1px solid #e2e8f0;
  vertical-align: top;
}

.config-table th {
  background: #f8fafc;
  color: #334155;
  font-size: 12px;
  text-align: left;
}

.action-cell {
  width: 48px;
  text-align: center;
}

.mt-1 {
  margin-top: 4px;
}

.mt-3 {
  margin-top: 12px;
}

:deep(.el-select),
:deep(.el-input-number) {
  width: 100%;
}

@media (max-width: 1180px) {
  .config-layout {
    grid-template-columns: 1fr;
  }

  .report-list {
    border-right: 0;
    border-bottom: 1px solid #e2e8f0;
    padding-right: 0;
    padding-bottom: 12px;
  }

  .editor-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .page-header,
  .header-actions {
    align-items: stretch;
    flex-direction: column;
  }

  .editor-grid {
    grid-template-columns: 1fr;
  }
}

.input-with-action {
  display: flex;
  gap: 8px;
  width: 100%;
}

.input-with-action :deep(.el-select) {
  flex: 1;
}
</style>
