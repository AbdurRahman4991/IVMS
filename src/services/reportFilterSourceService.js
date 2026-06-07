import api from '@/plugins/axios'
import { useCompanyStore } from '@/stores/user/setup/companyStore'
import { useSupplierStore } from '@/stores/inventory/setup/supplierStore'
import { useItemStore } from '@/stores/inventory/setup/itemStore'
import { useWarehouseStore } from '@/stores/inventory/setup/warehouseStore'
import { useRackStore } from '@/stores/inventory/setup/rackStore'
import { useDepartmentStore } from '@/stores/user/setup/departmentStore'
import { useItemUnitStore } from '@/stores/inventory/setup/itemUnitStore'
import { useItemCategoryStore } from '@/stores/inventory/setup/itemCategoryStore'
import { useBrandStore } from '@/stores/inventory/setup/brandStore'
import { useItemGroupStore } from '@/stores/inventory/setup/itemGroupStore'
import { useStyleStore } from '@/stores/inventory/setup/styleStore'
import { useSizeStore } from '@/stores/inventory/setup/SizeStore'
import { useModelStore } from '@/stores/inventory/setup/modelStore'
import { useGradeStore } from '@/stores/inventory/setup/gradeStore'
import { useColorStore } from '@/stores/inventory/setup/colorStore'
import { useOriginStore } from '@/stores/inventory/setup/originStore'
import { useCurrencyStore } from '@/stores/inventory/setup/currencyStore'
import { useCostCenterStore } from '@/stores/inventory/setup/costCenterStore'
import { useProjectSegmentStore } from '@/stores/inventory/setup/projectSegmentStore'
import { useStoreRequisitionStore } from '@/stores/inventory/transaction/storeRequisitionStore'
import { usePRStore } from '@/stores/inventory/transaction/prStore'
import { usePOStore } from '@/stores/inventory/transaction/poStore'
import { useAuthStore } from '@/stores/user/auth'

export const reportFilterSources = [
  { sourceName: 'Supplier Type Store', sourceCode: 'supplier-type-list', storeName: 'useSupplierTypeStore', storeAction: 'fetchSupplierTypes', apiUrl: '/api/v1/inv-suppliers-types', valueField: 'id', labelField: 'name' },
  { sourceName: 'Supplier Store', sourceCode: 'supplier-list', storeName: 'useSupplierStore', storeAction: 'fetchSuppliers', apiUrl: '/api/v1/inv-suppliers', valueField: 'id', labelField: 'name' },
  { sourceName: 'Category Store', sourceCode: 'category-list', storeName: 'useCategoryStore', storeAction: 'fetchCategories', apiUrl: '/api/v1/item-categories', valueField: 'id', labelField: 'name' },
  { sourceName: 'Group / Item Group Store', sourceCode: 'group-list', storeName: 'useGroupStore', storeAction: 'fetchGroups', apiUrl: '/api/v1/inv-item-groups', valueField: 'id', labelField: 'name' },
  { sourceName: 'Unit Store', sourceCode: 'unit-list', storeName: 'useUnitStore', storeAction: 'fetchUnits', apiUrl: '/api/v1/inv-units', valueField: 'id', labelField: 'name' },
  { sourceName: 'Type / Style Store', sourceCode: 'type-style-list', storeName: 'useTypeStyleStore', storeAction: 'fetchTypeStyles', apiUrl: '/api/v1/inv-item-styles', valueField: 'id', labelField: 'name' },
  { sourceName: 'Size Store', sourceCode: 'size-list', storeName: 'useSizeStore', storeAction: 'fetchSizes', apiUrl: '/api/v1/inv-item-sizes', valueField: 'id', labelField: 'name' },
  { sourceName: 'Brand Store', sourceCode: 'brand-list', storeName: 'useBrandStore', storeAction: 'fetchBrands', apiUrl: '/api/v1/inv-item-brands', valueField: 'id', labelField: 'name' },
  { sourceName: 'Model Store', sourceCode: 'model-list', storeName: 'useModelStore', storeAction: 'fetchModels', apiUrl: '/api/v1/inv-item-models', valueField: 'id', labelField: 'name' },
  { sourceName: 'Grade Store', sourceCode: 'grade-list', storeName: 'useGradeStore', storeAction: 'fetchGrades', apiUrl: '/api/v1/inv-item-grades', valueField: 'id', labelField: 'name' },
  { sourceName: 'Color Store', sourceCode: 'color-list', storeName: 'useColorStore', storeAction: 'fetchColors', apiUrl: '/api/v1/inv-item-colors', valueField: 'id', labelField: 'name' },
  { sourceName: 'Origin Store', sourceCode: 'origin-list', storeName: 'useOriginStore', storeAction: 'fetchOrigins', apiUrl: '/api/v1/inv-item-origins', valueField: 'id', labelField: 'name' },
  { sourceName: 'Warehouse Store', sourceCode: 'warehouse-list', storeName: 'useWarehouseStore', storeAction: 'fetchWarehouses', apiUrl: '/api/v1/inv-warehouses', valueField: 'id', labelField: 'name' },
  { sourceName: 'Rack Store', sourceCode: 'rack-list', storeName: 'useRackStore', storeAction: 'fetchRacks', apiUrl: '/api/v1/inv-racks', valueField: 'id', labelField: 'name' },
  { sourceName: 'Batch Store', sourceCode: 'batch-list', storeName: 'useBatchStore', storeAction: 'fetchBatches', apiUrl: '/api/v1/inv-batches', valueField: 'id', labelField: 'name' },
  { sourceName: 'Department Store', sourceCode: 'department-list', storeName: 'useDepartmentStore', storeAction: 'fetchDepartments', apiUrl: '/api/v1/hrm-departments', valueField: 'id', labelField: 'name' },
  { sourceName: 'Item / Item Name Store', sourceCode: 'item-list', storeName: 'useItemStore', storeAction: 'fetchItems', apiUrl: '/api/v1/inv-items', valueField: 'id', labelField: 'name' },
  { sourceName: 'PR Doc No Store', sourceCode: 'pr-doc-no-list', storeName: 'usePurchaseRequisitionStore', storeAction: 'fetchApprovedPR', apiUrl: '/api/v1/prc-purchase-orders/approved-pr', valueField: 'id', labelField: 'refNo' },
]

const STORE_RESOLVERS = {
  useCompanyStore,
  useSupplierStore,
  useItemStore,
  useWarehouseStore,
  useRackStore,
  useDepartmentStore,
  useItemUnitStore,
  useUnitStore: useItemUnitStore,
  useItemCategoryStore,
  useCategoryStore: useItemCategoryStore,
  useBrandStore,
  useItemGroupStore,
  useGroupStore: useItemGroupStore,
  useStyleStore,
  useTypeStyleStore: useStyleStore,
  useSizeStore,
  useModelStore,
  useGradeStore,
  useColorStore,
  useOriginStore,
  useCurrencyStore,
  useCostCenterStore,
  useProjectSegmentStore,
  useProjectStore: useProjectSegmentStore,
  useStoreRequisitionStore,
  usePurchaseRequisitionStore: usePRStore,
  usePRStore,
  usePurchaseOrderStore: usePOStore,
  usePOStore,
}

const ACTION_ALIASES = {
  fetchUnits: 'fetchItemUnits',
  fetchTypeStyles: 'fetchStyles',
  fetchProjects: 'fetchProjectSegments',
  fetchApprovedPR: 'fetchApprovalPRs',
  fetchApprovedPO: 'fetchApprovalPOs',
}

const STATE_KEYS = [
  'companies',
  'suppliers',
  'supplierTypes',
  'items',
  'warehouses',
  'racks',
  'departments',
  'employees',
  'uoms',
  'items_units',
  'categories',
  'brands',
  'groups',
  'styles',
  'typeStyles',
  'sizes',
  'models',
  'grades',
  'colors',
  'origins',
  'currencies',
  'costCenters',
  'projectSegments',
  'storeRequisitions',
  'modalPRs',
  'modalPOs',
  'prs',
  'pos',
]

const SOURCE_BY_CODE = reportFilterSources.reduce((map, source) => {
  map[String(source.sourceCode).toUpperCase()] = source
  return map
}, {})

export function getReportFilterSource(codeOrSource) {
  if (!codeOrSource) return null

  if (typeof codeOrSource === 'object') {
    const code = codeOrSource.sourceCode || codeOrSource.SourceCode
    const localSource = SOURCE_BY_CODE[String(code).toUpperCase()]
    
    if (localSource) {
      // Merge: prefer backend values only if they are not null/empty
      return normalizeSource({
        ...localSource,
        ...codeOrSource,
        storeName: codeOrSource.storeName || codeOrSource.StoreName || localSource.storeName,
        storeAction: codeOrSource.storeAction || codeOrSource.StoreAction || localSource.storeAction,
        apiUrl: codeOrSource.apiUrl || codeOrSource.ApiUrl || localSource.apiUrl,
      })
    }
    return normalizeSource(codeOrSource)
  }

  const found = SOURCE_BY_CODE[String(codeOrSource).toUpperCase()]
  return found ? normalizeSource(found) : null
}

export function resolveFilterStore(source = {}) {
  const resolver = STORE_RESOLVERS[source.storeName]
  if (!resolver) return null
  const store = resolver()
  const actionName = source.storeAction
  const resolvedAction = typeof store[actionName] === 'function'
    ? actionName
    : ACTION_ALIASES[actionName]

  return {
    store,
    actionName: resolvedAction && typeof store[resolvedAction] === 'function' ? resolvedAction : null,
  }
}

export async function loadFilterOptions(source, context = {}) {
  const normalizedSource = normalizeSource(source)
  const storeOptions = await loadOptionsFromStore(normalizedSource, context).catch(() => [])

  if (storeOptions.length) {
    return toOptions(storeOptions, normalizedSource)
  }

  if (normalizedSource.apiUrl) {
    const apiOptions = await loadOptionsFromApi(normalizedSource, context)
    return toOptions(apiOptions, normalizedSource)
  }

  return []
}

export async function searchFilterOptions(source, query = '', context = {}) {
  return loadFilterOptions(source, { ...context, query, lazy: true })
}

export function resolveDefaultValue(rule) {
  const authStore = useAuthStore()
  const today = new Date()
  const yyyy = today.getFullYear()
  const mm = String(today.getMonth() + 1).padStart(2, '0')
  const dd = String(today.getDate()).padStart(2, '0')

  if (rule === 'currentCompanyId') {
    return authStore.selectedCompanyId || authStore.companyId || localStorage.getItem('selectedCompanyId') || localStorage.getItem('companyId') || ''
  }

  if (rule === 'currentUserId') {
    return authStore.user?.id || authStore.user?.userId || JSON.parse(localStorage.getItem('user') || '{}')?.id || ''
  }

  if (rule === 'today') return `${yyyy}-${mm}-${dd}`
  if (rule === 'firstDayOfMonth') return `${yyyy}-${mm}-01`
  if (rule === 'lastDayOfMonth') return `${yyyy}-${mm}-${String(new Date(yyyy, today.getMonth() + 1, 0).getDate()).padStart(2, '0')}`

  return rule ?? ''
}

function normalizeSource(source = {}) {
  if (!source) return {}
  return {
    sourceName: source.sourceName ?? source.SourceName ?? '',
    sourceCode: source.sourceCode ?? source.SourceCode ?? '',
    storeName: source.storeName ?? source.StoreName ?? '',
    storeAction: source.storeAction ?? source.StoreAction ?? '',
    apiUrl: normalizeApiUrl(source.apiUrl ?? source.ApiUrl ?? ''),
    valueField: source.valueField ?? source.ValueField ?? 'id',
    labelField: source.labelField ?? source.LabelField ?? 'name',
  }
}

function normalizeApiUrl(apiUrl) {
  return String(apiUrl || '').replace(/^\/api\/v1\/?/, '')
}

async function loadOptionsFromStore(source, context = {}) {
  const resolved = resolveFilterStore(source)
  if (!resolved?.store || !resolved.actionName) return []

  const { store, actionName } = resolved
  const previousFilters = store.filters ? { ...store.filters } : null

  if (store.filters) {
    store.filters = {
      ...store.filters,
      ...(context.query ? { SearchTerm: context.query, search: context.query } : {}),
      ...buildParentParams(context),
    }
  }

  const result = await store[actionName](context.page || 1)

  if (previousFilters) {
    store.filters = previousFilters
  }

  return extractCollection(result).length ? extractCollection(result) : extractStoreCollection(store)
}

async function loadOptionsFromApi(source, context = {}) {
  const params = {
    PageNumber: context.page || 1,
    PageSize: context.pageSize || 50,
    ...(context.query ? { SearchTerm: context.query, search: context.query } : {}),
    ...buildParentParams(context),
  }
  const res = await api.get(source.apiUrl, { params })
  return extractCollection(res)
}

function buildParentParams(context = {}) {
  if (!context.parentField || context.parentValue === '' || context.parentValue === null || context.parentValue === undefined) {
    return {}
  }

  return {
    [context.parentValueField || context.parentField]: context.parentValue,
  }
}

function extractStoreCollection(store) {
  for (const key of STATE_KEYS) {
    if (Array.isArray(store?.[key])) return store[key]
  }
  return []
}

function extractCollection(payload) {
  const data = payload?.data?.data ?? payload?.data?.Data ?? payload?.data ?? payload?.Data ?? payload
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.items)) return data.items
  if (Array.isArray(data?.Items)) return data.Items
  if (Array.isArray(payload?.items)) return payload.items
  if (Array.isArray(payload?.Items)) return payload.Items
  return []
}

function toOptions(items = [], source = {}) {
  return items.map((item) => ({
    label: readField(item, source.labelField) || readFirst(item, ['name', 'Name', 'label', 'Label', 'refNo', 'RefNo', 'transNo', 'TransNo', 'code', 'Code']) || '-',
    value: readField(item, source.valueField) ?? readFirst(item, ['id', 'Id', 'value', 'Value']),
    raw: item,
  })).filter((option) => option.value !== undefined && option.value !== null)
}

function readField(item, field) {
  if (!field) return undefined
  return field.split('.').reduce((value, key) => value?.[key], item)
}

function readFirst(item, keys = []) {
  const key = keys.find((candidate) => item?.[candidate] !== undefined && item?.[candidate] !== null && item?.[candidate] !== '')
  return key ? item[key] : undefined
}
