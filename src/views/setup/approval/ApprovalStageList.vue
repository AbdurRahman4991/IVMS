<template>
  <div class="mob">
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-semibold text-gray-700">Approval Stages</h2>
      <div class="inventory-setup-header-actions flex flex-wrap items-center gap-2">
        <SetupPdfDownloadButton entity-name="approvalStage" :title="title" />
        <el-tooltip content="Go Back" placement="top">
          <el-button class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90 font-bold" @click="$router.back()">Back</el-button>
        </el-tooltip>
        <el-tooltip content="Add New Stage" placement="top">
          <el-button 
            class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold hidden md:inline-flex" 
            @click="openModal()"
          >
            + Add Stage
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <div class="bg-white px-3 py-2 border border-gray-200 rounded shadow-sm mt-4 mb-4">
      <el-form :inline="true" :model="store.stageFilters" size="small" class="stage-filter-form">
        <el-form-item label="Search" class="!mb-1">
          <el-input
            v-model="store.stageFilters.SearchTerm"
            placeholder="Search stage..."
            clearable
            class="!w-56"
          />
        </el-form-item>

        <el-form-item label="Sort" class="!mb-1">
          <el-select v-model="store.stageFilters.SortColumn" placeholder="Column" clearable class="!w-40">
            <el-option label="Id" value="Id" />
            <el-option label="Name" value="Name" />
            <el-option label="Probability" value="Probability" />
            <el-option label="Process Level" value="ProcessLevelId" />
          </el-select>
        </el-form-item>

        <el-form-item class="!mb-1">
          <el-select v-model="store.stageFilters.SortDirection" placeholder="Dir" clearable class="!w-24">
            <el-option label="ASC" value="ASC" />
            <el-option label="DESC" value="DESC" />
          </el-select>
        </el-form-item>

        <el-form-item class="!mb-1">
          <el-tooltip content="Clear Filters" placement="top">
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

    <div v-loading="store.loading" class="stage-table-shell hidden md:block mt-2">
      <table class="stage-list-table min-w-full table-fixed border-collapse">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase font-black">
          <tr>
            <th class="th w-[80px] text-center">SL</th>
            <th class="th">Name</th>
            <th class="th w-[120px] text-center">Probability</th>
            <th class="th">Process Level</th>
            <th class="th w-[130px] text-center">Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, index) in store.stages" :key="row.id" class="stage-table-row">
            <td class="td text-center font-semibold text-gray-600">
              {{ (store.stagePagination.current_page - 1) * store.stagePagination.per_page + index + 1 }}
            </td>
            <td class="td font-semibold text-slate-800">{{ row.name }}</td>
            <td class="td text-center">{{ row.probability }}%</td>
            <td class="td">{{ row.processLevelName || row.processLevelId || 'N/A' }}</td>
            <td class="td text-center">
              <div class="flex justify-center gap-1">
                <SetupRecordViewButton entity-name="approvalStage" :record-id="row.id ?? row.Id" :title="title" />
                <el-button size="small" :icon="Edit" class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none" @click="openModal(row, 'edit')" />
                <el-button size="small" :icon="Delete" class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] !border-none" @click="confirmDelete(row.id)" />
              </div>
            </td>
          </tr>
          <tr v-if="!store.loading && store.stages.length === 0">
            <td colspan="5" class="td text-center text-gray-500 py-6">No stages found.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile View -->
    <div v-loading="store.loading" class="md:hidden mt-6 space-y-4 pb-20">
      <div v-for="(row, index) in store.stages" :key="'m-'+row.id" class="bg-white p-4 rounded-xl shadow border border-gray-100">
        <div class="flex justify-between">
          <span class="text-xs font-bold text-gray-400">#{{ index + 1 }}</span>
          <span class="px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">{{ row.probability }}%</span>
        </div>
        <h3 class="font-bold text-gray-800 text-lg uppercase italic mt-1">{{ row.name }}</h3>
        <p class="text-xs text-gray-500">Level: {{ row.processLevelName }}</p>
        <div class="mt-3 flex justify-end gap-2 border-t pt-3">
          <SetupRecordViewButton entity-name="approvalStage" :record-id="row.id ?? row.Id" :title="title" />
          <el-button size="small" class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none" @click="openModal(row, 'edit')">Edit</el-button>
          <el-button size="small" class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] !border-none" @click="confirmDelete(row.id)">Delete</el-button>
        </div>
      </div>
    </div>

    <div v-if="store.stagePagination.total > 0" class="mt-4 flex justify-end">
      <el-pagination
        background
        layout="total, sizes, prev, pager, next"
        :current-page="store.stagePagination.current_page"
        :page-size="store.stagePagination.per_page"
        :total="store.stagePagination.total"
        @current-change="onPageChange"
        @size-change="onSizeChange"
      />
    </div>

    <!-- FAB for Mobile -->
    <div class="md:hidden fixed bottom-6 right-6 z-50">
      <button @click="openModal()" class="w-14 h-14 rounded-full shadow-2xl flex items-center justify-center text-white" style="background-color: var(--add-btn-bg);">
        <el-icon class="text-xl font-black"><Plus /></el-icon>
      </button>
    </div>

    <!-- Modal -->
    <el-dialog :title="isEdit ? 'Edit Stage' : 'Add Stage'" v-model="isModalOpen" width="95%" :style="{ maxWidth: '500px' }" class="stage-dialog" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-position="top">
        <div class="form-card p-4 bg-[#eef5ff] rounded-lg border border-[#d7e6ff]">
          <el-form-item label="Name" prop="name">
            <el-input v-model="form.name" placeholder="Stage name" />
          </el-form-item>
          <el-form-item label="Probability (%)" prop="probability">
            <el-input-number v-model="form.probability" :min="0" :max="100" class="!w-full" />
          </el-form-item>
          <el-form-item label="Process Level" prop="processLevelId">
            <el-select v-model="form.processLevelId" placeholder="Select Level" class="!w-full" filterable>
              <el-option v-for="l in store.processLevels" :key="l.id" :label="l.name" :value="l.id" />
            </el-select>
          </el-form-item>
        </div>
      </el-form>
      <template #footer>
        <el-button @click="isModalOpen = false">Cancel</el-button>
        <el-button class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] !border-none" :loading="store.submitting" @click="saveStage">{{ isEdit ? 'Update' : 'Save' }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import SetupPdfDownloadButton from '@/components/inventory/setup/SetupPdfDownloadButton.vue'
import SetupRecordViewButton from '@/components/inventory/setup/SetupRecordViewButton.vue'
import { ref, reactive, onMounted, watch } from 'vue'
import { useApprovalSetupStore } from '@/stores/approvalSetupStore'
import { Plus, Edit, Delete } from '@element-plus/icons-vue'
import { ElMessageBox } from 'element-plus'
import approvalSetupService from '@/services/approvalSetupService'
import toastr from 'toastr'

const store = useApprovalSetupStore()
const title = 'Approval Stage'
const isModalOpen = ref(false)
const isEdit = ref(false)
const formRef = ref()
const form = reactive({ id: null, name: '', probability: 0, processLevelId: null })

const rules = {
  name: [{ required: true, message: 'Name is required', trigger: 'blur' }],
  probability: [{ required: true, message: 'Required', trigger: 'blur' }],
  processLevelId: [{ required: true, message: 'Required', trigger: 'change' }]
}

const onPageChange = (p) => store.fetchStages(p)
const onSizeChange = (s) => { store.stagePagination.per_page = s; onPageChange(1); }
const resetFilters = () => { store.stageFilters = { SearchTerm: "", SortColumn: "", SortDirection: "" }; onPageChange(1); }

function openModal(row = null) {
  if (row) {
    isEdit.value = true
    form.id = row.id
    form.name = row.name
    form.probability = row.probability
    form.processLevelId = row.processLevelId
  } else {
    isEdit.value = false
    form.id = null; form.name = ''; form.probability = 0; form.processLevelId = null
  }
  isModalOpen.value = true
}

async function saveStage() {
  const valid = await formRef.value.validate()
  if (!valid) return
  store.submitting = true
  try {
    if (isEdit.value) {
      await approvalSetupService.updateStage(form.id, form)
      toastr.success("Stage updated")
    } else {
      await approvalSetupService.createStage(form)
      toastr.success("Stage created")
    }
    isModalOpen.value = false
    onPageChange(1)
  } finally {
    store.submitting = false
  }
}

function confirmDelete(id) {
  ElMessageBox.confirm('Delete this stage?', 'Warning', { type: 'warning' }).then(() => store.deleteStage(id))
}

onMounted(() => {
  store.fetchStages(1)
  store.fetchProcessLevels()
})

let timer = null
watch(() => store.stageFilters.SearchTerm, () => {
  clearTimeout(timer)
  timer = setTimeout(() => onPageChange(1), 350)
})
</script>

<style scoped>
.stage-table-shell {
  width: 100%; border: 1px solid #dbe3ef; border-radius: 8px; background: #fff;
}
.th { border: 1px solid #e2e8f0; padding: 6px 10px; background: var(--table-header-bg); color: var(--table-header-color); white-space: nowrap; font-size: 12px; }
.td { border: 1px solid #f1f5f9; padding: 6px 10px; font-size: 12px; white-space: normal; break-word: break-word; }
.stage-table-row:nth-child(even) .td { background: #f8fafc; }
</style>
