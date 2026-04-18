<template>
  <div class="mob">
    <!-- Header Section -->
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-semibold text-gray-700">Approval Workflows</h2>

      <div class="flex gap-2">
        <el-tooltip content="Go Back" placement="top">
          <el-button class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90 font-bold" @click="$router.back()">Back</el-button>
        </el-tooltip>
        <el-tooltip content="Create New Workflow" placement="top">
          <el-button 
            v-can="'approvalToolStripMenuItem'" 
            class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold hidden md:inline-flex" 
            @click="router.push('/approval-setup/workflows/create')"
          >
            + New Workflow
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- Table Section (Desktop) -->
    <div v-loading="loading" class="hidden md:block max-h-[550px] overflow-y-auto overflow-x-auto border rounded shadow mt-6 bg-white text-gray-700">
      <table class="min-w-full table-fixed border-collapse text-sm">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] sticky top-0 z-10 text-[11px] uppercase font-black">
          <tr>
            <th class="th w-[80px] text-center border-gray-100">SL</th>
            <th class="th border-gray-100 font-black">Workflow Name</th>
            <th class="th border-gray-100 font-black">Document Type</th>
            <th class="th w-[130px] border-gray-100 font-black text-center">Status</th>
            <th class="th w-[150px] text-center border-gray-100 font-black">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in workflows" :key="row.id" class="hover:bg-blue-50/20 transition-colors">
            <td class="td text-center font-semibold text-gray-600 bg-gray-50/10">
              {{ index + 1 }}
            </td>

            <td class="td font-bold text-blue-800">
              {{ row.name }}
            </td>
            <td class="td font-mono uppercase text-xs">
              {{ row.documentType }}
            </td>
            <td class="td text-center">
               <ApprovalStatusBadge :status="row.status" />
            </td>

            <td class="td text-center">
              <div class="flex justify-center gap-1">
                <el-tooltip content="Edit Workflow" placement="top">
                  <el-button 
                    v-can="'approvalToolStripMenuItem'"
                    size="small" 
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold" 
                    @click="edit(row.id)"
                  />
                </el-tooltip>
                <el-tooltip content="Delete Workflow" placement="top">
                  <el-button 
                    v-can="'approvalToolStripMenuItem'"
                    size="small" 
                    :icon="Delete"
                    class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold" 
                    @click="remove(row.id)"
                  />
                </el-tooltip>
              </div>
            </td>
          </tr>

          <tr v-if="!loading && workflows.length === 0">
            <td colspan="5" class="td text-center text-gray-500 py-10">
              No workflows found.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile Card View -->
    <div v-loading="loading" class="md:hidden mt-6 space-y-4 pb-20">
      <div v-for="(row, index) in workflows" :key="'card-'+row.id"
           class="bg-white p-4 rounded-xl shadow border border-gray-100 flex flex-col gap-3">
        
        <div class="flex justify-between items-start">
          <span class="text-xs font-bold text-gray-400">#{{ index + 1 }}</span>
          <ApprovalStatusBadge :status="row.status" />
        </div>
        
        <div class="flex flex-col">
            <h3 class="font-bold text-gray-800 text-lg uppercase italic tracking-tight leading-tight">{{ row.name }}</h3>
            <p class="text-[10px] font-bold text-blue-500 uppercase tracking-widest mt-1 italic">{{ row.documentType }}</p>
        </div>

        <div class="mt-2 flex justify-end gap-2 border-t pt-3">
            <el-button 
                v-can="'approvalToolStripMenuItem'"
                size="small"
                class="border-none font-bold shadow-sm"
                style="background-color: var(--edit-btn-bg) !important; color: var(--edit-btn-color) !important;"
                @click="edit(row.id)"
            >
                Edit
            </el-button>
            <el-button 
                v-can="'approvalToolStripMenuItem'"
                size="small"
                class="border-none font-bold shadow-sm"
                style="background-color: var(--danger-btn-bg) !important; color: var(--danger-btn-color) !important;"
                @click="remove(row.id)"
            >
                Delete
            </el-button>
        </div>
      </div>
    </div>

    <!-- Mobile FAB -->
    <div class="md:hidden fixed bottom-6 right-6 z-50" v-can="'approvalToolStripMenuItem'">
        <button
            @click="router.push('/approval-setup/workflows/create')"
            class="w-14 h-14 rounded-full shadow-2xl flex items-center justify-center text-white transition-transform active:scale-90 hover:scale-105"
            style="background-color: var(--add-btn-bg) !important;"
        >
            <el-icon class="text-xl font-black text-[var(--add-btn-color)]"><Plus /></el-icon>
        </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useApprovalStore } from '@/stores/approvalStore'
import { Plus, Edit, Delete } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import ApprovalStatusBadge from '@/components/approval/ApprovalStatusBadge.vue'

const router = useRouter()
const store = useApprovalStore()
const workflows = ref<any[]>([])
const loading = ref(false)

async function loadWorkflows() {
  loading.value = true
  try {
    await store.fetchWorkflows()
    workflows.value = store.workflows
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadWorkflows()
})

function edit(id: string) {
  router.push(`/approval-setup/workflows/${id}/edit`)
}

async function remove(id: string) {
  try {
    await ElMessageBox.confirm(
      'Are you sure you want to delete this workflow? This action cannot be undone.',
      'Delete Warning',
      {
        confirmButtonText: 'Yes, Delete',
        cancelButtonText: 'Cancel',
        type: 'warning',
        center: true,
      }
    )
    await store.deleteWorkflow(id)
    workflows.value = store.workflows
    ElMessage.success('Workflow deleted successfully')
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
    background-color: var(--table-header-bg);
    color: var(--table-header-color);
    text-transform: uppercase;
    font-weight: 700;
}

.td {
    border: 1px solid #f1f5f9;
    padding: 0.75rem 1rem;
    background-color: var(--table-body-bg);
    color: var(--table-body-color);
}
</style>
