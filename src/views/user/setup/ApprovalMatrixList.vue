<template>
  <div class="mob pb-10">
    <div class="flex justify-between items-center mb-4 bg-white p-4 rounded shadow-sm border border-gray-100">
      <h2 class="text-xl font-semibold text-gray-700 uppercase tracking-tighter italic">Approval Matrix</h2>

      <div class="flex gap-2">
        <el-button class="!bg-[var(--info-btn-bg)] !text-[var(--info-btn-color)] border-none hover:opacity-90 font-bold" @click="$router.back()">Back</el-button>
        <el-button class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold hidden md:inline-flex" @click="router.push('/approval-setup/workflows/create')">
          + New Workflow
        </el-button>
      </div>
    </div>

    <!-- Table Section (Desktop) -->
    <div class="hidden md:block max-h-[550px] overflow-y-auto overflow-x-auto border rounded shadow mt-6 bg-white">
      <table class="min-w-full table-fixed border-collapse text-sm">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] sticky top-0 z-10">
          <tr>
            <th class="th w-[70px] text-center">SL</th>
            <th class="th text-left">Workflow Name</th>
            <th class="th text-left">Document Type</th>
            <th class="th w-[120px] text-center">Status</th>
            <th class="th w-[150px] text-center">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in workflows" :key="row.id">
            <td class="td text-center font-semibold text-gray-800">{{ index + 1 }}</td>
            <td class="td text-gray-800 font-bold">{{ row.name }}</td>
            <td class="td text-gray-500">{{ row.documentType }}</td>
            <td class="td text-center">
              <ApprovalStatusBadge :status="row.status" />
            </td>
            <td class="td text-center">
              <button
                type="button"
                @click="edit(row.id)"
                class="px-3 py-1 bg-[var(--primary-btn-bg)] text-[var(--primary-btn-color)] font-bold rounded mr-2 hover:opacity-90 transition-all shadow-sm text-xs"
              >
                Edit
              </button>
              <button
                type="button"
                @click="remove(row.id)"
                class="px-3 py-1 bg-[var(--danger-btn-bg)] text-[var(--danger-btn-color)] font-bold rounded hover:opacity-90 transition-all shadow-sm text-xs"
              >
                Delete
              </button>
            </td>
          </tr>

          <tr v-if="!workflows || workflows.length === 0">
            <td colspan="5" class="td text-center text-gray-500 py-6 italic">
              No approval workflows configured.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile Card View -->
    <div class="md:hidden mt-6 space-y-4">
      <div v-for="(row, index) in workflows" :key="'card-'+row.id"
           class="bg-white p-4 rounded-xl shadow border border-gray-100 flex flex-col gap-3">
        <div class="flex justify-between items-start">
          <span class="text-xs font-bold text-gray-400">#{{ index + 1 }}</span>
          <ApprovalStatusBadge :status="row.status" />
        </div>
        
        <div class="flex flex-col">
            <h3 class="font-bold text-gray-800 text-lg uppercase italic tracking-tight">{{ row.name }}</h3>
            <span class="text-xs font-bold text-blue-500 uppercase tracking-widest">{{ row.documentType }}</span>
        </div>

        <div class="mt-2 flex justify-end gap-2">
          <el-button 
            size="small"
            class="border-none font-bold shadow-sm"
            style="background-color: var(--primary-btn-bg) !important; color: var(--primary-btn-color) !important;"
            @click="edit(row.id)"
          >
            Edit
          </el-button>
          <el-button 
            size="small"
            class="border-none font-bold shadow-sm"
            style="background-color: var(--danger-btn-bg) !important; color: var(--danger-btn-color) !important;"
            @click="remove(row.id)"
          >
            Delete
          </el-button>
        </div>
      </div>
      <div v-if="!workflows || workflows.length === 0" class="text-center text-gray-500 py-6">
        No workflows found.
      </div>
    </div>

    <!-- Mobile FAB for New Workflow -->
    <div class="md:hidden fixed bottom-6 right-6 z-50">
        <button
            @click="router.push('/approval-setup/workflows/create')"
            class="w-14 h-14 rounded-full shadow-2xl flex items-center justify-center text-white transition-transform active:scale-90 hover:scale-105"
            style="background-color: var(--add-btn-bg) !important;"
        >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-[var(--add-btn-color)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M12 4v16m8-8H4" />
            </svg>
        </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useApprovalStore } from '@/stores/approvalStore'
import ApprovalStatusBadge from '@/components/approval/ApprovalStatusBadge.vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const router = useRouter()
const store = useApprovalStore()
const workflows = ref([])

onMounted(async () => {
  await store.fetchWorkflows()
  workflows.value = store.workflows
})

function edit(id: string) {
  router.push(`/approval-setup/workflows/${id}/edit`)
}

async function remove(id: string) {
  try {
    await ElMessageBox.confirm(
      'Are you sure you want to delete this workflow?',
      'Warning',
      {
        confirmButtonText: 'Yes',
        cancelButtonText: 'Cancel',
        type: 'warning',
      }
    )
    await store.deleteWorkflow(id)
    workflows.value = store.workflows
    ElMessage({
      type: 'success',
      message: 'Workflow deleted successfully',
    })
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('Failed to delete workflow')
    }
  }
}
</script>

<style scoped>
.th {
  border: 1px solid #e2e8f0;
  padding: 0.75rem 1rem;
  white-space: nowrap;
  background-color: var(--table-header-bg);
  color: var(--table-header-color);
  text-transform: uppercase;
  font-weight: 800;
  letter-spacing: -0.025em;
}

.td {
  border: 1px solid #f1f5f9;
  padding: 0.75rem 1rem;
  white-space: nowrap;
  background-color: var(--table-body-bg);
  color: var(--table-body-color);
}
</style>
