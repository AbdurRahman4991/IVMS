<template>
  <div class="mob pb-10">
    <!-- Action Header (Premium Standard Style) -->
    <div class="flex justify-between items-center mb-4 bg-white p-4 rounded shadow-sm border border-gray-200">
      <div class="flex items-center gap-3">
        <el-tooltip content="Back to Workflow List" placement="top">
          <el-button circle @click="router.push('/approval-setup/workflows')" size="small" class="hover:!bg-gray-100">
            <i class="ri-arrow-left-line !text-gray-700"></i>
          </el-button>
        </el-tooltip>
        <div>
          <h1 class="text-xl font-bold text-gray-800 tracking-tight">{{ isEdit ? 'Edit Workflow' : 'Create Workflow' }}</h1>
          <p class="text-[10px] font-bold text-blue-500 uppercase tracking-widest">Approval Configuration</p>
        </div>
      </div>
      <div class="flex gap-2">
        <el-tooltip content="Save Workflow" placement="top">
          <el-button size="small" class="!bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] border-none hover:opacity-90 font-bold" @click="save">Save</el-button>
        </el-tooltip>
        <el-tooltip content="Discard changes" placement="top">
          <el-button size="small" class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] border-none hover:opacity-90 font-bold min-w-[80px] shadow-sm" @click="router.push('/approval-setup/workflows')">Cancel</el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- Header Grid (bg-[#c0d5e8]) -->
    <div class="bg-[var(--form-header-bg)] p-4 rounded border border-gray-400 shadow-inner mb-4">
      <el-form :model="form" label-position="left" label-width="110px" size="small" class="dense-form">
        <el-row :gutter="15">
          <!-- Column 1 -->
          <el-col :span="8">
            <el-form-item label="Workflow Name:">
              <el-input v-model="form.name" placeholder="Enter name" class="compact-input" />
            </el-form-item>
            <el-form-item label="Document Type:">
              <el-select v-model="form.documentType" placeholder="Select type" class="w-full">
                <el-option label="PR - Purchase Requisition" value="PR" />
                <el-option label="PO - Purchase Order" value="PO" />
                <el-option label="MRR - Material Received" value="MRR" />
                <el-option label="QC - Quality Certificate" value="QC" />
                <el-option label="SR - Store Received" value="SR" />
                <el-option label="IS - Issue Requisition" value="IS" />
              </el-select>
            </el-form-item>
          </el-col>
          <!-- Column 2 -->
          <el-col :span="8">
            <el-form-item label="Department:">
              <el-select v-model="form.department" placeholder="Select department" clearable class="w-full">
                <el-option label="IT" value="IT" />
                <el-option label="HR" value="HR" />
                <el-option label="Finance" value="Finance" />
                <el-option label="Sales" value="Sales" />
              </el-select>
            </el-form-item>
          </el-col>
          <!-- Column 3 (Empty) -->
          <el-col :span="8">
          </el-col>
        </el-row>
      </el-form>
    </div>

    <!-- Steps Builder (Fieldset Style) -->
    <fieldset class="border border-blue-400 p-3 rounded mb-4 bg-white/50">
      <legend class="text-xs font-bold text-blue-800 px-2 uppercase bg-white border border-blue-400 rounded">Approval Steps</legend>
      
      <div class="space-y-3 mt-2">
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
      
      <div class="mt-4 border-t border-dashed border-gray-300 pt-3 flex justify-center">
        <el-tooltip content="Add New Approval Step" placement="top">
          <el-button size="small" class="!bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] border-none hover:opacity-90 font-bold" @click="addStep">
            <i class="ri-add-line mr-1" style="color: var(--primary-btn-color) !important;"></i> Add Step
          </el-button>
        </el-tooltip>
      </div>
    </fieldset>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useApprovalStore } from '@/stores/approvalStore'
import WorkflowStepCard from '@/components/approval/WorkflowStepCard.vue'

const router = useRouter()
const route = useRoute()
const store = useApprovalStore()

const isEdit = computed(() => !!route.params.id)

const form = ref({
  name: '',
  documentType: '',
  department: '',
  steps: [] as any[],
})

onMounted(async () => {
  if (isEdit.value) {
    const data = await store.fetchWorkflow(route.params.id as string)
    form.value = data
  }
})

function addStep() {
  form.value.steps.push({
    id: Date.now().toString(),
    name: '',
    stepNo: form.value.steps.length + 1,
    approverType: 'user',
    approverId: null,
    mode: 'ANYONE',
    minApprovers: 1,
    canReject: true,
    canSendBack: true,
  })
  updateStepNumbers()
}

function removeStep(idx: number) {
  form.value.steps.splice(idx, 1)
  updateStepNumbers()
}

function moveStepUp(idx: number) {
  if (idx > 0) {
    const temp = form.value.steps[idx]
    form.value.steps[idx] = form.value.steps[idx - 1]
    form.value.steps[idx - 1] = temp
    updateStepNumbers()
  }
}

function moveStepDown(idx: number) {
  if (idx < form.value.steps.length - 1) {
    const temp = form.value.steps[idx]
    form.value.steps[idx] = form.value.steps[idx + 1]
    form.value.steps[idx + 1] = temp
    updateStepNumbers()
  }
}

function updateStepNumbers() {
  form.value.steps.forEach((step, index) => {
    step.stepNo = index + 1
  })
}

async function save() {
  if (isEdit.value) {
    await store.updateWorkflow(route.params.id as string, form.value)
  } else {
    await store.createWorkflow(form.value)
  }
  router.push('/approval-setup/workflows')
}
</script>

<style scoped>
/* Tailwind handles most styling */
</style>
