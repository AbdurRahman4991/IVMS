<template>
  <div class="mob">
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-semibold text-gray-700">PO Terms & Conditions</h2>

      <el-button v-can="'user-list'" type="primary" @click="openModal()">
        + Add PO Terms
      </el-button>
    </div>

    <!-- Table (same design) -->
    <div class="max-h-[550px] overflow-y-auto overflow-x-auto border rounded shadow mt-6">
      <table class="min-w-full table-fixed border-collapse text-sm">
        <thead class="bg-secondary text-white sticky top-0 z-10">
          <tr>
            <th class="th w-[70px] text-center">SL</th>
            <th class="th">Company</th>
            <th class="th">Terms Condition</th>
            <th class="th w-[120px] text-center">Status</th>
            <th class="th w-[120px] text-center">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in (store.poTerms ?? [])" :key="row.id ?? index">
            <td class="td text-center font-semibold text-gray-800">
              {{ index + 1 }}
            </td>

            <td class="td font-mono text-gray-800">
              {{ row?.company_id ?? '' }}
            </td>

            <td class="td font-mono text-gray-800">
              {{ row?.terms_condition ?? '' }}
            </td>

            <td class="td text-center">
              <span
                :class="String(row?.status) === '1'
                  ? 'text-green-600 font-bold'
                  : 'text-red-600 font-bold'"
              >
                {{ String(row?.status) === '1' ? 'Active' : 'Inactive' }}
              </span>
            </td>

            <td class="td text-center" v-can="'user-edit'">
              <button
                type="button"
                @click="openModal(row)"
                class="px-2 py-1 bg-secondary text-white rounded"
              >
                Edit
              </button>
            </td>
          </tr>

          <tr v-if="!store.poTerms || store.poTerms.length === 0">
            <td colspan="5" class="td text-center text-gray-500 py-6">
              No PO terms found.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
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

    <!-- MODAL (same design) -->
    <el-dialog
      :title="isEdit ? 'Edit PO Terms' : 'Add PO Terms'"
      v-model="isModalOpen"
      width="1200px"
      class="po-terms-dialog"
      :close-on-click-modal="false"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="140px"
        class="po-terms-form"
      >
        <div class="form-card">
          <el-row :gutter="16">
            <el-col :xs="24" :md="24">

              <!-- Company (optional - remove if not needed) -->
              <el-form-item label="Company" prop="company_id">
                <el-select
                  v-model="form.company_id"
                  class="w-full"
                  placeholder="Select company"
                  filterable
                  clearable
                >
                  <el-option
                    v-for="c in (store.companies ?? [])"
                    :key="c.id"
                    :label="c.name"
                    :value="c.id"
                  />
                </el-select>
              </el-form-item>

              <!-- Add More Rows -->
              <div class="border rounded bg-white p-3">
                <div class="flex justify-between items-center mb-2">
                  <div class="font-semibold text-gray-700">Terms & Conditions</div>

                  <el-button type="primary" plain @click="addRow">
                    + Add More
                  </el-button>
                </div>

                <div
                  v-for="(r, idx) in form.rows"
                  :key="idx"
                  class="border rounded p-3 mb-3"
                >
                  <el-row :gutter="12">
                    <el-col :xs="24" :md="16">
                      <el-form-item
                        :label="idx === 0 ? 'Terms Condition' : ''"
                        :prop="`rows.${idx}.terms_condition`"
                        :rules="[{ required: true, message: 'Terms condition is required', trigger: 'blur' }]"
                      >
                        <el-input
                          v-model="r.terms_condition"
                          type="textarea"
                          :rows="2"
                          resize="none"
                          placeholder="Write PO terms & conditions..."
                        />
                      </el-form-item>
                    </el-col>

                    <el-col :xs="24" :md="6">
                      <el-form-item
                        :label="idx === 0 ? 'Status' : ''"
                        :prop="`rows.${idx}.status`"
                      >
                        <el-select v-model="r.status" class="w-full" placeholder="Select">
                          <el-option label="Active" value="1" />
                          <el-option label="Inactive" value="0" />
                        </el-select>
                      </el-form-item>
                    </el-col>

                    <el-col :xs="24" :md="2" class="flex items-start justify-end">
                      <el-button
                        v-if="form.rows.length > 1"
                        type="danger"
                        plain
                        @click="removeRow(idx)"
                      >
                        X
                      </el-button>
                    </el-col>
                  </el-row>
                </div>
              </div>
              <!-- /Add More Rows -->

            </el-col>
          </el-row>
        </div>
      </el-form>

      <template #footer>
        <el-button @click="isModalOpen = false">Cancel</el-button>
        <el-button type="primary" @click="saveTerms" :loading="saving">
          {{ isEdit ? 'Update' : 'Save' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { usePoTermsStore } from '@/stores/inventory/setup/poTermsStore'

const store = usePoTermsStore()

const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false)
const formRef = ref(null)

const form = reactive({
  id: null,
  company_id: null,
  rows: [
    { terms_condition: '', status: '1' },
  ],
})

const rules = {
  company_id: [{ required: true, message: 'Company is required', trigger: 'change' }],
}

function resetForm() {
  form.id = null
  form.company_id = null
  form.rows = [{ terms_condition: '', status: '1' }]
  formRef.value?.clearValidate?.()
}

function handleDialogClose() {
  resetForm()
  isEdit.value = false
}

function addRow() {
  form.rows.push({ terms_condition: '', status: '1' })
}

function removeRow(index) {
  form.rows.splice(index, 1)
  if (form.rows.length === 0) addRow()
}

function openModal(item = null) {
  resetForm()

  if (item) {
    // Edit = single row edit
    isEdit.value = true
    form.id = item.id ?? null
    form.company_id = item.company_id ?? null
    form.rows = [
      {
        terms_condition: item.terms_condition ?? '',
        status: String(item.status ?? '1'),
      },
    ]
  } else {
    isEdit.value = false
  }

  isModalOpen.value = true
}

function onPageChange(page) {
  store.fetchPoTerms(page)
}

async function saveTerms() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  try {
    // ✅ Add mode: bulk create by rows
    // ✅ Edit mode: update first row only (like your other screens)
    if (isEdit.value) {
      const r = form.rows[0]
      const payload = {
        id: form.id,
        company_id: form.company_id,
        terms_condition: r.terms_condition,
        status: r.status,
      }
      await store.updatePoTerms(payload)
      ElMessage.success('PO terms updated successfully!')
    } else {
      const payload = {
        company_id: form.company_id,
        items: form.rows.map(r => ({
          terms_condition: r.terms_condition,
          status: r.status,
        })),
      }
      await store.addPoTerms(payload)
      ElMessage.success('PO terms added successfully!')
    }

    isModalOpen.value = false
    resetForm()
    await store.fetchPoTerms(store.pagination?.current_page ?? 1)
  } catch (e) {
    ElMessage.error(e?.message || 'Something went wrong!')
  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  await store.fetchPoTerms(1)
  await store.fetchCompanies?.() // optional
})
</script>

<style scoped>
.po-terms-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
}

.form-card {
  background: #eef5ff;
  border: 1px solid #d7e6ff;
  border-radius: 10px;
  padding: 14px;
}

.po-terms-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.po-terms-form :deep(.el-form-item__label) {
  font-weight: 600;
  color: #2b3a55;
}

.th {
  border: 1px solid #1e40af;
  padding: 0.5rem 1rem;
  text-align: left;
  white-space: nowrap;
}

.td {
  border: 1px solid #d1d5db;
  padding: 0.5rem 1rem;
  white-space: nowrap;
}
</style>