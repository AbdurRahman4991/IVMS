<template>
  <div class="mob">
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-semibold text-gray-700">Item Group Lists</h2>

      <div class="flex gap-2">
        <el-tooltip content="Go Back" placement="top">
          <el-button
            class="!bg-[var(--list-btn-bg)] !text-[var(--list-btn-color)] border-none hover:opacity-90 font-bold"
            @click="$router.back()"
          >
            Back
          </el-button>
        </el-tooltip>
        <el-tooltip :content="'Add New ' + title" placement="top">
          <el-button
            v-can:add="'itemMasterToolStripMenuItem'"
            class="!bg-[var(--add-btn-bg)] !text-[var(--add-btn-color)] border-none hover:opacity-90 font-bold hidden md:inline-flex"
            @click="openModal()"
          >
            + Add {{ title }}
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <div
      v-loading="store.loading"
      class="hidden md:block max-h-[550px] overflow-y-auto overflow-x-auto border rounded shadow mt-6 bg-white text-gray-700"
    >
      <table class="min-w-full table-fixed border-collapse text-sm">
        <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] sticky top-0 z-10 text-[11px] uppercase font-black">
          <tr>
            <th class="th w-[70px] text-center">SL</th>
            <th v-for="field in groupFields" :key="field.key" class="th">
              {{ field.label }}
            </th>
            <th class="th w-[130px] text-center">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr
            v-for="(row, index) in (store.groups ?? [])"
            :key="row.id ?? index"
            class="hover:bg-blue-50/20 transition-colors"
          >
            <td class="td text-center font-semibold text-gray-600 bg-gray-50/10">
              {{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}
            </td>

            <td v-for="field in groupFields" :key="field.key" class="td font-mono">
              <template v-if="field.key === 'status'">
                <span
                  :class="String(row?.status) === '1'
                    ? 'text-green-600 font-bold uppercase text-[10px]'
                    : 'text-red-600 font-bold uppercase text-[10px]'"
                >
                  {{ String(row?.status) === '1' ? 'Active' : 'Inactive' }}
                </span>
              </template>
              <template v-else>
                {{ row?.[field.key] || '-' }}
              </template>
            </td>

            <td class="td text-center">
              <div class="flex justify-center gap-1">
                <el-tooltip content="Edit Group" placement="top">
                  <el-button
                    v-can:edit="'itemMasterToolStripMenuItem'"
                    size="small"
                    :icon="Edit"
                    class="!bg-[var(--edit-btn-bg)] !text-[var(--edit-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold"
                    @click="openModal(row)"
                  />
                </el-tooltip>
                <el-tooltip content="Delete Group" placement="top">
                  <el-button
                    v-can:delete="'itemMasterToolStripMenuItem'"
                    size="small"
                    :icon="Delete"
                    class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] !border-none hover:opacity-90 shadow-sm transition-all font-bold"
                    @click="handleDelete(row.id)"
                  />
                </el-tooltip>
              </div>
            </td>
          </tr>

          <tr v-if="!store.loading && (!store.groups || store.groups.length === 0)">
            <td :colspan="groupFields.length + 2" class="td text-center text-gray-500 py-6">
              No item groups found.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-loading="store.loading" class="md:hidden mt-6 space-y-4 pb-20">
      <div
        v-for="(row, index) in (store.groups ?? [])"
        :key="'card-' + (row.id ?? index)"
        class="bg-white p-4 rounded-xl shadow border border-gray-100 flex flex-col gap-3"
      >
        <div class="flex justify-between items-start">
          <span class="text-xs font-bold text-gray-400">
            #{{ (store.pagination.current_page - 1) * store.pagination.per_page + index + 1 }}
          </span>
          <span
            :class="String(row?.status) === '1'
              ? 'px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-green-100 text-green-700'
              : 'px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-red-100 text-red-700'"
          >
            {{ String(row?.status) === '1' ? 'Active' : 'Inactive' }}
          </span>
        </div>

        <div class="flex flex-col">
          <p v-if="row.code" class="text-[10px] font-bold text-blue-500 uppercase tracking-widest">
            {{ row.code }}
          </p>
          <h3 class="font-bold text-gray-800 text-lg uppercase italic tracking-tight">
            {{ row.name || '-' }}
          </h3>
          <p v-if="row.remarks" class="text-xs text-gray-500 font-medium italic mb-1">
            {{ row.remarks }}
          </p>
        </div>

        <div class="mt-2 flex justify-end gap-2 border-t pt-3">
          <el-button
            v-can:edit="'itemMasterToolStripMenuItem'"
            size="small"
            class="border-none font-bold shadow-sm"
            style="background-color: var(--edit-btn-bg) !important; color: var(--edit-btn-color) !important;"
            @click="openModal(row)"
          >
            Edit
          </el-button>
          <el-button
            v-can:delete="'itemMasterToolStripMenuItem'"
            size="small"
            class="border-none font-bold shadow-sm"
            style="background-color: var(--danger-btn-bg) !important; color: var(--danger-btn-color) !important;"
            @click="handleDelete(row.id)"
          >
            Delete
          </el-button>
        </div>
      </div>

      <div v-if="!store.loading && store.groups.length === 0" class="text-center py-20 text-gray-400 italic">
        No records found.
      </div>
    </div>

    <div v-if="(store.pagination?.total ?? 0) > 0" class="mt-4 flex justify-end">
      <el-pagination
        background
        layout="prev, pager, next, total"
        :current-page="store.pagination.current_page"
        :page-size="store.pagination.per_page"
        :total="store.pagination.total"
        @current-change="onPageChange"
      />
    </div>

    <el-dialog
      :title="isEdit ? 'Edit Item Group' : 'Add Item Group'"
      v-model="isModalOpen"
      width="760px"
      class="group-dialog"
      :close-on-click-modal="false"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="140px"
        class="group-form"
      >
        <div class="form-card">
          <el-row :gutter="16">
            <el-col :xs="24" :md="24">
              <el-form-item label="Code" prop="code">
                <el-input v-model="form.code" placeholder="Enter group code" />
              </el-form-item>
              <p v-if="store.errors?.code" class="text-xs text-red-500 mt-1 mb-3">
                {{ store.errors.code[0] || store.errors.code }}
              </p>

              <el-form-item label="Name" prop="name">
                <el-input v-model="form.name" placeholder="Enter group name" />
              </el-form-item>
              <p v-if="store.errors?.name" class="text-xs text-red-500 mt-1 mb-3">
                {{ store.errors.name[0] || store.errors.name }}
              </p>

              <el-form-item label="Remarks" prop="remarks">
                <el-input
                  v-model="form.remarks"
                  type="textarea"
                  :rows="3"
                  resize="none"
                  placeholder="Enter remarks"
                />
              </el-form-item>

              <el-form-item label="Status" prop="active">
                <el-checkbox v-model="form.active">Active ?</el-checkbox>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </el-form>

      <template #footer>
        <el-tooltip content="Cancel and Close" placement="top">
          <el-button
            class="!bg-[var(--cancel-btn-bg)] !text-[var(--cancel-btn-color)] border-none hover:opacity-90 font-bold px-6"
            @click="isModalOpen = false"
          >
            Cancel
          </el-button>
        </el-tooltip>
        <el-tooltip :content="isEdit ? 'Update Group' : 'Save Group'" placement="top">
          <el-button
            class="!bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold px-8 shadow-sm"
            @click="saveGroup"
            :loading="saving || store.submitting"
          >
            {{ isEdit ? 'Update' : 'Save' }}
          </el-button>
        </el-tooltip>
      </template>
    </el-dialog>

    <div class="md:hidden fixed bottom-6 right-6 z-50" v-can:add="'itemMasterToolStripMenuItem'">
      <button
        @click="openModal()"
        class="w-14 h-14 rounded-full shadow-2xl flex items-center justify-center text-white transition-transform active:scale-90 hover:scale-105"
        style="background-color: var(--add-btn-bg) !important;"
      >
        <el-icon class="text-xl font-black text-[var(--add-btn-color)]"><Plus /></el-icon>
      </button>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Delete, Edit, Plus } from '@element-plus/icons-vue'
import { useItemGroupStore } from '@/stores/inventory/setup/itemGroupStore'

const store = useItemGroupStore()
const title = 'Item Group'

const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false)
const formRef = ref(null)

const form = reactive({
  id: null,
  code: '',
  name: '',
  remarks: '',
  active: true,
})

const rules = {
  name: [{ required: true, message: 'Name is required', trigger: 'blur' }],
}

const groupFields = [
  { key: 'code', label: 'Code' },
  { key: 'name', label: 'Name' },
  { key: 'remarks', label: 'Remarks' },
  { key: 'status', label: 'Status' },
]

function activeToStatus(active) {
  return active ? '1' : '0'
}

function statusToActive(status) {
  return String(status ?? '1') === '1'
}

function resetForm() {
  Object.assign(form, {
    id: null,
    code: '',
    name: '',
    remarks: '',
    active: true,
  })
  store.clearErrors()
  formRef.value?.clearValidate?.()
}

function handleDialogClose() {
  resetForm()
  isEdit.value = false
}

async function openModal(item = null) {
  resetForm()

  if (item?.id) {
    isEdit.value = true
    try {
      const details = await store.getItemGroup(item.id)
      Object.assign(form, {
        id: details.id,
        code: details.code ?? '',
        name: details.name ?? '',
        remarks: details.remarks ?? '',
        active: statusToActive(details.status),
      })
    } catch {
      return
    }
  } else {
    isEdit.value = false
  }

  isModalOpen.value = true
}

function onPageChange(page) {
  store.fetchItemGroups(page)
}

async function saveGroup() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  try {
    const payload = {
      id: form.id,
      name: form.name.trim(),
      status: activeToStatus(form.active),
    }

    if (form.code?.trim()) payload.code = form.code.trim()
    if (form.remarks?.trim()) payload.remarks = form.remarks.trim()

    if (isEdit.value) {
      await store.updateItemGroup(payload)
      ElMessage.success('Item Group updated successfully!')
    } else {
      await store.addItemGroup(payload)
      ElMessage.success('Item Group added successfully!')
    }

    isModalOpen.value = false

    const currentPage = store.pagination?.current_page ?? 1
    const targetPage = isEdit.value ? currentPage : 1
    await store.fetchItemGroups(targetPage)
    resetForm()
  } catch (error) {
    ElMessage.error(store.error || error?.response?.data?.message || error?.message || 'Something went wrong!')
  } finally {
    saving.value = false
  }
}

async function handleDelete(id) {
  try {
    await ElMessageBox.confirm('Are you sure to delete this item group?', 'Warning', {
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      type: 'warning',
    })

    await store.deleteItemGroup(id)
    ElMessage.success('Item group deleted successfully!')

    const hasDataOnCurrentPage = store.groups.length > 0
    const currentPage = store.pagination?.current_page ?? 1
    const nextPage = hasDataOnCurrentPage ? currentPage : Math.max(currentPage - 1, 1)
    await store.fetchItemGroups(nextPage)
  } catch (error) {
    if (error !== 'cancel' && error !== 'close') {
      ElMessage.error(store.error || error?.response?.data?.message || error?.message || 'Delete failed')
    }
  }
}

onMounted(async () => {
  try {
    await store.fetchItemGroups(1)
  } catch (error) {
    ElMessage.error(store.error || error?.response?.data?.message || 'Failed to load item groups')
  }
})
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

.group-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 14px;
}

.group-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.group-form :deep(.el-form-item__label) {
  font-weight: 600;
}
</style>
