<template>
  <div class="mob po-list">
    <!-- Header -->
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-semibold text-gray-700 font-bold uppercase tracking-tight">Purchase Order List</h2>
      <el-tooltip content="Create New Purchase Order" placement="top">
        <el-button 
          v-can:add="'purchaseOrderTSMI'"
          class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold shadow-sm" @click="$router.push('/purchase-order-create')">
          <el-icon class="mr-1"><Plus /></el-icon> New PO
        </el-button>
      </el-tooltip>
    </div>

    <!-- Filters (Standard row of inputs) -->
    <div class="bg-white p-3 border border-gray-200 rounded shadow-sm mb-4">
      <el-form :inline="true" :model="store.filters" size="default">
        <el-form-item label="Search">
          <el-input v-model="store.filters.search" placeholder="PO No / Ref..." clearable @keyup.enter="handleSearch" class="!w-48" />
        </el-form-item>
        <el-form-item label="Status">
          <el-select v-model="store.filters.status" placeholder="All" clearable class="!w-32">
            <el-option label="Draft" value="Draft" />
            <el-option label="Pending" value="Pending" />
            <el-option label="Approved" value="Approved" />
            <el-option label="Cancelled" value="Cancelled" />
          </el-select>
        </el-form-item>
        <el-form-item label="Supplier">
          <el-select v-model="store.filters.supplier_id" placeholder="Select Supplier" clearable class="!w-56" filterable>
            <el-option v-for="s in suppliers" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-tooltip content="Run Search" placement="top">
            <el-button class="!bg-[var(--search-btn-bg)] !text-[var(--search-btn-color)] !border-none hover:opacity-90 font-bold px-6" @click="handleSearch">Search</el-button>
          </el-tooltip>
          <el-tooltip content="Clear All Filters" placement="top">
            <el-button class="!bg-[var(--reset-btn-bg)] !text-[var(--reset-btn-color)] !border-none hover:opacity-90 font-bold px-6" @click="resetFilters">Reset</el-button>
          </el-tooltip>
        </el-form-item>
      </el-form>
    </div>

    <!-- PO Table (Raw HTML Table) -->
    <div class="max-h-[600px] overflow-y-auto overflow-x-auto border border-gray-300 rounded shadow-sm">
      <table class="min-w-full border-collapse text-xs">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] sticky top-0 z-10 font-bold">
          <tr>
            <th class="th w-[50px] text-center">SL</th>
            <th class="th w-[130px]">PO Number</th>
            <th class="th w-[100px]">Date</th>
            <th class="th min-w-[200px]">Supplier</th>
            <th class="th w-[100px]">Delivery</th>
            <th class="th w-[80px] text-center">Items</th>
            <th class="th w-[120px] text-right">Amount</th>
            <th class="th w-[100px]">Status</th>
            <th class="th w-[160px] text-center">Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, index) in store.pos" :key="row.id" class="hover:bg-gray-50 border-b border-gray-200">
            <td class="td text-center">
              {{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}
            </td>
            <td class="td font-bold tracking-tight">{{ row.po_no || 'DRAFT' }}</td>
            <td class="td">{{ row.date }}</td>
            <td class="td">{{ row.supplier_name }}</td>
            <td class="td">{{ row.delivery_date }}</td>
            <td class="td text-center">{{ row.items_count }}</td>
            <td class="td text-right font-mono font-bold">{{ Number(row.total_amount).toLocaleString() }}</td>
            <td class="td">
              <span :class="getStatusClass(row.status)" class="status-badge">
                {{ row.status }}
              </span>
            </td>
            <td class="td text-center">
              <div class="flex justify-center gap-1">
                <el-tooltip content="View Purchase Order" placement="top">
                  <el-button 
                    size="small" 
                    :icon="View"
                    class="!bg-[var(--show-btn-bg)] !text-[var(--show-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all" 
                    @click="$router.push(`/purchase-order-view/${row.id}`)"
                  />
                </el-tooltip>
                <el-tooltip content="Edit Purchase Order" placement="top">
                  <el-button 
                    v-can:edit="'purchaseOrderTSMI'"
                    size="small" 
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all" 
                    @click="$router.push(`/purchase-order-edit/${row.id}`)"
                  />
                </el-tooltip>
                <el-tooltip content="Delete Purchase Order" placement="top">
                  <el-button 
                    v-can:delete="'purchaseOrderTSMI'"
                    size="small" 
                    :icon="Delete"
                    class="!bg-[var(--delete-btn-bg)] !text-[var(--delete-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold" 
                    @click="handleDelete(row.id)"
                  />
                </el-tooltip>
              </div>
            </td>
          </tr>
          <tr v-if="store.pos.length === 0">
            <td colspan="9" class="td text-center text-gray-400 py-16 bg-gray-50 italic">
              No purchase orders found matching your criteria.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div class="mt-4 flex justify-between items-center text-[11px] font-bold text-gray-500 uppercase tracking-widest">
      <span>Total POs: {{ store.pagination.total }}</span>
      <el-pagination
        v-model:current-page="store.pagination.current_page"
        :page-size="store.pagination.per_page"
        layout="prev, pager, next"
        :total="store.pagination.total"
        @current-change="handlePageChange"
        background
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { usePOStore } from '@/stores/inventory/transaction/poStore'
import { Plus, View, Edit, Delete } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const store = usePOStore()
const router = useRouter()
const suppliers = ref([{ id: 1, name: 'Aman Textile Mills' }, { id: 2, name: 'Global Logistics' }])

onMounted(() => {
  store.fetchPOs()
})

const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('Are you sure to delete this purchase order?', 'Warning', {
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      type: 'warning',
    })
    await store.deletePO(id)
    ElMessage.success('Purchase order deleted successfully!')
    store.fetchPOs(store.pagination?.current_page ?? 1)
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || 'Delete failed')
    }
  }
}

const getStatusClass = (status) => {
  if (status === 'Draft') return 'bg-gray-100 text-gray-500 border border-gray-200'
  if (status === 'Pending') return 'bg-orange-100 text-orange-600 border border-orange-200 font-bold'
  if (status === 'Approved') return 'bg-green-100 text-green-700 border border-green-200 font-bold'
  if (status === 'Cancelled') return 'bg-red-50 text-red-500 border border-red-100'
  return 'bg-blue-50 text-blue-600'
}

const handlePageChange = (page) => store.fetchPOs(page)
const handleSearch = () => store.fetchPOs(1)
const resetFilters = () => {
  store.filters = { search: '', status: '', supplier_id: null }
  store.fetchPOs(1)
}

const handleCancel = (id) => {
  ElMessageBox.confirm('Are you sure to cancel this Purchase Order?', 'Warning', {
    type: 'warning'
  }).then(() => {
    store.cancelPO(id)
  })
}
</script>

<style scoped>
.po-list {
  background-color: #f9fafb;
  padding: 1rem;
  min-height: 100vh;
  color: #374151;
}

.th {
  border: 1px solid #1e3a8a; /* Deep blue border */
  padding: 0.6rem;
  text-align: left;
  white-space: nowrap;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.025em;
  background-color: var(--table-header-bg);
  color: var(--table-header-color);
}

.td {
  padding: 0.5rem 0.6rem;
  white-space: nowrap;
}

.status-badge {
  padding: 0.125rem 0.5rem;
  border-radius: 0.25rem;
  font-size: 10px;
  text-transform: uppercase;
  font-weight: 900;
}
</style>

