<template>
  <div class="mob !pt-2">
    <!-- Header & Filters Combined -->
    <div class="bg-white px-3 py-1 border border-gray-200 rounded shadow-sm mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 !mt-0">
      <!-- Title & Filters Wrapper -->
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <!-- Title -->
        <h2 class="text-base font-bold text-gray-700 whitespace-nowrap">Unified Approval Setup</h2>

        <!-- Filters Form -->
        <el-form :inline="true" size="small" class="unified-setup-filter-form flex flex-wrap items-center gap-x-2 gap-y-1 !mb-0">
          <el-form-item label="Transaction Type" class="!mb-0">
            <el-select
              v-model="selectedTransactionTypeId"
              placeholder="Select Type"
              class="!w-64"
              filterable
              @change="loadSetup"
            >
              <el-option
                v-for="s in processStore.items"
                :key="s.id"
                :label="`${s.processName} (${s.shortName}) - ${getFlowStatus(s)}`"
                :value="s.id"
              />
            </el-select>
          </el-form-item>

          <el-form-item v-if="selectedTransactionTypeId" label="Flow Status" class="!mb-0">
            <el-tag :type="flowStatusTagType" effect="dark" class="font-bold min-w-24 text-center">
              {{ currentFlowStatus }}
            </el-tag>
          </el-form-item>
          
          <el-form-item label="Approval On" class="!mb-0">
            <el-switch
              v-model="store.currentUnifiedSetup.isApprovalOn"
              active-text="ON"
              inactive-text="OFF"
              :disabled="!canEditCurrentFlow"
              @click="warnIfCurrentFlowLocked"
            />
          </el-form-item>

          <el-form-item class="!mb-0">
            <el-button type="primary" @click="loadSetup" :loading="store.loading">Load</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- Actions Wrapper -->
      <div class="inventory-setup-header-actions flex flex-wrap items-center gap-2">
        <SetupPdfDownloadButton entity-name="approvalStage" :title="title" />
        <el-button class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none font-bold px-3" size="small" @click="$router.back()">Back</el-button>
      </div>
    </div>

    <div v-if="selectedTransactionTypeId" class="bg-white p-4 border border-gray-200 rounded shadow-sm relative min-h-[400px]">
      <div class="flex flex-wrap justify-between items-center gap-3 mb-4">
        <div>
          <h3 class="font-bold text-gray-600 uppercase tracking-wider">Approval Steps</h3>
          <p v-if="!canEditCurrentFlow" class="text-xs text-amber-600 font-semibold mt-1">
            This flow is {{ currentFlowStatus.toLowerCase() }}. Only Draft flows can be edited or deleted.
          </p>
        </div>
        <div class="flex gap-2">
          <!-- <el-button type="danger" size="small" :disabled="!canDeleteCurrentFlow" @click="deleteFlow">Delete Flow</el-button> -->
          <el-button type="success" size="small" :disabled="!canEditCurrentFlow" @click="addStep">+ Add Step</el-button>
        </div>
      </div>

      <div v-loading="store.loading" class="steps-table-shell overflow-x-auto">
        <table class="w-full border-collapse">
          <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] uppercase font-black text-[11px]">
            <tr>
              <th class="p-2 border border-gray-200 w-12 text-center">SL</th>
              <th class="p-2 border border-gray-200">User</th>
              <th class="p-2 border border-gray-200">Process Level</th>
              <th class="p-2 border border-gray-200 text-center">Status</th>
              <th class="p-2 border border-gray-200 w-48 text-center">Action</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(step, index) in store.currentUnifiedSetup.steps" :key="index" class="hover:bg-gray-50">
              <td class="p-2 border border-gray-200 text-center font-bold text-gray-500">{{ index + 1 }}</td>
              <td class="p-2 border border-gray-200">
                <div class="flex items-center gap-2">
                  <el-select v-model="step.userId" placeholder="Select User" class="!w-full" filterable size="small" :disabled="!canEditCurrentFlow" @change="(val) => updateUserName(step, val)">
                    <el-option v-for="u in userStore.users" :key="u.id" :label="u.username || u.name" :value="u.id" />
                  </el-select>
                  <el-tag v-if="isFinalStep(index)" type="success" size="small" effect="light">Final Approver</el-tag>
                </div>
              </td>
              <td class="p-2 border border-gray-200">
                <el-select v-model="step.processLevelId" placeholder="Select Level" class="!w-full" filterable size="small" :disabled="!canEditCurrentFlow" @change="(val) => updateLevelName(step, val)">
                  <el-option v-for="l in store.processLevels" :key="l.id" :label="l.name" :value="l.id" />
                </el-select>
              </td>
              <td class="p-2 border border-gray-200 text-center">
                <el-switch v-model="step.isActive" size="small" :disabled="!canEditCurrentFlow" />
              </td>
              <td class="p-2 border border-gray-200 text-center">
                <div class="flex justify-center gap-1">
                  <el-button :disabled="!canEditCurrentFlow || index === 0" size="small" :icon="Top" @click="moveUp(index)" />
                  <el-button :disabled="!canEditCurrentFlow || index === store.currentUnifiedSetup.steps.length - 1" size="small" :icon="Bottom" @click="moveDown(index)" />
                  <el-button type="danger" size="small" :disabled="!canEditCurrentFlow" :icon="Delete" @click="removeStep(index)" />
                </div>
              </td>
            </tr>
            <tr v-if="store.currentUnifiedSetup.steps.length === 0">
              <td colspan="5" class="p-8 text-center text-gray-400 italic">No steps defined. Add at least one step.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="mt-6 flex justify-end">
        <el-button 
          size="large" 
          class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] !border-none font-bold px-10" 
          :loading="store.submitting"
          :disabled="!canEditCurrentFlow"
          @click="saveSetup"
        >
          Save Approval Configuration
        </el-button>
      </div>
    </div>
    
    <div v-else class="flex flex-col items-center justify-center p-20 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
        <el-icon class="text-6xl text-gray-300"><InfoFilled /></el-icon>
        <p class="mt-4 text-gray-500 font-medium">Please select a transaction type to manage approval steps.</p>
    </div>
  </div>
</template>

<script setup>
import SetupPdfDownloadButton from '@/components/inventory/setup/SetupPdfDownloadButton.vue'
import { computed, ref, onMounted } from 'vue'
import { useApprovalSetupStore } from '@/stores/approvalSetupStore'
import { useApprovalProcessStore } from '@/stores/setup/approvalProcessStore'
import { useUserStore } from '@/stores/user/userStore'
import { Top, Bottom, Delete, InfoFilled } from '@element-plus/icons-vue'
import toastr from 'toastr'
import Swal from 'sweetalert2'

const store = useApprovalSetupStore()
const processStore = useApprovalProcessStore()
const userStore = useUserStore()
const title = 'Unified Approval Setup'
const selectedTransactionTypeId = ref(null)
const blockedFlowText = 'এই approval flow running আছে। Complete অথবা Back করে Draft করলে edit/delete করা যাবে।'

const getSelectedApprovalProcessId = () => {
  const id = Number(selectedTransactionTypeId.value)
  return Number.isFinite(id) && id > 0 ? id : null
}

const normalizeFlowStatus = (flow = {}) => {
  const explicitStatus = String(flow.status ?? flow.Status ?? '').trim()
  if (explicitStatus) return explicitStatus
  if (flow.isRunning === true || flow.IsRunning === true) return 'Running'
  if (flow.canEdit === false || flow.CanEdit === false) return 'Running'
  return 'Draft'
}

const selectedFlow = computed(() => {
  const approvalProcessId = getSelectedApprovalProcessId()
  return processStore.items.find(item => Number(item.id) === approvalProcessId) || {}
})

const currentSetupFlow = computed(() => {
  const setup = store.currentUnifiedSetup || {}
  const approvalProcessId = getSelectedApprovalProcessId()
  return Number(setup.approvalProcessId) === approvalProcessId ? setup : {}
})
const currentFlowStatus = computed(() => normalizeFlowStatus({
  ...selectedFlow.value,
  ...currentSetupFlow.value
}))

const getFlowStatus = (flow) => normalizeFlowStatus(flow)
const isDraftStatus = (status) => String(status || '').trim().toLowerCase() === 'draft'
const canEditCurrentFlow = computed(() => {
  const setup = currentSetupFlow.value
  const flow = selectedFlow.value
  if (setup.canEdit === false || setup.CanEdit === false || flow.canEdit === false || flow.CanEdit === false) return false
  if (setup.isRunning === true || setup.IsRunning === true || flow.isRunning === true || flow.IsRunning === true) return false
  return isDraftStatus(currentFlowStatus.value)
})
const canDeleteCurrentFlow = computed(() => {
  const setup = currentSetupFlow.value
  const flow = selectedFlow.value
  if (setup.canDelete === false || setup.CanDelete === false || flow.canDelete === false || flow.CanDelete === false) return false
  return canEditCurrentFlow.value
})
const flowStatusTagType = computed(() => {
  const status = currentFlowStatus.value.toLowerCase()
  if (status === 'draft') return 'info'
  if (status === 'completed') return 'success'
  return 'warning'
})

const loadSetup = () => {
  const approvalProcessId = getSelectedApprovalProcessId()
  if (approvalProcessId) {
    store.fetchUnifiedSetup(approvalProcessId)
  }
}

const warnIfCurrentFlowLocked = () => {
  if (canEditCurrentFlow.value) return false
  showBlockedAlert()
  return true
}

const showBlockedAlert = () => Swal.fire({
  title: 'Action Blocked',
  text: blockedFlowText,
  icon: 'warning'
})

const addStep = () => {
  if (warnIfCurrentFlowLocked()) return
  store.currentUnifiedSetup.steps.push({
    id: 0,
    userId: null,
    userName: '',
    processLevelId: null,
    processLevelName: '',
    isActive: true,
    isFinalApprover: 0
  })
}

const removeStep = (index) => {
  if (warnIfCurrentFlowLocked()) return
  store.currentUnifiedSetup.steps.splice(index, 1)
}

const moveUp = (index) => {
  if (warnIfCurrentFlowLocked()) return
  if (index > 0) {
    const arr = store.currentUnifiedSetup.steps
    ;[arr[index - 1], arr[index]] = [arr[index], arr[index - 1]]
  }
}

const moveDown = (index) => {
  if (warnIfCurrentFlowLocked()) return
  const arr = store.currentUnifiedSetup.steps
  if (index < arr.length - 1) {
    ;[arr[index], arr[index + 1]] = [arr[index + 1], arr[index]]
  }
}

const updateUserName = (step, val) => {
  const user = userStore.users.find(u => u.id === val)
  step.userName = user ? (user.username || user.name) : ''
}

const updateLevelName = (step, val) => {
  const level = store.processLevels.find(l => l.id === val)
  step.processLevelName = level ? level.name : ''
}

const isFinalStep = (index) => index === store.currentUnifiedSetup.steps.length - 1

const saveSetup = async () => {
  const setup = store.currentUnifiedSetup
  const approvalProcessId = getSelectedApprovalProcessId()
  if (!approvalProcessId) return toastr.error("Select transaction type")
  if (warnIfCurrentFlowLocked()) return
  
  if (setup.isApprovalOn) {
    if (setup.steps.length === 0) return toastr.error("At least one step required when approval is ON")
    for (let i = 0; i < setup.steps.length; i++) {
      if (!setup.steps[i].userId || !setup.steps[i].processLevelId) {
        return toastr.error(`Step ${i + 1} is incomplete`)
      }
    }
    // Check duplicates
    const unique = new Set(setup.steps.map(s => `${s.userId}-${s.processLevelId}`))
    if (unique.size !== setup.steps.length) return toastr.error("Duplicate user + level steps not allowed")
  }

  const payload = {
    approvalProcessId,
    isApprovalOn: setup.isApprovalOn,
    steps: setup.steps.map((s, idx) => ({
      Id: Number(s.id || 0),
      ApprovalStage: idx + 1,
      userId: Number(s.userId),
      processLevelId: Number(s.processLevelId),
      IsFinalApprover: idx === setup.steps.length - 1 ? 1 : 0,
      isActive: s.isActive !== false
    }))
  }

  await store.saveUnifiedSetup(payload)
  await processStore.fetchItems(processStore.pagination.current_page || 1)
}

const deleteFlow = async () => {
  const approvalProcessId = getSelectedApprovalProcessId()
  if (!approvalProcessId) return toastr.error("Select transaction type")

  if (!canDeleteCurrentFlow.value) {
    await showBlockedAlert()
    return
  }

  const result = await Swal.fire({
    title: 'Delete Approval Flow?',
    text: 'This draft approval flow will be deleted.',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Yes, delete',
    cancelButtonText: 'Cancel',
    confirmButtonColor: '#d33'
  })

  if (!result.isConfirmed) return

  const deleted = await processStore.deleteItem(approvalProcessId)
  if (deleted) {
    selectedTransactionTypeId.value = null
    store.currentUnifiedSetup = {
      approvalProcessId: null,
      isApprovalOn: false,
      status: 'Draft',
      isRunning: false,
      canEdit: true,
      canDelete: true,
      steps: []
    }
  }
}

onMounted(() => {
  processStore.filters.PageSize = 1000
  processStore.fetchItems(1)
  store.fetchProcessLevels()
  userStore.pagination.per_page = 1000 // Ensure we get enough users for the dropdown
  userStore.fetchUsers()
})
</script>

<style scoped>
.steps-table-shell {
  border: 1px solid #eee; border-radius: 4px;
}
th { font-size: 11px; font-weight: 800; background: var(--table-header-bg); color: var(--table-header-color); }

.unified-setup-filter-form :deep(.el-form-item) {
  margin-right: 8px;
  margin-bottom: 0 !important;
}

.unified-setup-filter-form :deep(.el-form-item__label) {
  padding-right: 4px;
  font-size: 12px;
  font-weight: 600;
}
</style>
