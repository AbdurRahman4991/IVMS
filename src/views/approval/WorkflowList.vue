<template>
  <div class="p-6">
    <div class="flex justify-between items-center mb-4">
      <h1 class="text-2xl font-semibold">Approval Workflows</h1>
      <el-tooltip content="Create New Workflow" placement="top">
        <el-button type="primary" @click="router.push('/approval-setup/workflows/create')">
          <i class="ri-add-line mr-1"></i> New Workflow
        </el-button>
      </el-tooltip>
    </div>
    <el-table :data="workflows" class="light-table" :cell-style="{ backgroundColor: 'var(--table-body-bg)', color: 'var(--table-body-color)' }" :header-cell-style="{ backgroundColor: 'var(--table-header-bg)', color: 'var(--table-header-color)' }" style="width: 100%">
      <el-table-column prop="name" label="Workflow Name" />
      <el-table-column prop="documentType" label="Document Type" />
      <el-table-column prop="status" label="Status" width="120">
        <template #default="{ row }">
          <ApprovalStatusBadge :status="row.status" />
        </template>
      </el-table-column>
      <el-table-column label="Actions" width="180" align="center">
        <template #default="{ row }">
          <el-tooltip content="Edit Workflow" placement="top">
            <el-button size="small" @click="edit(row.id)"><i class="ri-edit-line"></i></el-button>
          </el-tooltip>
          <el-tooltip content="Delete Workflow" placement="top">
            <el-button size="small" type="danger" @click="remove(row.id)"><i class="ri-delete-bin-line"></i></el-button>
          </el-tooltip>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useApprovalStore } from '@/stores/approvalStore'
import ApprovalStatusBadge from '@/components/approval/ApprovalStatusBadge.vue'

const router = useRouter()
const store = useApprovalStore()
const workflows = ref([])

onMounted(async () => {
  await store.fetchWorkflows()
  workflows.value = store.workflows
})

import { ElMessage, ElMessageBox } from 'element-plus'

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
/* No additional styles – rely on Tailwind and CSS variables */
</style>
