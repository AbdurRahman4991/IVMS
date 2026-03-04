<template>
    <div class="flex justify-end items-center border border-blue-400 rounded-md overflow-hidden w-[600px]">
        <!-- Category select -->
        <el-select v-model="selectedCategory" placeholder="Select Category" class="!border-0 !rounded-none"
            style="width: 160px;" clearable>
            <el-option label="Division" value="division" />
            <el-option label="Region" value="region" />
            <el-option label="Area" value="area" />
            <el-option label="Territory" value="territory" />
            <el-option label="Thana" value="thana" />
            <el-option label="Retailer" value="retailer" />
            <el-option label="Dealer" value="dealer" />
            <el-option label="Status" value="status" />
        </el-select>

        <!-- Dynamic second select -->
        <div class="flex-1">
            <el-select v-model="selectedItem" :placeholder="`Select ${selectedCategory}`" filterable clearable remote
                reserve-keyword :loading="filterStore.loading" :remote-method="searchItem"
                style="width: 100%; border-left: 1px solid #f97316;" @change="onCategoryChange">
                <el-option v-for="item in options" :key="item.id" :label="item.name" :value="item.id" />
            </el-select>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from "vue";
import { useGeograpyFilter } from "@/stores/geographyFilter";
import { storeToRefs } from "pinia";


// Props & emits
const emit = defineEmits(["update:selected"]);
// Pinia store
const filterStore = useGeograpyFilter();
const {
    divisions,
    regions,
    areas,
    territories,
    thanas,
    retailerFilters,
    dealers,

} = storeToRefs(filterStore);
const statuses = ref([
    { id: 'active', name: 'Active' },
    { id: 'inactive', name: 'Inactive' }
]);


// Selected category and item
const selectedCategory = ref("retailer");
const selectedItem = ref("");


// Options for second dropdown based on selectedCategory
const options = computed(() => {
    switch (selectedCategory.value) {
        case "division":
            return divisions.value;
        case "region":
            return regions.value;
        case "area":
            return areas.value;
        case "territory":
            return territories.value;
        case "thana":
            return thanas.value;
        case "retailer":
            return retailerFilters.value;
        case "dealer":
            return dealers.value;
        case "status":
            // Convert object / array to array of {id, name} for dropdown
            return statuses.value;
        default:
            return [];
    }
});

// Fetch initial data
onMounted(async () => {
    await filterStore.fetchRetailerWise();
});

// When the selected category changes, reset the selectedItem and fetch data if needed
watch(selectedCategory, async (newCategory) => {

    selectedItem.value = "";
    switch (newCategory) {
        case "division":
            await filterStore.fetchDivisionFilter();
            break;
        case "region":
            await filterStore.fetchRegionFilter();
            break;
        case "area":
            await filterStore.fetchAreaFilter();
            break;
        case "territory":
            await filterStore.fetchTerritoryFilter();
            break;
        case "thana":
            await filterStore.fetchThanaFilter();
            break;
        case "retailer":
            await filterStore.fetchRetailerWise();
            break;
        case "dealer":
            await filterStore.fetchDealerFilter();
        case "status":

            break;

    }
});

// Handle selection (optional: you can fetch child hierarchy if needed)
const onCategoryChange = async (id) => {
    //  i want emit update selected category and id
    emit("update:selected", { category: selectedCategory.value, id });

    switch (selectedCategory.value) {
        case "division":
            await filterStore.fetchRegionFilter("", id);
            break;
        case "region":
            await filterStore.fetchAreaFilter("", id);
            break;
        case "area":
            await filterStore.fetchTerritoryFilter("", id);
            break;
        case "territory":
            await filterStore.fetchThanaFilter("", id);
            break;
        case "thana":
            await filterStore.fetchRetailerWise("", id);
            await filterStore.fetchDealerFilter("", id);
            break;
        case "status":

            break;

    }
};

// ✅ Remote search handler
const searchItem = async (query) => {
    if (!query) return;

    switch (selectedCategory.value) {
        case "division":
            await filterStore.fetchDivisionFilter(query);
            break;
        case "region":
            await filterStore.fetchRegionFilter(query);
            break;
        case "area":
            await filterStore.fetchAreaFilter(query);
            break;
        case "territory":
            await filterStore.fetchTerritoryFilter(query);
            break;
        case "thana":
            await filterStore.fetchThanaFilter(query);
            break;
        case "retailer":
            await filterStore.fetchRetailerWise(query);
            break;
        case "dealer":
            await filterStore.fetchDealerFilter(query);
            break;
        case "status":

            break;
    }
};

// ✅ Reset function to be called from parent
const reset = () => {
    selectedCategory.value = "retailer";
    selectedItem.value = "";
    emit("update:selected", { category: null, id: null });
};

defineExpose({ reset });
</script>

<style scoped>
.el-select {
    transition: border-color 0.2s ease;
}
</style>
