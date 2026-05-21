<template>
  <div class="mob">
    <!-- Header -->
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-semibold text-gray-700">User-Company Mapping</h2>
      <div class="inventory-setup-header-actions flex flex-wrap items-center gap-2">
        <SetupPdfDownloadButton entity-name="userCompanyMapping" :title="title" />
        <el-tooltip content="Back to Previous Page" placement="top">
        <el-button class="!bg-[var(--info-btn-bg)] !text-[var(--info-btn-color)] border-none hover:opacity-90 font-bold" @click="$router.back()">Back</el-button>
      </el-tooltip>
      </div>
    </div>

    <!-- Filters -->
    <div class="bg-white px-3 py-2 border border-gray-200 rounded shadow-sm mt-4 mb-4">
      <el-form :inline="true" :model="store.filters" size="small" class="mapping-filter-form">
        <el-form-item label="Search" class="!mb-1">
          <el-input
            v-model="store.filters.SearchTerm"
            placeholder="User / Company / Code"
            clearable
            class="!w-52"
            @keyup.enter="handleSearch"
          />
        </el-form-item>

        <el-form-item label="Company" class="!mb-1">
          <el-select
            v-model="store.filters.CompanyId"
            placeholder="Select Company"
            clearable
            filterable
            class="!w-52"
            @change="handleSearch"
          >
            <el-option
              v-for="c in store.allCompanies"
              :key="c.id"
              :label="c.name"
              :value="c.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="Status" class="!mb-1">
          <el-select v-model="store.filters.IsActive" placeholder="All Status" clearable class="!w-32" @change="handleSearch">
            <el-option label="All" :value="null" />
            <el-option label="Active" :value="true" />
            <el-option label="Inactive" :value="false" />
          </el-select>
        </el-form-item>

        <el-form-item label="Sort By" class="!mb-1">
          <el-select v-model="store.filters.SortColumn" placeholder="Column" clearable class="!w-44" @change="handleSearch">
            <el-option label="User Name" value="UserName" />
            <el-option label="Company Count" value="CompanyCount" />
          </el-select>
        </el-form-item>

        <el-form-item label="Order" class="!mb-1">
          <el-select v-model="store.filters.SortDirection" placeholder="Order" clearable class="!w-28" @change="handleSearch">
            <el-option label="Ascending" value="asc" />
            <el-option label="Descending" value="desc" />
          </el-select>
        </el-form-item>

        <el-form-item class="!mb-1">
          <el-button type="primary" class="font-bold px-4" @click="handleSearch" :loading="store.loading">Search</el-button>
          <el-button
            class="!bg-[var(--reset-btn-bg)] !text-[var(--reset-btn-color)] !border-none hover:opacity-90 font-bold px-4"
            @click="resetFilters"
          >
            Reset
          </el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- Table Section -->
    <div v-loading="store.loading" class="mapping-table-shell hidden md:block mt-2">
      <table class="mapping-list-table min-w-full table-fixed border-collapse">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase font-black">
          <tr>
            <th class="th w-[70px] text-center border-gray-100">SL</th>
            <th class="th border-gray-100">User Name</th>
            <th class="th w-[180px] text-center border-gray-100">Assigned Companies</th>
            <th class="th w-[120px] text-center border-gray-100">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in store.mappings" :key="row.userId" class="mapping-table-row">
            <td class="td text-center font-semibold text-gray-600">
              {{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}
            </td>
            <td class="td font-bold text-slate-800 whitespace-normal break-words leading-snug">
              {{ row.userName || 'N/A' }}
            </td>
            <td class="td text-center">
              <el-button 
                v-if="row.companies?.length > 0"
                size="small"
                class="!bg-blue-50 !text-blue-700 !border-blue-200 hover:!bg-blue-100 font-bold px-4 rounded-full"
                @click="openViewModal(row)"
              >
                {{ row.companies.length }} Companies
              </el-button>
              <span v-else class="text-gray-400 italic text-[11px]">No companies</span>
            </td>
            <td class="td text-center">
              <SetupRecordViewButton entity-name="user" :record-id="row.userId ?? row.UserId" :title="title" />
              <el-button 
                size="small"
                class="!bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] !border-none hover:opacity-90 shadow-sm font-bold"
                @click="openMappingModal(row)"
              >
                Assign
              </el-button>
            </td>
          </tr>

          <tr v-if="!store.loading && store.mappings.length === 0">
            <td colspan="5" class="td text-center text-gray-500 py-10 italic">
              No user-company mappings found.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile Card View -->
    <div v-loading="store.loading" class="md:hidden mt-4 space-y-4 pb-20">
      <div v-for="(row, index) in store.mappings" :key="'card-'+row.userId"
           class="bg-white p-4 rounded-xl shadow border border-gray-100 flex flex-col gap-3">
        <div class="flex justify-between items-start">
          <span class="text-xs font-bold text-gray-400">#{{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}</span>
          <span 
            class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700 cursor-pointer"
            @click="openViewModal(row)"
          >
            {{ row.companies?.length || 0 }} Companies
          </span>
        </div>
        
        <div class="flex flex-col cursor-pointer" @click="openViewModal(row)">
            <h3 class="font-bold text-gray-800 text-lg leading-tight">{{ row.userName || 'N/A' }}</h3>
            <div class="flex flex-wrap gap-1 mt-2">
              <span 
                v-for="c in row.companies" 
                :key="'card-c-'+c.companyId"
                class="text-[9px] font-bold bg-gray-50 text-gray-600 px-1.5 py-0.5 rounded border border-gray-200"
              >
                {{ c.companyName }}
              </span>
            </div>
        </div>

        <div class="mt-2 flex justify-end">
          <SetupRecordViewButton entity-name="user" :record-id="row.userId ?? row.UserId" :title="title" />
          <el-button 
            size="small"
            class="!bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] !border-none hover:opacity-90 font-bold shadow-sm"
            @click="openMappingModal(row)"
          >
            Assign
          </el-button>
        </div>
      </div>
      <div v-if="!store.loading && store.mappings.length === 0" class="text-center text-gray-500 py-10 italic">
        No mappings found.
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="store.pagination.total > 0" class="mt-4 flex justify-end pb-4">
      <el-pagination
        background
        layout="total, sizes, prev, pager, next"
        :total="store.pagination.total"
        :page-size="store.pagination.per_page"
        :page-sizes="[10, 25, 50, 100]"
        :current-page="store.pagination.current_page"
        @size-change="onPageSizeChange"
        @current-change="onPageChange"
      />
    </div>

    <!-- View Companies Modal -->
    <el-dialog
      v-model="isViewModalOpen"
      width="95%"
      :style="{ maxWidth: '600px' }"
      class="item-dialog !rounded-xl"
      destroy-on-close
    >
      <template #header>
        <div class="flex flex-col">
          <span class="text-lg font-bold text-gray-800">Assigned Companies</span>
          <span class="text-xs text-gray-500">List of companies assigned to {{ currentUser?.userName }}</span>
        </div>
      </template>

      <div class="bg-white rounded-lg border border-blue-100 overflow-hidden">
        <table class="mapping-list-table min-w-full table-fixed border-collapse">
          <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase font-black">
            <tr>
              <th class="th w-[60px] text-center border-gray-100">SL</th>
              <th class="th border-gray-100">Company Name</th>
              <th class="th w-[120px] text-center border-gray-100">Code</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(c, idx) in currentUser?.companies" :key="c.companyId" class="mapping-table-row">
              <td class="td text-center font-semibold text-gray-500">{{ idx + 1 }}</td>
              <td class="td font-medium text-gray-700">{{ c.companyName }}</td>
              <td class="td text-center">
                <span class="text-[10px] font-bold bg-gray-50 px-2 py-0.5 rounded border border-gray-100 text-gray-600">
                  {{ c.companyCode || '-' }}
                </span>
              </td>
            </tr>
            <tr v-if="!currentUser?.companies || currentUser.companies.length === 0">
              <td colspan="3" class="td text-center py-6 text-gray-400 italic">No companies assigned</td>
            </tr>
          </tbody>
        </table>
      </div>

      <template #footer>
        <el-button class="!bg-[var(--info-btn-bg)] !text-[var(--info-btn-color)] border-none hover:opacity-90 font-bold px-8" @click="isViewModalOpen = false">Close</el-button>
      </template>
    </el-dialog>

    <!-- Mapping Modal -->
    <el-dialog
      v-model="isModalOpen"
      width="95%"
      :style="{ maxWidth: '800px' }"
      class="item-dialog !rounded-xl"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <template #header>
        <div class="flex flex-col">
          <span class="text-lg font-bold text-gray-800">Assign Companies to {{ currentUser?.userName }}</span>
          <span class="text-xs text-gray-500">Select the companies this user can access</span>
        </div>
      </template>

      <div v-loading="store.loading">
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

            <div class="flex items-center gap-4">
              <span class="text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                Selected: {{ selectedCompanyIds.length }}
              </span>
              <el-checkbox
                v-model="isAllSelected"
                label="Select All"
                class="!mr-0 font-bold"
              />
            </div>
          </div>

          <!-- Company Table -->
          <div class="bg-white rounded-lg border border-blue-100 overflow-hidden">
            <div class="max-h-[450px] overflow-y-auto">
              <table class="mapping-list-table min-w-full table-fixed border-collapse">
                <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase font-black sticky top-0 z-20">
                  <tr>
                    <th class="th w-[50px] text-center border-gray-100">SL</th>
                    <th class="th w-[50px] text-center border-gray-100">
                      <el-checkbox v-model="isAllSelected" class="!h-auto" />
                    </th>
                    <th class="th border-gray-100">Company Name</th>
                    <th class="th w-[150px] text-center border-gray-100">Code</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(company, index) in filteredCompanies" :key="company.id" class="mapping-table-row">
                    <td class="td text-center text-gray-500 font-semibold">{{ index + 1 }}</td>
                    <td class="td text-center">
                      <el-checkbox v-model="selectedCompanyIds" :label="company.id" class="!h-auto !mr-0" />
                    </td>
                    <td class="td font-medium text-gray-700">{{ company.name }}</td>
                    <td class="td text-center">
                      <span class="text-[10px] font-bold bg-gray-50 px-2 py-0.5 rounded border border-gray-100 text-gray-600">
                        {{ company.code || '-' }}
                      </span>
                    </td>
                  </tr>
                  <tr v-if="filteredCompanies.length === 0">
                    <td colspan="4" class="td text-center py-10 text-gray-400 italic">
                      No companies match your search.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <div class="flex justify-end gap-2">
          <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold px-6" @click="isModalOpen = false">Cancel</el-button>
          <el-button
            :loading="store.saving"
            @click="handleSave"
            class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold px-8 shadow-sm"
          >
            Save Mapping
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import SetupPdfDownloadButton from '@/components/inventory/setup/SetupPdfDownloadButton.vue'
import SetupRecordViewButton from '@/components/inventory/setup/SetupRecordViewButton.vue'
import { ref, computed, onMounted } from 'vue'
import { useUserCompanyMappingStore } from '@/stores/user/setup/userCompanyMappingStore'
import { Search } from '@element-plus/icons-vue'

const store = useUserCompanyMappingStore()
const title = 'User-Company Mapping'
const isModalOpen = ref(false)
const isViewModalOpen = ref(false)
const currentUser = ref(null)
const searchQuery = ref('')
const selectedCompanyIds = ref([])

onMounted(() => {
  handleSearch()
  store.fetchAllCompanies()
})

const handleSearch = () => {
  store.fetchMappings(1)
}

const resetFilters = () => {
  store.resetFilters()
  handleSearch()
}

const onPageChange = (page) => {
  store.fetchMappings(page)
}

const onPageSizeChange = (size) => {
  store.pagination.per_page = size
  handleSearch()
}

const openViewModal = (user) => {
  currentUser.value = user
  isViewModalOpen.value = true
}

const openMappingModal = async (user) => {
  currentUser.value = user
  searchQuery.value = ''
  const assignedIds = await store.fetchAssignedCompanies(user.userId)
  selectedCompanyIds.value = assignedIds || []
  isModalOpen.value = true
}

const filteredCompanies = computed(() => {
  if (!searchQuery.value) return store.allCompanies
  const query = searchQuery.value.toLowerCase()
  return store.allCompanies.filter(c => 
    c.name.toLowerCase().includes(query) || 
    (c.code && c.code.toLowerCase().includes(query))
  )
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

const handleSave = async () => {
  const success = await store.assignCompanies(currentUser.value.userId, selectedCompanyIds.value)
  if (success) {
    isModalOpen.value = false
  }
}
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
  padding: 16px;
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

.th {
  border: 1px solid #e2e8f0;
  padding: 8px 10px;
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
  padding: 6px 10px;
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

:deep(.el-checkbox__label) {
  color: #374151;
  font-weight: 500;
}
</style>
