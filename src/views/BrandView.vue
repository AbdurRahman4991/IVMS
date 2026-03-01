<template>
  <div class="mob">
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-semibold text-gray-700"> Brand Lists</h2>
      <el-button v-can="'brand-create'" type="primary" @click="openModal()">+ Add {{ title }}</el-button>
    </div>

    <!-- <pre>{{ store.brands }}</pre> -->
    <!-- Table -->
    <div class="max-h-[550px] overflow-y-auto overflow-x-auto border rounded shadow mt-6">
      <table class="min-w-full table-fixed border-collapse text-sm">
        <thead class="bg-secondary text-white sticky top-0 z-1">
          <tr>
            <th class="th">SL</th>
            <th v-for="brand in brandFields" :key="brand.key" class="th">{{ brand.label }}</th>
            <th class="th">Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(value, index) in store.brands" :key="value.id">
            <!-- Serial Number -->
            <td class="td text-center font-semibold text-gray-800">{{ index + 1 }}</td>

            <td v-for="brand in brandFields" :key="brand.key" class="td font-mono text-gray-800">
              <!-- Status nicely displayed -->
              <span v-if="brand.key === 'status'">
                <span :class="value.status == 1 ? 'text-green-600 font-bold' : 'text-red-600 font-bold'">
                  {{ value.status == 1 ? 'Active' : 'Inactive' }}
                </span>
              </span>

              <!-- Icon -->
              <span v-else-if="brand.key === 'icon'">
                <img :src="value[brand.key]" :alt="value.name" height="100" width="100" />
              </span>

              <!-- Other fields -->
              <span v-else>
                {{ value[brand.key] }}
              </span>
            </td>

            <td class="td" v-can="'brand-edit'">
              <button @click="openModal(value)" class="px-2 py-1 bg-secondary text-white rounded mr-2">
                Edit</button>
              <!-- <button @click="deleteBrand(value.id)" class="px-2 py-1 bg-red-500 text-white rounded">🗑 Delete</button> -->

            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <!-- <pre>{{ store.pagination }}</pre> -->
    <!-- Pagination -->
    <div v-if="store.pagination.total > 0" class="mt-4 flex justify-end">
      <el-pagination background layout="prev, pager, next, total" :current-page="store.pagination.current_page"
        :page-size="store.pagination.per_page" :total="store.pagination.total" @current-change="store.goToPage" />
    </div>

    <el-dialog :title="isEdit ? 'Edit Brand' : 'Add Brand'" v-model="isModalOpen" width="500px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="140px" enctype="multipart/form-data">

        <!-- Brand Name -->
        <el-form-item label="Brand Name" prop="name">
          <el-input v-model="form.name" placeholder="Enter brand name" />
        </el-form-item>

        <!-- Brand Icon Upload -->
        <el-form-item label="Brand Icon">
          <el-upload class="avatar-uploader" :before-upload="beforeUpload" :on-change="handleFileChange"
            :auto-upload="false" list-type="picture-card">
            <img v-if="previewIcon" :src="previewIcon" class="w-24 h-24 object-cover rounded" />
            <el-icon v-else>
              <Plus />
            </el-icon>
          </el-upload>
        </el-form-item>



        <!-- Description -->
        <el-form-item label="Description" prop="description">
          <el-input type="textarea" v-model="form.description" placeholder="Enter description" rows="4" />
        </el-form-item>

        <!-- Status -->
        <el-form-item label="Status" label-width="120px" prop="status">
          <el-switch v-model="form.status" active-text="Active" active-value="1" inactive-value="0"
            inactive-text="Inactive" />
        </el-form-item>

      </el-form>

      <template #footer>
        <el-button @click="isModalOpen = false">Cancel</el-button>
        <el-button type="primary" @click="saveBrand" :loading="saving">
          {{ isEdit ? "Update" : "Save" }}
        </el-button>
      </template>
    </el-dialog>

  </div>
</template>

<script setup>
import { ref, computed, watchEffect, onMounted } from 'vue'
import { useBrandStore } from '@/stores/brandStore'
import imageCompression from 'browser-image-compression';
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'



const store = useBrandStore()
const user = JSON.parse(localStorage.getItem('user')) || null

const form = ref({ id: null, name: '', icon: '', description: '', status: 1 })
const errors = ref({})
const formRef = ref();
const backendError = ref('')
const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false);

const previewIcon = ref('')

// Validate file before uploading
function beforeUpload(file) {
  const isImage = file.type.startsWith('image/')
  const isLt5M = file.size / 1024 / 1024 < 5

  if (!isImage) ElMessage.error('Only image files allowed!')
  if (!isLt5M) ElMessage.error('Image size should be less than 5MB!')

  return isImage && isLt5M
}

// Handle image change
function handleFileChange(file) {
  const rawFile = file.raw || file
  const reader = new FileReader()

  reader.onload = e => {
    previewIcon.value = e.target.result // show preview
    form.value.icon = e.target.result   // store Base64
  }

  reader.readAsDataURL(rawFile)
}
const rules = {
  name: [{ required: true, message: "name is required", trigger: "blur" }],
};


const brandFields = [
  { key: 'name', label: 'Name' },
  { key: 'icon', label: 'Brand Icon' },
  { key: 'description', label: 'Description' },
  { key: 'status', label: 'Status' }
]





function openModal(item = null) {
  if (item) {
    // Edit mode
    isEdit.value = true;
    form.value = { ...item };

    // Show existing image as preview
    previewIcon.value = item.icon || '';
  } else {
    // Create mode
    isEdit.value = false;
    form.value = { id: null, name: '', icon: '', description: '', status: 1 };
    previewIcon.value = ''; // clear preview
  }

  isModalOpen.value = true;
}






async function saveBrand() {


  await formRef.value.validate(async (valid) => {
    if (!valid) return;  // যদি validation fail হয়, function stop

    isModalOpen.value = false;  // close modal immediately

    saving.value = true; // loading state
    try {
      if (isEdit.value) {

        // edit mode → call update API
        await store.updateBrand(form.value);
      } else {
        // create mode → call add API
        await store.addBrand(form.value);
      }

      resetForm(); // clear/reset form after save
    } finally {
      saving.value = false; // always stop loading
    }
  });
}


function resetForm() {
  form.value = {
    id: '',
    name: '',
    icon: '',
    description: '',
    status: 1,
  };

}

function deleteBrand(id) {
  if (confirm("Are you sure you want to delete this item?")) {
    store.deleteBrand(id);
  }
}
onMounted(() => store.fetchBrands(1))
</script>

<style scoped>
.th {
  border: 1px solid #1e40af;
  padding: 0.5rem 1rem;
  text-align: left;
}

.td {
  border: 1px solid #d1d5db;
  padding: 0.5rem 1rem;
}

.page-btn {
  padding: 0.25rem 0.75rem;
  background: #e5e7eb;
  border-radius: 0.375rem;
  font-weight: 600;
  cursor: pointer;
}

.page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
