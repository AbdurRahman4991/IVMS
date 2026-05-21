<template>
  <div class="mob">
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-semibold text-gray-700">Department-Company Mapping</h2>
      <div class="inventory-setup-header-actions flex flex-wrap items-center gap-2">
        <SetupPdfDownloadButton entity-name="departmentCompanyMapping" :title="title" />
        <el-button class="bg-[var(--info-btn-bg)] text-white border-none hover:opacity-90" @click="$router.back()">Back</el-button>
      </div>
    </div>

    <!-- Table Section -->
    <div class="hidden md:block max-h-[550px] overflow-y-auto overflow-x-auto border rounded shadow mt-6 bg-white">
      <table class="min-w-full table-fixed border-collapse text-sm">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] sticky top-0 z-10">
          <tr>
            <th class="th w-[70px] text-center">SL</th>
            <th class="th text-left">Department Name</th>
            <th class="th w-[180px] text-center">Mapped Companies</th>
            <th class="th w-[120px] text-center">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in store.departments" :key="row.id">
            <td class="td text-center font-semibold text-gray-800">
              {{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}
            </td>
            <td class="td text-gray-800">{{ row.name }}</td>
            <td class="td text-center">
              <SetupRecordViewButton entity-name="department" :record-id="row.id ?? row.Id" :title="title" />
              <el-tag
                type="primary"
                effect="light"
                round
                class="cursor-pointer font-bold"
                @click="openMappingModal(row)"
              >
                {{ row.companies_count || 0 }} Companies
              </el-tag>
            </td>
            <td class="td text-center">
              <button
                type="button"
                @click="openMappingModal(row)"
                class="px-3 py-1 bg-[var(--info-btn-bg)] text-white rounded text-xs font-semibold hover:bg-opacity-90 transition-all shadow-sm"
              >
                Assign
              </button>
            </td>
          </tr>

          <tr v-if="!store.departments || store.departments.length === 0">
            <td colspan="4" class="td text-center text-gray-500 py-6">
              No departments found.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile Card View -->
    <div class="md:hidden mt-6 space-y-4 pb-20">
      <div v-for="(row, index) in store.departments" :key="'card-'+row.id"
           class="bg-white p-4 rounded-xl shadow border border-gray-100 flex flex-col gap-3">
        <div class="flex justify-between items-start">
          <span class="text-xs font-bold text-gray-400">#{{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}</span>
          <el-tag
            type="primary"
            effect="light"
            round
            size="small"
            class="cursor-pointer font-bold"
            @click="openMappingModal(row)"
          >
            {{ row.companies_count || 0 }} Companies
          </el-tag>
        </div>
        
        <div class="flex flex-col">
            <h3 class="font-bold text-gray-800 text-lg">{{ row.name }}</h3>
        </div>

        <div class="mt-2 flex justify-end">
          <SetupRecordViewButton entity-name="department" :record-id="row.id ?? row.Id" :title="title" />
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
      <div v-if="!store.departments || store.departments.length === 0" class="text-center text-gray-500 py-6">
        No departments found.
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
        @current-change="store.fetchDepartmentsWithMappingCount"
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
          <span class="text-xl font-bold text-gray-800">Assign Companies to {{ currentDept?.name }}</span>
          <span class="text-sm text-gray-500">Select the companies this department belongs to</span>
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
          <el-button class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] border-none hover:opacity-90 font-bold px-6" @click="isModalOpen = false">Cancel</el-button>
          <el-button
            class="!px-10 font-bold !bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 shadow-sm"
            :loading="saving"
            @click="handleSave"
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
import { useCompanyDepartmentMappingStore } from '@/stores/user/setup/companyDepartmentMappingStore'
import { Search } from '@element-plus/icons-vue'

const store = useCompanyDepartmentMappingStore()
const title = 'Department-Company Mapping'
const isModalOpen = ref(false)
const currentDept = ref(null)
const searchQuery = ref('')
const selectedCompanyIds = ref([])
const saving = ref(false)

onMounted(() => {
  store.fetchDepartmentsWithMappingCount()
})

const openMappingModal = async (dept) => {
  currentDept.value = dept
  await store.fetchAssignedCompanies(dept.id)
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

const handleSave = async () => {
  saving.value = true
  try {
    await store.updateDepartmentCompanies(currentDept.value.id, selectedCompanyIds.value)
    isModalOpen.value = false
  } catch (err) {
    console.error(err)
  } finally {
    saving.value = false
  }
}

function onPageSizeChange(size) {
  store.pagination.per_page = size
  store.fetchDepartmentsWithMappingCount(1)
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
  padding: 20px;
}

.th {
  border: 1px solid #1e40af;
  padding: 0.75rem 1rem;
  white-space: nowrap;
  background-color: var(--table-header-bg);
  color: var(--table-header-color);
}

.td {
  border: 1px solid #d1d5db;
  padding: 0.75rem 1rem;
  white-space: nowrap;
  background-color: var(--table-body-bg);
  color: var(--table-body-color);
}

:deep(.el-checkbox__label) {
  color: #374151;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

:deep(.el-checkbox.is-checked .el-checkbox__label) {
  color: #2563eb;
}
</style>
