<template>
  <div class="mob pr-list !p-1">
    <!-- Header: Title and Actions -->
    <div class="flex justify-between items-center mb-1">
      <h2 class="text-lg font-bold text-gray-700 leading-none">Procurement Item Document Detail Report</h2>
      <div class="flex gap-2">
      </div>
    </div>

    <!-- Filters Box -->
    <div class="bg-white px-2 py-0.5 border border-gray-200 rounded shadow-sm mb-1">
      <el-form :inline="true" :model="filters" size="small" class="pr-filter-form flex flex-wrap items-center gap-x-1 gap-y-0 !mb-0">
        <el-form-item label="From" class="!mb-0">
          <el-date-picker
            v-model="filters.fromDate"
            type="date"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            placeholder="From Date"
            clearable
            class="!w-32"
          />
        </el-form-item>

        <el-form-item label="To" class="!mb-0">
          <el-date-picker
            v-model="filters.toDate"
            type="date"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            placeholder="To Date"
            clearable
            class="!w-32"
          />
        </el-form-item>

        <el-form-item label="Doc Types" class="!mb-0">
          <el-select v-model="filters.documentTypes" multiple collapse-tags placeholder="Doc Types" class="!w-40">
            <el-option label="ALL" value="ALL" />
            <el-option label="PR" value="PR" />
            <el-option label="PO" value="PO" />
            <el-option label="MR" value="MR" />
            <el-option label="QC" value="QC" />
            <el-option label="SR" value="SR" />
            <el-option label="ISSUE" value="ISSUE" />
          </el-select>
        </el-form-item>

        <el-form-item label="Ref No" class="!mb-0">
          <el-input v-model="filters.documentRefNo" placeholder="Ref No" clearable class="!w-28" />
        </el-form-item>

        <el-form-item label="Items" class="!mb-0">
          <el-select
            v-model="filters.itemIds"
            multiple
            collapse-tags
            placeholder="Select Items"
            clearable
            filterable
            remote
            reserve-keyword
            class="!w-48"
            :loading="itemStore?.loading"
            :remote-method="handleItemSearch"
            @visible-change="handleItemDropdownVisible"
          >
            <el-option
              v-for="item in itemOptions"
              :key="item.id"
              :label="item.name + (item.code ? ` (${item.code})` : '')"
              :value="item.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="Supplier" class="!mb-0">
          <el-select
            v-model="filters.supplierId"
            placeholder="Select Supplier"
            clearable
            filterable
            remote
            reserve-keyword
            class="!w-36"
            :loading="supplierStore?.loading"
            :remote-method="handleSupplierSearch"
            @visible-change="handleSupplierDropdownVisible"
          >
            <el-option
              v-for="sup in supplierOptions"
              :key="sup.id"
              :label="sup.name"
              :value="sup.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="Department" class="!mb-0">
          <el-select
            v-model="filters.departmentId"
            placeholder="Select Department"
            clearable
            filterable
            remote
            reserve-keyword
            class="!w-40"
            :loading="departmentStore?.loading"
            :remote-method="handleDepartmentSearch"
            @visible-change="handleDepartmentDropdownVisible"
          >
            <el-option
              v-for="department in departmentOptions"
              :key="department.id"
              :label="department.name"
              :value="department.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="Status" class="!mb-0">
          <el-select v-model="filters.documentStatus" placeholder="Status" clearable class="!w-28">
            <el-option label="All" value="All" />
            <el-option label="Initial" value="Initial" />
            <el-option label="InProgress" value="InProgress" />
            <el-option label="Completed" value="Completed" />
          </el-select>
        </el-form-item>

        <el-form-item label="Approval" class="!mb-0">
          <el-select v-model="filters.approvalStatus" placeholder="Approval" clearable class="!w-28">
            <el-option label="All" value="All" />
            <el-option label="Pending" value="Pending" />
            <el-option label="Approved" value="Approved" />
            <el-option label="Rejected" value="Rejected" />
          </el-select>
        </el-form-item>

        <el-form-item label="Search" class="!mb-0">
          <el-input v-model="filters.searchText" placeholder="Search term" clearable class="!w-32" />
        </el-form-item>

        <el-form-item class="!mb-0">
          <div class="flex gap-1">
            <el-tooltip content="Clear All Filters" placement="top">
              <el-button class="!bg-[var(--reset-btn-bg)] !text-[var(--reset-btn-color)] !border-none hover:opacity-90 font-bold px-4" @click="resetFilters">Reset</el-button>
            </el-tooltip>
            <el-button type="primary" @click="fetchReportData(true)" :loading="loading" class="font-bold px-4">Search</el-button>
          </div>
        </el-form-item>
      </el-form>
    </div>

    <!-- Summary -->
    <div v-if="summary" class="grid grid-cols-4 gap-2 mb-2">
      <div class="bg-white p-2 border border-gray-200 rounded shadow-sm text-center">
        <div class="text-gray-500 text-xs font-bold uppercase">Total Documents</div>
        <div class="text-xl font-extrabold text-blue-700">{{ summary.totalDocumentCount }}</div>
      </div>
      <div class="bg-white p-2 border border-gray-200 rounded shadow-sm text-center">
        <div class="text-gray-500 text-xs font-bold uppercase">Total Items</div>
        <div class="text-xl font-extrabold text-orange-600">{{ summary.totalUniqueItemCount }}</div>
      </div>
      <div class="bg-white p-2 border border-gray-200 rounded shadow-sm text-center">
        <div class="text-gray-500 text-xs font-bold uppercase">Total Lines</div>
        <div class="text-xl font-extrabold text-green-700">{{ summary.totalItemLineCount }}</div>
      </div>
      <div class="bg-white p-2 border border-gray-200 rounded shadow-sm text-center">
        <div class="text-gray-500 text-xs font-bold uppercase">Total Amount</div>
        <div class="text-xl font-extrabold text-purple-700">{{ summary.totalAmount?.toLocaleString() || '0' }}</div>
      </div>
    </div>

    <div v-loading="loading" class="list-loading-wrap max-h-[600px] overflow-y-auto overflow-x-auto border border-gray-300 rounded shadow-sm bg-white">
      <table class="min-w-full border-collapse text-xs">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] sticky top-0 z-10">
          <tr>
            <th class="th w-[50px] text-center">SL</th>
            <th class="th w-[80px]">Type</th>
            <th class="th w-[130px]">Ref No</th>
            <th class="th w-[100px]">Date</th>
            <th class="th w-[100px]">Item Code</th>
            <th class="th min-w-[150px]">Item Name</th>
            <th class="th w-[60px] text-center">Unit</th>
            <th class="th w-[80px] text-right">Qty</th>
            <th class="th w-[80px] text-right">Rate</th>
            <th class="th w-[100px] text-right">Amount</th>
            <th class="th min-w-[120px]">Supplier</th>
            <th class="th min-w-[120px]">Department</th>
            <th class="th w-[90px] text-center">Status</th>
            <th class="th w-[90px] text-center">Approval</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, index) in details" :key="index" class="hover:bg-gray-50 border-b border-gray-200">
            <td class="td text-center">
              {{ (pagination.pageNumber - 1) * pagination.pageSize + index + 1 }}
            </td>
            <td class="td font-bold">{{ row.documentType }}</td>
            <td class="td text-blue-600 font-bold">{{ row.documentRefNo }}</td>
            <td class="td">{{ formatDate(row.documentDate) }}</td>
            <td class="td">{{ row.itemCode }}</td>
            <td class="td">{{ row.itemName }}</td>
            <td class="td text-center">{{ row.unitName }}</td>
            <td class="td text-right font-bold">{{ row.quantity }}</td>
            <td class="td text-right">{{ row.rate }}</td>
            <td class="td text-right font-bold">{{ row.amount?.toLocaleString() }}</td>
            <td class="td uppercase">{{ row.supplierName || 'N/A' }}</td>
            <td class="td uppercase">{{ row.departmentName || 'N/A' }}</td>
            <td class="td text-center">
              <span :class="getStatusClass(row.documentStatus)" class="px-2 py-0.5 rounded text-[10px] font-bold uppercase">
                {{ row.documentStatus || 'Open' }}
              </span>
            </td>
            <td class="td text-center">
              <span :class="getApprovalClass(row.approvalStatus)" class="px-2 py-0.5 rounded text-[10px] font-bold uppercase">
                {{ row.approvalStatus || 'Pending' }}
              </span>
            </td>
          </tr>
          <tr v-if="!loading && details.length === 0">
            <td colspan="14" class="td text-center text-gray-400 py-10 bg-gray-50">No records found.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="pagination.totalRecords > 0" class="mt-4 flex justify-between items-center gap-3 flex-wrap">
      <div class="text-xs font-semibold text-slate-500">
        Showing
        <span class="text-slate-700">{{ pageRange.start }}</span>
        -
        <span class="text-slate-700">{{ pageRange.end }}</span>
        of
        <span class="text-slate-700">{{ pagination.totalRecords }}</span>
      </div>
      <el-pagination
        v-model:current-page="pagination.pageNumber"
        v-model:page-size="pagination.pageSize"
        :page-sizes="[10, 50, 100, 500]"
        layout="total, sizes, prev, pager, next"
        :total="pagination.totalRecords"
        :pager-count="isMobile ? 5 : 7"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        background
      />
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed, onBeforeUnmount } from 'vue';
import { ElMessage } from 'element-plus';
import dayjs from 'dayjs';
import procurementReportService from '@/services/procurementReportService';
import { useItemStore } from '@/stores/inventory/setup/itemStore';
import { useSupplierStore } from '@/stores/inventory/setup/supplierStore';
import { useDepartmentStore } from '@/stores/user/setup/departmentStore';
import { getApiErrorMessage } from '@/utils/errorHandler';

const itemStore = useItemStore();
const supplierStore = useSupplierStore();
const departmentStore = useDepartmentStore();

const loading = ref(false);

const filters = reactive({
  fromDate: null,
  toDate: null,
  documentTypes: [],
  documentRefNo: '',
  itemIds: [],
  supplierId: null,
  departmentId: null,
  documentStatus: '',
  approvalStatus: '',
  cancelStatus: '',
  priority: '',
  searchText: '',
  sortBy: 'documentDate',
  sortDirection: 'DESC'
});

const pagination = reactive({
  pageNumber: 1,
  pageSize: 50,
  totalRecords: 0
});

const viewportWidth = ref(typeof window !== 'undefined' ? window.innerWidth : 1280);

const summary = ref(null);
const details = ref([]);
const top10 = ref(null);
const searchDebounceTimers = {
  item: null,
  supplier: null,
  department: null,
};

const isMobile = computed(() => viewportWidth.value < 768);
const itemOptions = computed(() => {
  return (itemStore?.items || []).map((item) => ({
    id: Number(item.id ?? item.Id ?? 0),
    code: item.code ?? item.Code ?? '',
    name: item.name ?? item.Name ?? '',
  })).filter((item) => item.id);
});
const supplierOptions = computed(() => {
  return (supplierStore?.suppliers || []).map((supplier) => ({
    id: Number(supplier.id ?? supplier.Id ?? supplier.invSupplierId ?? 0),
    name: supplier.name ?? supplier.Name ?? supplier.supplierName ?? '',
  })).filter((supplier) => supplier.id);
});
const departmentOptions = computed(() => {
  return (departmentStore?.departments || []).map((department) => ({
    id: Number(department.id ?? department.Id ?? department.departmentId ?? 0),
    name: department.name ?? department.Name ?? department.departmentName ?? '',
  })).filter((department) => department.id);
});
const pageRange = computed(() => {
  if (!pagination.totalRecords || details.value.length === 0) {
    return { start: 0, end: 0 };
  }

  const start = ((pagination.pageNumber || 1) - 1) * (pagination.pageSize || 50) + 1;
  const end = Math.min(start + details.value.length - 1, pagination.totalRecords || 0);
  return { start, end };
});

const read = (source, ...keys) => {
  for (const key of keys) {
    const value = source?.[key];
    if (value !== undefined && value !== null) return value;
  }
  return undefined;
};

const toCamelKey = (key) => String(key || '').replace(/^[A-Z]/, (letter) => letter.toLowerCase());
const normalizeKeys = (value) => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return value;
  return Object.entries(value).reduce((item, [key, entryValue]) => {
    item[toCamelKey(key)] = entryValue;
    return item;
  }, {});
};

const buildSearchPayload = () => ({
  FromDate: filters.fromDate || null,
  ToDate: filters.toDate || null,
  DocumentTypes: filters.documentTypes?.length ? filters.documentTypes : null,
  DocumentRefNo: filters.documentRefNo || null,
  ItemIds: filters.itemIds?.length ? filters.itemIds.map(Number).filter(Number.isFinite) : null,
  SupplierId: filters.supplierId ? Number(filters.supplierId) : null,
  DepartmentId: filters.departmentId ? Number(filters.departmentId) : null,
  DocumentStatus: filters.documentStatus || null,
  ApprovalStatus: filters.approvalStatus || null,
  CancelStatus: filters.cancelStatus || null,
  Priority: filters.priority || null,
  SearchText: filters.searchText || null,
  SortBy: filters.sortBy || 'documentDate',
  SortDirection: filters.sortDirection || 'DESC',
  PageNumber: pagination.pageNumber,
  PageSize: pagination.pageSize
});

const formatDate = (date) => {
  if (!date) return 'N/A';
  return dayjs(date).format('DD-MMM-YYYY');
};

const getStatusClass = (status) => {
  if (status === 'Initial' || status === 'Open') return 'bg-blue-100 text-blue-700'
  if (status === 'InProgress' || status === 'Partial') return 'bg-orange-100 text-orange-600'
  if (status === 'Completed' || status === 'Closed') return 'bg-slate-100 text-slate-700'
  return 'bg-gray-100 text-gray-600'
};

const getApprovalClass = (status) => {
  const text = String(status ?? '').toLowerCase()
  if (text.includes('pending')) return 'bg-orange-100 text-orange-600'
  if (text.includes('approved')) return 'bg-green-100 text-green-600'
  if (text.includes('partial')) return 'bg-blue-100 text-blue-700'
  if (text.includes('reject')) return 'bg-red-100 text-red-600'
  return 'bg-blue-100 text-blue-600'
};

const runDebouncedLookup = (key, callback) => {
  if (searchDebounceTimers[key]) {
    clearTimeout(searchDebounceTimers[key]);
  }

  searchDebounceTimers[key] = setTimeout(() => {
    callback().catch((error) => {
      console.error(`Failed to load ${key} options:`, error);
    });
  }, 350);
};

const fetchItemOptions = async (query = '') => {
  itemStore.pagination.per_page = 50;
  itemStore.filters.SearchTerm = query?.trim() || '';
  await itemStore.fetchItems(1);
};

const fetchSupplierOptions = async (query = '') => {
  supplierStore.pagination.per_page = 50;
  supplierStore.filters.SearchTerm = query?.trim() || '';
  await supplierStore.fetchSuppliers(1);
};

const fetchDepartmentOptions = async (query = '') => {
  departmentStore.pagination.per_page = 50;
  departmentStore.filters.SearchTerm = query?.trim() || '';
  await departmentStore.fetchDepartments(1);
};

const handleItemSearch = (query) => {
  runDebouncedLookup('item', () => fetchItemOptions(query));
};

const handleSupplierSearch = (query) => {
  runDebouncedLookup('supplier', () => fetchSupplierOptions(query));
};

const handleDepartmentSearch = (query) => {
  runDebouncedLookup('department', () => fetchDepartmentOptions(query));
};

const handleItemDropdownVisible = (visible) => {
  if (visible && itemOptions.value.length === 0) {
    handleItemSearch('');
  }
};

const handleSupplierDropdownVisible = (visible) => {
  if (visible && supplierOptions.value.length === 0) {
    handleSupplierSearch('');
  }
};

const handleDepartmentDropdownVisible = (visible) => {
  if (visible && departmentOptions.value.length === 0) {
    handleDepartmentSearch('');
  }
};

const resetFilters = () => {
  Object.assign(filters, {
    fromDate: null,
    toDate: null,
    documentTypes: [],
    documentRefNo: '',
    itemIds: [],
    supplierId: null,
    departmentId: null,
    documentStatus: '',
    approvalStatus: '',
    cancelStatus: '',
    priority: '',
    searchText: '',
    sortBy: 'documentDate',
    sortDirection: 'DESC'
  });
  
  // Set default date range to last 1 month
  const end = dayjs();
  const start = dayjs().subtract(1, 'month');
  filters.fromDate = start.format('YYYY-MM-DD');
  filters.toDate = end.format('YYYY-MM-DD');
  
  pagination.pageNumber = 1;
  fetchReportData(true);
};

const handleSizeChange = (val) => {
  pagination.pageSize = val;
  pagination.pageNumber = 1;
  fetchReportData(true);
};

const handleCurrentChange = (val) => {
  pagination.pageNumber = val;
  fetchReportData(false);
};

const fetchReportData = async (resetPage = false) => {
  if (resetPage) {
    pagination.pageNumber = 1;
  }

  const payload = buildSearchPayload();

  loading.value = true;
  try {
    const response = await procurementReportService.searchProcurementItemDetails(payload);
    const responseBody = response?.data || {};
    const isSuccess = read(responseBody, 'success', 'Success') === true;
    const data = read(responseBody, 'data', 'Data') || {};

    if (isSuccess) {
      details.value = (read(data, 'details', 'Details') || []).map(normalizeKeys);
      summary.value = normalizeKeys(read(data, 'summary', 'Summary')) || null;
      top10.value = normalizeKeys(read(data, 'top10', 'Top10')) || null;
      
      const pageInfo = read(data, 'pagination', 'Pagination');
      if (pageInfo) {
        pagination.pageNumber = Number(read(pageInfo, 'pageNumber', 'PageNumber') || pagination.pageNumber || 1);
        pagination.pageSize = Number(read(pageInfo, 'pageSize', 'PageSize') || pagination.pageSize || 50);
        pagination.totalRecords = Number(read(pageInfo, 'totalRecords', 'TotalRecords') || 0);
      }
    } else {
      ElMessage.error(read(responseBody, 'message', 'Message') || 'Failed to fetch report data');
    }
  } catch (error) {
    console.error('Error fetching report:', error);
    ElMessage.error(getApiErrorMessage(error, 'Error occurred while fetching report.'));
  } finally {
    loading.value = false;
  }
};

const updateViewportWidth = () => {
  viewportWidth.value = window.innerWidth;
};

onMounted(() => {
  itemStore.pagination.per_page = 50;
  supplierStore.pagination.per_page = 50;
  departmentStore.pagination.per_page = 50;
  Promise.all([
    fetchItemOptions(''),
    fetchSupplierOptions(''),
    fetchDepartmentOptions('')
  ]).catch(console.error);

  const end = dayjs();
  const start = dayjs().subtract(1, 'month');
  filters.fromDate = start.format('YYYY-MM-DD');
  filters.toDate = end.format('YYYY-MM-DD');
  window.addEventListener('resize', updateViewportWidth);
  fetchReportData(true);
});

onBeforeUnmount(() => {
  window.removeEventListener('resize', updateViewportWidth);
  Object.values(searchDebounceTimers).forEach((timer) => {
    if (timer) clearTimeout(timer);
  });
});
</script>

<style scoped>
.pr-list {
  background-color: #f9fafb;
  padding: 1rem;
  min-height: 100vh;
}

.th {
  border: 1px solid #1e40af;
  padding: 0.5rem;
  text-align: left;
  white-space: nowrap;
  background-color: var(--table-header-bg);
  color: var(--table-header-color);
}

.td {
  padding: 0.4rem 0.5rem;
  white-space: nowrap;
}

.pr-filter-form :deep(.el-form-item) {
  margin-right: 4px;
  margin-bottom: 2px !important;
}

.pr-filter-form :deep(.el-form-item__label) {
  padding-right: 6px;
  font-size: 12px;
  font-weight: 600;
}

.list-loading-wrap {
  position: relative;
}

.list-loading-wrap :deep(.el-loading-mask) {
  z-index: 30;
}

.list-loading-wrap :deep(.el-loading-spinner) {
  z-index: 31;
}

.list-loading-wrap {
  width: 100%;
  max-height: calc(100vh - 15em);
  overflow: auto;
  border: 1px solid #dbe3ef;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

.list-loading-wrap table {
  width: 100%;
  table-layout: fixed;
  min-width: 900px;
  font-size: 12px;
  line-height: 1.4;
}

.th {
  border: 1px solid #e2e8f0;
  padding: 5px 8px;
  background-color: var(--table-header-bg);
  color: var(--table-header-color);
  text-transform: uppercase;
  font-size: 12px;
  font-weight: 700;
  line-height: 1.35;
  white-space: normal;
  word-break: break-word;
  overflow-wrap: anywhere;
  position: sticky;
  top: 0;
  z-index: 20;
}

.td {
  border: 1px solid #f1f5f9;
  padding: 4px 8px;
  background-color: var(--table-body-bg);
  color: var(--table-body-color);
  vertical-align: middle;
  font-size: 12px;
  line-height: 1.45;
  white-space: normal;
  word-break: break-word;
  overflow-wrap: anywhere;
}

tbody tr:nth-child(even) .td {
  background-color: #f8fafc;
}

tbody tr:hover .td {
  background-color: #eff6ff;
}
</style>
