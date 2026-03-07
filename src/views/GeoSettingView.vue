<template>
  <div class="mob p-6 min-h-screen">
    <div class="bg-white p-4 md:p-6 rounded-2xl shadow-md border  border-gray-100 mb-6 hidden">
      <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <!-- Left Section: Title + Progress -->
        <div class="w-full md:w-2/3">
          <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <h2 class="text-lg sm:text-xl md:text-2xl font-semibold text-gray-800">Progress</h2>

            <!-- Progress & Percent on same line for large screens -->
            <div v-if="isLoading || progress === 100" class="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
              <div v-show="progress <= 99"
                class="relative flex-1 sm:w-48 md:w-64 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div class="bg-green-500 h-full transition-all duration-500 ease-in-out"
                  :style="{ width: progress + '%' }">
                </div>
              </div>
              <p v-show="progress <= 99" class="text-sm font-medium text-green-600 min-w-[3ch] text-right">{{ progress
              }}%</p>
            </div>
          </div>
        </div>

      </div>
    </div>

    <!-- Right Section: Buttons -->
    <div class="flex w-full md:w-auto gap-2 sm:justify-end">
      <!-- <button @click="pullFromSap" :disabled="isLoading" v-if="user?.id == 1"
        class="flex-1 md:flex-none bg-primary hover:bg-primary text-white px-4 py-2 rounded-lg font-medium shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
        {{ isLoading ? 'Pulling...' : 'Pull Oter Mapping' }}
      </button> -->

      <button @click="refreshData" :disabled="loading"
        class="flex-1 md:flex-none bg-red-600 hover:bg-secondary text-white px-4 py-2 rounded-lg font-medium shadow-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
        <svg v-if="loading" class="animate-spin w-5 h-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none"
          viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
        </svg>
        {{ loading ? 'Refreshing...' : 'Refresh' }}
      </button>
    </div>
    <el-tabs v-model="activeName" class="demo-tabs" @tab-click="handleTabClick">
      <el-tab-pane v-for="levelItem in store.territories" :key="levelItem.level" :label="levelItem.level_name"
        :name="levelItem.level">

        <keep-alive>

          <CommonTerritoryComponent :title="levelItem.level_name" :title_level="levelItem.level"
            :territories="levelItem.territories" :pagination="levelItem.pagination"
            :parents="getParents(levelItem.parent_id)" @save="(payload) => handleSave(levelItem.level, payload)"
            @delete="(id) => handleDelete(levelItem.level, id)"
            @page-change="(page) => handlePageChange(levelItem.level, page)"
            @search="payload => onInputSearch(levelItem.level, payload)"
            @itemSearch="payload => onInputSearchItem(levelItem.level, payload)"
            @parentSearch="payload => onInputSearchParent(levelItem.level, payload)" />
        </keep-alive>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from "vue"
import CommonTerritoryComponent from "@/components/geo/CommonTerritoryComponent.vue"
// import { useTerritoryMappingStore } from "@/stores/territoryMappingStore"


// const store = useTerritoryMappingStore()
const activeName = ref(localStorage.getItem('selectedLevel') || 1);

const user = JSON.parse(localStorage.getItem('user')) || null
// Loading & Progress
const isLoading = ref(false);
const progress = ref(0);
const loading = ref(false);
const page = ref(1)
// =======================
// Data Fetching
// =======================
async function refreshData() {
  loading.value = true;
  try {
    await store.fetchTerritories();
    console.log("Oters fetched successfully");
  } catch (err) {
    console.error("Error fetching oters:", err);
  } finally {
    loading.value = false;
  }
}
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

    await store.pullFromSap();

    clearInterval(interval);
    progress.value = 100;
  } catch (err) {
    console.error(err);
  } finally {
    isLoading.value = false;
  }
}
// Set first tab active after territories load
watch(
  () => store.territories,
  (newVal) => {
    if (newVal.length && !activeName.value) activeName.value = newVal[0].level
  },
  { immediate: true, deep: true }
)

// Get parent territories dynamically
const getParents = (level) => {

  const parentLevel = store.parents
  return parentLevel ? parentLevel : []
}


const onInputSearchItem = async (level, payload) => {

  const search_id = payload?.query ?? payload?.search_id;
  const parent_id = payload?.search_parent_id ?? null;

  // console.log('🔍 Search from level:', level, 'query:', search_id, 'parent_id:', parent_id);

  // if (!search_id) return;

  try {
    store.loading = true;

    // Pass parent_id properly to fetchTerritories
    await store.fetchTerritories(level, 1, 10, search_id, parent_id);

  } catch (err) {
    console.error('Error fetching territories:', err);
  } finally {
    store.loading = false;
  }
};
const onInputSearchParent = async (level, payload) => {

  const search_parent_id = payload?.search_parent_id ?? null;
  const search_id = payload?.search_id ?? null;

  // console.log('🔍 Search from level:', level, 'query:', search_id, 'parent_id:', search_parent_id);

  // if (!search_parent_id) return;

  try {
    store.loading = true;

    // Pass parent_id properly to fetchTerritories
    await store.fetchTerritories(level, 1, 10, search_id, search_parent_id);

  } catch (err) {
    console.error('Error fetching territories:', err);
  } finally {
    store.loading = false;
  }
};


// Save handler
const handleSave = async (level, payload) => {


  // console.log("Saving payload:", payload, "Level:", level)
  // Attach current page to payload if needed
  const savePayload = { ...payload, page: page.value, level: level }
  const result = await store.saveTerritory(level, savePayload)

  // Refresh UI after save
  // Refresh UI correctly with full payload object
  await onInputSearchParent(level, savePayload)
  await onInputSearchItem(level, savePayload)

  // console.log("Save result:", result)
}

// Delete handler
const handleDelete = async (level, id) => {
  // console.log("Deleting ID:", id, "Level:", level)
  await store.deleteTerritory(level, id)
  console.log("Deleted")
}

// Page change handler
const handlePageChange = async (level, newPage) => {
  // console.log("Page change to", newPage, "Level:", level)

  page.value = newPage          // update the ref
  await store.fetchTerritories(level, newPage) // pass the page number to your store
}
const handleTabClick = async (tab) => {

  const selectedLevel = tab.props.name
  // console.log("Clicked Tab Level:", selectedLevel)
  // alert(selectedLevel)
  // Update activeName
  activeName.value = selectedLevel;

  // Store in localStorage
  localStorage.setItem('selectedLevel', selectedLevel);
  // Refresh this level’s data
  await store.fetchTerritories(selectedLevel)

}

// Initial fetch
onMounted(() => store.fetchTerritories())
</script>
