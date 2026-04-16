<template>
  <div class="mob pb-20">
    <!-- Action Header (Premium Standard Style) -->
    <div class="flex justify-between items-center mb-6 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
      <div class="flex items-center gap-3">
        <el-tooltip content="Back to Workflow List" placement="top">
          <el-button @click="router.push('/approval-setup/workflows')" class="!bg-gray-50 !text-gray-600 border border-gray-200 hover:!bg-gray-100 font-bold px-3">
            <el-icon class="mr-1"><ArrowLeft /></el-icon> Back
          </el-button>
        </el-tooltip>
        <div class="h-8 w-[1px] bg-gray-200 mx-1"></div>
        <div>
          <h1 class="text-xl font-black text-gray-800 tracking-tight uppercase italic">{{ isEdit ? 'Edit Workflow' : 'Create New Workflow' }}</h1>
          <p class="text-[10px] font-bold text-blue-500 uppercase tracking-widest leading-none">Approval Configuration</p>
        </div>
      </div>
      <div class="flex gap-2">
        <el-tooltip content="Discard changes" placement="top">
          <el-button class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold px-6 shadow-sm" @click="router.push('/approval-setup/workflows')">Discard</el-button>
        </el-tooltip>
        <el-tooltip :content="isEdit ? 'Update Workflow' : 'Save Workflow'" placement="top">
          <el-button class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold px-8 shadow-sm" @click="save" :loading="store.loading">
            {{ isEdit ? 'Update Workflow' : 'Save Workflow' }}
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- Workflow Configuration Card -->
    <div class="bg-[#eef5ff] p-6 rounded-2xl border border-[#d7e6ff] shadow-sm mb-6">
      <div class="flex items-center gap-2 mb-4">
          <div class="w-2 h-6 bg-blue-600 rounded-full"></div>
          <h2 class="text-sm font-black text-blue-900 uppercase tracking-wider italic">General Configuration</h2>
      </div>
      
      <el-form :model="form" label-position="top" size="default" class="premium-form">
        <el-row :gutter="20">
          <el-col :xs="24" :md="10">
            <el-form-item label="Workflow Name">
              <el-input v-model="form.name" placeholder="e.g. Standard Procurement Approval" class="premium-input" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="7">
            <el-form-item label="Document Type">
              <el-select v-model="form.documentType" placeholder="Select type" class="w-full premium-select">
                <el-option label="PR - Purchase Requisition" value="PR" />
                <el-option label="PO - Purchase Order" value="PO" />
                <el-option label="MRR - Material Received" value="MRR" />
                <el-option label="QC - Quality Certificate" value="QC" />
                <el-option label="SR - Store Received" value="SR" />
                <el-option label="IS - Issue Requisition" value="IS" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="7">
            <el-form-item label="Primary Department">
              <el-select v-model="form.department" placeholder="Select department" clearable class="w-full premium-select">
                <el-option v-for="dept in departments" :key="dept" :label="dept" :value="dept" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <!-- Steps Builder Section -->
    <div class="mt-8">
      <div class="flex justify-between items-center mb-4 px-2">
        <div class="flex items-center gap-2">
            <div class="w-2 h-6 bg-blue-600 rounded-full"></div>
            <h2 class="text-sm font-black text-blue-900 uppercase tracking-wider italic">Approval Workflow Steps</h2>
        </div>
        
        <el-tooltip content="Add New Approval Step" placement="top">
          <el-button class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold px-6 shadow-md" @click="addStep">
            <el-icon class="mr-1"><Plus /></el-icon> Add Step
          </el-button>
        </el-tooltip>
      </div>
      
      <div v-if="form.steps.length === 0" class="bg-gray-50 border-2 border-dashed border-gray-200 rounded-2xl p-12 text-center">
          <el-icon class="text-4xl text-gray-300 mb-2"><Operation /></el-icon>
          <p class="text-gray-400 font-bold">No steps defined. Click "Add Step" to begin building your workflow.</p>
      </div>

      <div class="space-y-4">
        <WorkflowStepCard 
          v-for="(step, idx) in form.steps" 
          :key="step.id" 
          :step="form.steps[idx]" 
          :is-first="idx === 0" 
          :is-last="idx === form.steps.length - 1" 
          @remove="removeStep(idx)" 
          @move-up="moveStepUp(idx)" 
          @move-down="moveStepDown(idx)" 
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useApprovalStore } from '@/stores/approvalStore'
import WorkflowStepCard from '@/components/approval/WorkflowStepCard.vue'
import { ArrowLeft, Plus, Operation } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const router = useRouter()
const route = useRoute()
const store = useApprovalStore()

const departments = ['IT', 'HR', 'Finance', 'Sales', 'Procurement', 'Inventory', 'Production']

const isEdit = computed(() => !!route.params.id)

const form = ref({
  name: '',
  documentType: '',
  department: '',
  steps: [] as any[],
  status: 'ACTIVE'
})

onMounted(async () => {
  if (isEdit.value) {
    try {
        const data = await store.fetchWorkflow(route.params.id as string)
        if (data) {
            form.value = { ...data }
            if (!form.value.steps) form.value.steps = []
        }
    } catch (e) {
        ElMessage.error('Failed to load workflow data')
        router.push('/approval-setup/workflows')
    }
  }
})

function addStep() {
  form.value.steps.push({
    id: 'temp-' + Date.now(),
    name: '',
    stepNo: form.value.steps.length + 1,
    approverType: 'user',
    approverId: null,
    mode: 'ANYONE',
    minApprovers: 1,
    canReject: true,
    canSendBack: true,
  })
}

function removeStep(idx: number) {
  form.value.steps.splice(idx, 1)
  updateStepNumbers()
}

function moveStepUp(idx: number) {
  if (idx > 0) {
    const arr = [...form.value.steps]
    const temp = arr[idx]
    arr[idx] = arr[idx - 1]
    arr[idx - 1] = temp
    form.value.steps = arr
    updateStepNumbers()
  }
}

function moveStepDown(idx: number) {
  if (idx < form.value.steps.length - 1) {
    const arr = [...form.value.steps]
    const temp = arr[idx]
    arr[idx] = arr[idx + 1]
    arr[idx + 1] = temp
    form.value.steps = arr
    updateStepNumbers()
  }
}

function updateStepNumbers() {
  form.value.steps.forEach((step, index) => {
    step.stepNo = index + 1
  })
}

async function save() {
  if (!form.value.name || !form.value.documentType) {
      ElMessage.warning('Please provide a workflow name and document type.')
      return
  }

  try {
    if (isEdit.value) {
      await store.updateWorkflow(route.params.id as string, form.value)
      ElMessage.success('Workflow updated successfully')
    } else {
      await store.createWorkflow(form.value)
      ElMessage.success('Workflow created successfully')
    }
    router.push('/approval-setup/workflows')
  } catch (e) {
    console.error(e)
  }
}
</script>

<style scoped>
.premium-form :deep(.el-form-item__label) {
    font-weight: 800 !important;
    text-transform: uppercase !important;
    font-size: 11px !important;
    letter-spacing: 0.05em !important;
    color: #374151 !important;
    margin-bottom: 4px !important;
}

.premium-input :deep(.el-input__wrapper),
.premium-select :deep(.el-input__wrapper) {
    border-radius: 10px !important;
    box-shadow: 0 2px 4px rgba(0,0,0,0.02) !important;
}

.mob {
    max-width: 1000px;
    margin: 0 auto;
}
</style>
