<template>
  <div class="mob">
    <div class="bg-white p-4 md:p-6 rounded-2xl shadow-md border border-gray-100 mb-6">
      <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <!-- Left Section: Title + Progress -->
        <div class="w-full md:w-2/3">
          <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <h2 class="text-lg sm:text-xl md:text-2xl font-semibold text-gray-800">Retailer Shop List</h2>

            <!-- Progress & Percent on same line for large screens -->
            <div v-if="isLoading || progress === 100" class="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
              <div class="relative flex-1 sm:w-48 md:w-64 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div class="bg-green-500 h-full transition-all duration-500 ease-in-out"
                  :style="{ width: progress + '%' }">
                </div>
              </div>
              <p v-show="progress <= 99" class="text-sm font-medium text-green-600 min-w-[3ch] text-right">{{ progress
              }}%</p>
            </div>
          </div>
        </div>

        <!-- Right Section: Buttons -->
        <div class="flex w-full md:w-auto gap-2 sm:justify-end">
          <retailerFilterComponent ref="filterComponentRef" @update:selected="onSelectedItem" />
          <!-- Add Button -->
          <el-button type="primary" v-can="'retailer-create'"
            class="!h-10 !px-4 !text-sm font-medium rounded-lg shadow-sm" @click="openModal()">
            + Add {{ title }}
          </el-button>
          <button @click="pullFromSap" :disabled="isLoading" v-can="'retailer-pull'"
            class="flex-1 md:flex-none bg-primary hover:bg-primary text-white px-4 py-2 rounded-lg font-medium shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
            {{ isLoading ? 'Pulling...' : 'Pull From SAP' }}
          </button>

          <button @click="refreshData" :disabled="loading"
            class="flex-1 md:flex-none bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium shadow-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
            <svg v-if="loading" class="animate-spin w-5 h-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none"
              viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
            </svg>
            {{ loading ? 'Refreshing...' : 'Refresh' }}
          </button>
        </div>
      </div>
    </div>
    <!-- Filter Component -->


    <!-- Table -->
    <div class=" max-h-[calc(100vh-25em)] overflow-y-auto overflow-x-auto border rounded shadow mt-6">
      <table class="min-w-full table-fixed border-collapse text-sm">
        <thead class="bg-secondary text-white sticky top-0 z-1">
          <tr>
            <th class="th">SL</th>
            <th v-for="field in tableFields" :key="field.key" class="th">{{ field.label }}</th>
            <th v-can="'retailer-edit'" class="th">Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(retailer, index) in retailers" :key="retailer.id">
            <!-- ✅ Serial Number -->
            <td class="td text-center">
              {{ ((pagination?.current_page || 1) - 1) * (pagination?.per_page || 10) + (index + 1) }}
            </td>

            <!-- ✅ Dynamic Table Fields -->
            <td v-for="field in tableFields" :key="field.key" class="td">

              <!-- ✅ Show Thana Name -->
              <template v-if="field.key === 'territory_mapping_id'">
                {{ retailer.thana?.name || 'No Thana' }}
              </template>

              <!-- ✅ Show Phone -->
              <template v-else-if="field.key === 'phone'">
                {{ retailer?.phone || 'No Phone' }}
              </template>

              <!-- ✅ Show Dealer Info -->
              <template v-else-if="field.key === 'CardCode'">
                <div>
                  <span>{{ retailer?.dealer?.CardCode || 'No Dealer' }}</span> -
                  <span>{{ retailer?.dealer?.CardName || '' }}</span>
                </div>
              </template>
              <template v-else-if="field.key === 'status'">
                <span :class="retailer.status==1
                  ? 'bg-green-100 text-green-700'
                  : 'bg-red-100 text-red-700'" class="px-2 py-1 rounded-full font-semibold">
                  {{ retailer.status==1 ? 'Active' : 'Inactive' }}
                </span>
              </template>

              <!-- ✅ Default Case -->
              <template v-else>
                {{ retailer[field.key] ?? '—' }}
              </template>

            </td>

            <!-- ✅ Action Buttons -->
            <td class="td" v-can="'retailer-edit'">
              <button v-if="retailer.sap_retail_shop != 1" @click="openModal(retailer)"
                class="px-2 py-1 bg-secondary text-white rounded mr-2">
                Edit
              </button>
              <!-- Uncomment if delete is needed -->
              <!--
    <button
      @click="deleteRetailer(retailer.id)"
      class="px-2 py-1 bg-red-500 text-white rounded"
    >
      🗑 Delete
    </button>
    -->

            </td>
          </tr>

        </tbody>
      </table>
    </div>
    <!-- Pagination -->
    <div v-if="pagination.total > 0" class="mt-4 flex justify-end">
      <el-pagination background layout="prev, pager, next, total" :current-page="pagination.current_page"
        :page-size="pagination.per_page" :total="pagination.total" @current-change="retailerStore.goToPage" />
    </div>

    <el-dialog :title="isEdit ? 'Edit Retail Shop' : 'Add Retail Shop'" v-model="isModalOpen" width="600px"
      :destroy-on-close="true">
      <el-form ref="formRef" :model="form" label-width="140px" enctype="multipart/form-data" size="medium">

        <!-- Thana -->
        <el-form-item label="">
          <div class="text-sm font-medium mb-1">Thana->Territory->Area->Region</div>
          <el-select v-model="form.territory_mapping_id" placeholder="Select Thana->Territory->Area->Region" clearable
            filterable class="w-full !m-0 !p-0" :loading="filterStore.loading">
            <el-option v-for="th in filterStore.user_thanas" :key="th.id" :label="getThanaLabel(th)" :value="th.id" />


          </el-select>
        </el-form-item>

        <!-- Retail Shop Info -->
        <el-form-item label="Retail  Name" prop="name">
          <el-input v-model="form.name" placeholder="Enter Retail  Name" />
        </el-form-item>


        <el-form-item label="Phone" prop="phone">
          <el-input v-model="form.phone" placeholder="Enter Phone" />
        </el-form-item>

        <el-form-item label="Dealer">
          <el-input placeholder="WAC0001" disabled="true" />
        </el-form-item>

        <el-form-item label="Status" label-width="120px" class="flex items-center !m-0 !p-0">
          <el-switch v-model="form.status" active-text="Active" active-value="1" inactive-value="0"
            inactive-text="Inactive" />
        </el-form-item>

      </el-form>

      <!-- Footer -->
      <template #footer>
        <el-button @click="isModalOpen = false">Cancel</el-button>
        <el-button type="primary" @click="saveRetailer" :loading="saving">
          {{ isEdit ? 'Update' : 'Save' }}
        </el-button>
      </template>
    </el-dialog>




  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRetailerStore } from '../stores/retailerStore'
import { storeToRefs } from 'pinia'
import { debounce } from 'lodash';
import { useGeograpyFilter } from "@/stores/geographyFilter";
import retailerFilterComponent from '../components/filter/retailerFilterComponent.vue'



const title = 'Retail Shop';

const getThanaLabel = (th) => {
  if (!th) return '';
  const parts = [];
  if (th.name) parts.push(th.name);
  if (th.parent) {
    if (th.parent.name) parts.push(th.parent.name);
    if (th.parent.parent) {
      if (th.parent.parent.name) parts.push(th.parent.parent.name);
      if (th.parent.parent.parent) {
        if (th.parent.parent.parent.name) parts.push(th.parent.parent.parent.name);
      }
    }
  }
  return parts.join(' -> ');
}

const onSelectedItem = async ({ category, id }) => {
  if (category && id) {
    // console.log("Fetching retailers for:", category, id);

    // Set filters dynamically
    retailerStore.filters = { [category]: id };

    // Fetch retailers
    await retailerStore.fetchRetailers(1);
  } else {
    console.log("No category or id selected, fetching all retailers.");

    // Clear filters
    retailerStore.filters = {};

    // Fetch all retailers
    await retailerStore.fetchRetailers(1);
  }

  // console.log("Selected Item:", category, id);
};

const user = JSON.parse(localStorage.getItem('user')) || null
const retailerStore = useRetailerStore()
const filterStore = useGeograpyFilter();
const { retailers, pagination, filters, loading, error } = storeToRefs(retailerStore)

const showFilter = ref(false); // controls visibility of filter div
const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false);
const errors = ref({})
const formRef = ref(null)
const filterComponentRef = ref(null) // Ref for filter component

const form = ref({

  id: null,
  name: '',
  phone: '',
  territory_mapping_id: '',
  status: 1,
});

// const debouncedFetch = debounce(() => fetchData(1), 400)

// Loading & Progress
const isLoading = ref(false);
const progress = ref(0);
// const loading = ref(false);

// =======================
// SAP Pull with Progress
// =======================
async function pullFromSap() {
  try {
    isLoading.value = true;
    progress.value = 0;

    // Simulate progress while API runs
    const interval = setInterval(() => {
      if (progress.value < 95) progress.value += 5;
    }, 1000);

    await retailerStore.pullFromSap();

    clearInterval(interval);
    progress.value = 100;
  } catch (err) {
    console.error(err);
  } finally {
    isLoading.value = false;
  }
}


// Table columns
const tableFields = [
  { key: 'name', label: 'Name' },
  { key: 'phone', label: 'Phone' },
  { key: 'territory_mapping_id', label: 'Thana' },
  { key: 'CardCode', label: 'Dealer' },
  { key: 'status', label: 'Status' },
]


const pages = computed(() => {
  const totalPages = meta.value?.last_page || 1
  return Array.from({ length: totalPages }, (_, i) => i + 1)
})

async function openModal(item = null) {
  resetForm();

  // 🔹 Load thana list first
  await filterStore.fetchUserThanaFilter();

  if (item) {
    isEdit.value = true;

    // 🔹 Set form values
    form.value = {
      id: item.id,
      name: item.name,
      phone: item.phone,
      territory_mapping_id: item.territory_mapping_id,
      status: item.status
    };

    // 🔹 Ensure selected thana exists in options
    // If we don't do this, the select box will show the ID or be empty because the option isn't in the list
    if (item.territory_mapping_id && item.thana) {
      const exists = filterStore.user_thanas.find(
        t => t.id === item.territory_mapping_id
      );

      if (!exists) {
        filterStore.user_thanas.push({
          id: item.territory_mapping_id,
          name: getThanaLabel(item.thana), // Safe traversal using helper function
          parent: null
        });
      }
    }

  } else {
    isEdit.value = false;
  }

  isModalOpen.value = true;
}


async function refreshData() {
  // 🔹 Clear all filters
  retailerStore.filters = {};

  // 🔹 Reset filter component UI
  if (filterComponentRef.value) {
    filterComponentRef.value.reset();
  }

  // 🔹 Reset to first page
  await retailerStore.fetchRetailers(1);

}




// ✅ 5. form reset
const resetForm = () => {

  form.value = {
    id: null,
    name: '',
    phone: '',
    territory_mapping_id: '',
    status: 1
  }
}

// ✅ 6. main save function
async function saveRetailer() {
  await formRef.value.validate(async (valid) => {
    if (!valid) return

    isModalOpen.value = false
    saving.value = true

    try {
      if (isEdit.value) {
        await retailerStore.updateRetailer(form.value.id, form.value)
        // ElMessage.success('Retailer updated successfully!')
      } else {
        await retailerStore.createRetailer(form.value)
        // ElMessage.success('Retailer created successfully!')
      }

      resetForm()
    } catch (error) {
      console.error('Save failed:', error)
      // ElMessage.error('Failed to save retailer')
    } finally {
      saving.value = false
    }
  })
}

onMounted(async () => {
  // 🔹 Reset filter component UI
  if (filterComponentRef.value) {
    filterComponentRef.value.reset();
  }
  await retailerStore.fetchRetailers(1)


})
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
