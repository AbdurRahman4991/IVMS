<template>
  <div class="mob">
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-semibold text-gray-700">User-Company Mapping</h2>
      <el-tooltip content="Back to Previous Page" placement="top">
        <el-button class="!bg-[var(--info-btn-bg)] !text-[var(--info-btn-color)] border-none hover:opacity-90 font-bold" @click="$router.back()">Back</el-button>
      </el-tooltip>
    </div>

    <div class="bg-white px-3 py-2 border border-gray-200 rounded shadow-sm mt-4 mb-4">
      <el-form :inline="true" :model="store.filters" size="small" class="mapping-filter-form">
        <el-form-item label="Search" class="!mb-1">
          <el-input
            v-model="store.filters.SearchTerm"
            placeholder="User / Company / Code"
            clearable
            class="!w-52"
          />
        </el-form-item>

        <el-form-item label="Sort By" class="!mb-1">
          <el-select v-model="store.filters.SortColumn" placeholder="Column" clearable class="!w-44">
            <el-option label="User Name" value="userName" />
            <el-option label="Company Name" value="companyName" />
            <el-option label="Company Code" value="companyCode" />
          </el-select>
        </el-form-item>

        <el-form-item label="Order" class="!mb-1">
          <el-select v-model="store.filters.SortDirection" placeholder="Order" clearable class="!w-28">
            <el-option label="Ascending" value="asc" />
            <el-option label="Descending" value="desc" />
          </el-select>
        </el-form-item>

        <el-form-item class="!mb-1">
          <el-tooltip content="Clear All Filters" placement="top">
            <el-button
              class="!bg-[var(--reset-btn-bg)] !text-[var(--reset-btn-color)] !border-none hover:opacity-90 font-bold px-4"
              @click="resetFilters"
            >
              Reset
            </el-button>
          </el-tooltip>
        </el-form-item>
      </el-form>
    </div>

    <!-- Table Section -->
    <div v-loading="store.loading" class="mapping-table-shell hidden md:block mt-2">
      <table class="mapping-list-table min-w-full table-fixed border-collapse">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase font-black">
          <tr>
            <th class="th w-[80px] text-center border-gray-100">SL</th>
            <th class="th border-gray-100">Username</th>
            <th class="th border-gray-100">Company Name</th>
            <th class="th w-[170px] text-center border-gray-100">Company Code</th>
            <th class="th w-[130px] text-center border-gray-100">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in filteredMappings" :key="row.id || `${row.userId}-${row.companyId}-${index}`" class="mapping-table-row">
            <td class="td text-center font-semibold text-gray-600">
              {{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}
            </td>
            <td class="td font-semibold text-slate-800">{{ row.userName || 'N/A' }}</td>
            <td class="td">{{ row.companyName || 'N/A' }}</td>
            <td class="td text-center">
              <span class="mapping-table-chip font-mono text-blue-700 font-bold bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                {{ row.companyCode || '-' }}
              </span>
            </td>
            <td class="td text-center">
              <el-tooltip content="Assign Companies" placement="top">
                <button
                  type="button"
                  @click="openMappingModal(row)"
                  class="action-btn px-3 py-1 bg-[var(--primary-btn-bg)] text-[var(--primary-btn-color)] rounded text-xs font-semibold hover:bg-opacity-90 transition-all font-bold"
                >
                  Assign
                </button>
              </el-tooltip>
            </td>
          </tr>

          <tr v-if="!store.loading && filteredMappings.length === 0">
            <td colspan="5" class="td text-center text-gray-500 py-6">
              No user-company mappings found.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile Card View -->
    <div v-loading="store.loading" class="md:hidden mt-6 space-y-4 pb-20">
      <div v-for="(row, index) in filteredMappings" :key="'card-'+(row.id || `${row.userId}-${row.companyId}-${index}`)"
           class="bg-white p-4 rounded-xl shadow border border-gray-100 flex flex-col gap-3">
        <div class="flex justify-between items-start">
          <span class="text-xs font-bold text-gray-400">#{{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}</span>
          <el-tag
            type="success"
            effect="light"
            round
            size="small"
            class="cursor-pointer font-bold"
            @click="openMappingModal(row)"
          >
            {{ row.companyCode || '-' }}
          </el-tag>
        </div>
        
        <div class="flex flex-col">
            <h3 class="font-bold text-gray-800 text-lg">{{ row.userName || 'N/A' }}</h3>
            <span class="text-sm font-mono text-gray-500">Company: {{ row.companyName || 'N/A' }}</span>
        </div>

        <div class="mt-2 flex justify-end">
          <el-button 
            size="small"
            class="border-none font-bold shadow-sm"
            style="background-color: var(--primary-btn-bg) !important; color: var(--primary-btn-color) !important;"
            @click="openMappingModal(row)"
          >
            Assign
          </el-button>
        </div>
      </div>
      <div v-if="!store.loading && filteredMappings.length === 0" class="text-center text-gray-500 py-6">
        No user-company mappings found.
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="store.pagination.total > 0" class="mt-4 flex justify-end">
      <el-pagination
        background
        layout="total, sizes, prev, pager, next"
        :total="store.pagination.total"
        :page-size="store.pagination.per_page"
        :page-sizes="[10, 25, 50, 100]"
        @size-change="onPageSizeChange"
        :current-page="store.pagination.current_page"
        @current-change="store.goToPage"
      />
    </div>

    <!-- Mapping Modal -->
    <el-dialog
      v-model="isModalOpen"
      width="95%"
      :style="{ maxWidth: '900px' }"
      class="item-dialog !rounded-2xl overflow-hidden"
      destroy-on-close
    >
      <template #header>
        <div class="flex flex-col px-2">
          <span class="text-xl font-bold text-gray-800">Assign Companies to {{ currentUser?.name }}</span>
          <span class="text-sm text-gray-500">Select the companies this user should have access to</span>
        </div>
      </template>

      <div class="px-2">
        <div class="form-card">
          <!-- Search & Select All -->
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
            <el-input
              v-model="searchQuery"
              placeholder="Search companies..."
              clearable
              class="w-full md:!w-64"
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>

            <div class="flex items-center justify-between gap-4 w-full md:w-auto">
              <span class="text-sm font-semibold text-blue-800 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                Selected: {{ selectedCompanyIds.length }}
              </span>
              <el-checkbox
                v-model="isAllSelected"
                label="Select All"
                border
                class="!mr-0"
              />
            </div>
          </div>

          <!-- Checkbox Grid -->
          <div class="bg-white rounded-xl p-6 border border-blue-100 min-h-[350px] overflow-y-auto max-h-[500px]">
            <div v-if="filteredCompanies.length === 0" class="text-center py-12 text-gray-400">
              No companies found matching your search.
            </div>
            <div v-else class="grid grid-cols-1 md:grid-cols-3 gap-y-3 gap-x-6">
              <el-checkbox
                v-for="company in filteredCompanies"
                :key="company.id"
                v-model="selectedCompanyIds"
                :label="company.id"
                class="!mr-0 !flex items-center"
              >
                <span class="truncate text-gray-700 font-medium" :title="company.name">{{ company.name }}</span>
              </el-checkbox>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <div class="flex justify-end gap-3 px-2">
          <el-tooltip content="Discard and Close" placement="top">
            <el-button class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] border-none hover:opacity-90 font-bold px-6" @click="isModalOpen = false">Cancel</el-button>
          </el-tooltip>
          <el-tooltip content="Save Mapping Changes" placement="top">
            <el-button
              :loading="saving"
              @click="handleSave"
              class="!px-10 font-bold !bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 shadow-sm"
            >
              Save Mapping
            </el-button>
          </el-tooltip>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onBeforeUnmount, onMounted, watch } from 'vue'
import { useUserCompanyMappingStore } from '@/stores/user/setup/userCompanyMappingStore'
import { Search } from '@element-plus/icons-vue'

const store = useUserCompanyMappingStore()
const isModalOpen = ref(false)
const currentUser = ref(null)
const searchQuery = ref('')
const selectedCompanyIds = ref([])
const saving = ref(false)
let liveSearchTimer = null
let suppressNextFilterFetch = false

onMounted(() => {
  store.fetchUsersWithMappingCount()
})

onBeforeUnmount(() => {
  clearTimeout(liveSearchTimer)
})

const openMappingModal = async (user) => {
  const userId = user.userId ?? user.id
  currentUser.value = {
    id: userId,
    name: user.userName || user.name || user.username || 'N/A',
  }
  searchQuery.value = ''
  await store.fetchAssignedCompanies(userId)
  selectedCompanyIds.value = [...store.assignedCompanyIds]
  isModalOpen.value = true
}

const filteredCompanies = computed(() => {
  if (!searchQuery.value) return store.allCompanies
  const query = searchQuery.value.toLowerCase()
  return store.allCompanies.filter(c => c.name.toLowerCase().includes(query))
})

const isAllSelected = computed({
  get: () => {
    if (filteredCompanies.value.length === 0) return false
    return filteredCompanies.value.every(c => selectedCompanyIds.value.includes(c.id))
  },
  set: (val) => {
    const currentFilteredIds = filteredCompanies.value.map(c => c.id)
    if (val) {
      const newSelections = currentFilteredIds.filter(id => !selectedCompanyIds.value.includes(id))
      selectedCompanyIds.value = [...selectedCompanyIds.value, ...newSelections]
    } else {
      selectedCompanyIds.value = selectedCompanyIds.value.filter(id => !currentFilteredIds.includes(id))
    }
  }
})

const filteredMappings = computed(() => {
  const search = String(store.filters.SearchTerm || '').trim().toLowerCase()
  const sortColumn = store.filters.SortColumn
  const sortDirection = String(store.filters.SortDirection || '').toLowerCase()

  let rows = [...(store.mappings || [])]

  if (search) {
    rows = rows.filter((row) => {
      return [
        row.userName,
        row.companyName,
        row.companyCode,
      ].some((value) => String(value ?? '').toLowerCase().includes(search))
    })
  }

  if (sortColumn && sortDirection) {
    rows.sort((a, b) => {
      const result = String(a?.[sortColumn] ?? '').localeCompare(String(b?.[sortColumn] ?? ''), undefined, {
        numeric: true,
        sensitivity: 'base',
      })

      return sortDirection === 'desc' ? -result : result
    })
  }

  return rows
})

const handleSave = async () => {
  saving.value = true
  try {
    await store.updateUserCompanies(currentUser.value.id, selectedCompanyIds.value)
    isModalOpen.value = false
  } catch (err) {
    console.error(err)
  } finally {
    saving.value = false
  }
}

const resetFilters = () => {
  suppressNextFilterFetch = true
  store.resetFilters()
  store.fetchUsersWithMappingCount(1)
}

function onPageSizeChange(size) {
  store.pagination.per_page = size
  store.goToPage(1)
}

watch(
  () => ({ ...store.filters }),
  () => {
    if (suppressNextFilterFetch) {
      suppressNextFilterFetch = false
      return
    }

    clearTimeout(liveSearchTimer)
    liveSearchTimer = setTimeout(() => {
      store.fetchUsersWithMappingCount(1)
    }, 350)
  },
  { deep: true }
)
</script>

<style scoped>
.item-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
  padding-bottom: 20px;
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 20px;
}

.mapping-filter-form :deep(.el-form-item) {
  margin-right: 8px;
}

.mapping-filter-form :deep(.el-form-item__label) {
  padding-right: 6px;
  font-size: 12px;
  font-weight: 600;
}

.mapping-table-shell {
  width: 100%;
  max-height: calc(100vh - 15em);
  overflow: auto;
  border: 1px solid #dbe3ef;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

.mapping-list-table {
  width: 100%;
  min-width: 900px;
  font-size: 12px;
  line-height: 1.4;
}

.mapping-list-table .th,
.mapping-list-table .td,
.mapping-list-table .mapping-table-chip,
.mapping-list-table .action-btn,
.mapping-list-table :deep(.el-button),
.mapping-list-table :deep(.el-icon) {
  font-size: 12px;
  line-height: 1.4;
}

.th {
  border: 1px solid #e2e8f0;
  padding: 5px 8px;
  background-color: var(--table-header-bg);
  color: var(--table-header-color);
  text-transform: uppercase;
  font-weight: 700;
  position: sticky;
  top: 0;
  z-index: 20;
  white-space: nowrap;
}

.td {
  border: 1px solid #f1f5f9;
  padding: 4px 8px;
  background-color: var(--table-body-bg);
  color: var(--table-body-color);
  vertical-align: middle;
  white-space: normal;
  word-break: break-word;
  overflow-wrap: anywhere;
  line-height: 1.45;
}

.mapping-table-row:nth-child(even) .td {
  background-color: #f8fafc;
}

.mapping-table-row:hover .td {
  background-color: #eff6ff;
}

.action-btn {
  border: none !important;
  border-radius: 6px !important;
  font-weight: 800 !important;
}

:deep(.el-checkbox__label) {
  @apply text-gray-700 font-medium whitespace-nowrap overflow-hidden text-ellipsis;
}

:deep(.el-checkbox.is-checked .el-checkbox__label) {
  @apply text-blue-600;
}
</style>
