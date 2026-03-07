<template>
    <div class="mob h-screen flex flex-col">

        <div class="flex items-center justify-between mb-4 lg:mb-1">
            <h2 class="text-lg lg:text-3xl font-bold pt-4 px-4 lg:px-0 lg:mx-auto lg:max-w-7xl">
                Market Share Create
            </h2>

            <!-- <button v-show="'market-share-pull'" @click="pullFromSap" :disabled="isLoading"
                class="flex-1 md:flex-none bg-primary hover:bg-primary mr-2 text-white px-2 py-2 rounded-lg font-medium shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                {{ isLoading ? 'Pulling...' : 'Pull From SAP' }}
            </button>
           -->
            <router-link to="/market-share"
                class="px-4 py-2 bg-primary text-white rounded hover:bg-primary transition-colors">
                List
            </router-link>

        </div>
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
        <form @submit.prevent="handleSubmit" class="flex flex-col flex-1 lg:max-w-7xl lg:mx-auto">
            <!-- Fixed Section -->
            <div class="grid grid-cols-2 gap-2 border p-2 rounded-md sticky top-12 lg:top-24 bg-white z-30">
                <!-- Month -->
                <div>
                    <el-select v-model="month" placeholder="Select Month" clearable filterable class="w-full"
                        :class="{ 'border border-red-500 rounded-md': marketShareStore.validationErrors?.month }"
                        required @change="brandWiseQty">
                        <el-option v-for="month in brandStore.months" :key="month" :label="month" :value="month" />
                    </el-select>
                    <p v-if="marketShareStore.validationErrors?.month" class="text-red-500 text-xs mt-1">
                        {{ marketShareStore.validationErrors.month[0] }}
                    </p>
                </div>

                <div class="w-full px-2 sm:px-0">
                    <el-select v-model="selected.thana" placeholder="Select Thana" clearable filterable
                        class="w-full sm:px-0 text-size-sm"
                        :class="{ 'border border-red-500 rounded-md': marketShareStore.validationErrors?.thana_id }"
                        @change="handleThanaChange" :loading="filterStore.loading" required>
                        <!-- <el-option v-if="!selected.names.thanas.length > 0" disabled label="NO Assign Thanas" /> -->
                        <el-option v-for="thana in selected.names.thanas" :key="thana.id"
                            :label="thana.name + '->' + thana.parent.name + '->' + thana.parent.parent.name + '->' + thana.parent.parent.parent.name || 'No Name'"
                            :value="thana.id" />
                    </el-select>
                </div>
                <!-- <pre>{{ filterStore.retailers }}</pre> -->
                <!-- Retailer -->
                <div class="col-span">
                    <el-select v-model="retailerOptions" placeholder="Select Retailer" clearable filterable remote
                        reserve-keyword :loading="filterStore.loading" :remote-method="debouncedSearchItem"
                        @change="brandWiseQty" class="w-full" value-key="id">
                        <!-- Dropdown Options -->
                        <el-option v-for="retailer in filterStore.retailers" :key="retailer.id" :value="retailer"
                            :label="`${retailer.name || 'No Name'} - ${retailer.thana?.name || ''} (${retailer.dealer?.CardCode || ''})`">
                            <template #default>
                                <div class="flex items-center justify-between">
                                    <div>
                                        <span class="font-medium text-gray-800">
                                            {{ retailer.name || 'No Name' }} -{{ retailer.phone || '' }}
                                        </span>
                                        <span v-if="retailer.is_sap == 1"
                                            class="ml-2 px-2 py-0.5 text-xs bg-yellow-600 text-white rounded">
                                            SAP
                                        </span>
                                    </div>
                                    <div class="text-gray-500 text-sm ml-3">
                                        {{ retailer.thana?.name || '' }}
                                        <span v-if="retailer.dealer?.CardCode">
                                            ({{ retailer.dealer.CardCode }})
                                        </span>
                                    </div>
                                </div>
                            </template>
                        </el-option>

                        <!-- Selected Display Template -->
                        <template #label="{ value }">
                            <div v-if="value" class="flex items-center justify-between">
                                <div>
                                    <span class="font-medium text-gray-800">
                                        {{ value.name || 'No Name' }}
                                    </span>
                                    <span v-if="value.is_sap == 1"
                                        class="ml-2 px-2 py-0.5 text-xs bg-yellow-600 text-white rounded">
                                        Self 
                                    </span>
                                </div>
                                <div class="text-gray-500 text-sm ml-3">
                                    {{ value.thana?.name || '' }}
                                    <span v-if="value.dealer?.CardCode">
                                        ({{ value.dealer.CardCode }})
                                    </span>
                                </div>
                            </div>
                        </template>
                    </el-select>

                    <p v-if="marketShareStore.validationErrors?.retailer_id" class="text-red-500 text-xs mt-1">
                        {{ marketShareStore.validationErrors.retailer_id[0] }}
                    </p>
                </div>
                <!-- unit -->
                <div class="col-span">
                    <el-select v-model="selected.unit" placeholder="Select Unit" clearable filterable
                        :loading="brandStore.loading" required @change="brandWiseQty">
                        <el-option v-for="unit in brandStore.units" :key="unit" :label="unit" :value="unit" />
                    </el-select>
                    <p v-if="marketShareStore.validationErrors?.unit" class="text-red-500 text-xs mt-1">
                        {{ marketShareStore.validationErrors.unit[0] }}
                    </p>
                </div>
            </div>

            <!-- Scrollable Section -->
            <div class="overflow-y-auto border p-2 rounded-md mt-1 grid grid-cols-3 gap-3">
                <div v-for="brand in brandStore.activeBrands" :key="brand.id">
                    <label :for="`brand-${brand.id}`" class="block text-sm font-medium text-gray-700  h-6">
                        {{ brand.label }} ({{ selected?.unit }})
                    </label>
                    <input type="number" step="any" placeholder="0.00" v-model="formData[brand.id]"
                        :id="`brand-${brand.id}`"
                        class="w-full px-3 py-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-secondary"
                        :readonly="brand.api_track == 1"
                        :class="{ 'bg-stone-200 border-red-700': brand.api_track == 1, 'bg-white text-black': brand.api_track != 1 }"
                        @blur="formatValue(brand.id)" />

                </div>

            </div>

            <!-- Submit Button -->
            <div class="mt-3 pb-24 ">
                <button type="submit" :disabled="!isFormValid"
                    class="w-full bg-primary text-white font-semibold py-2.5 rounded-lg hover:bg-primary disabled:opacity-50 disabled:cursor-not-allowed transition duration-200">
                    Save
                </button>
            </div>
        </form>

    </div>
</template>

<script setup>

import { ref, reactive, onMounted, computed, watch } from 'vue'
import { useGeograpyFilter } from "@/stores/geographyFilter";
import { useBrandStore } from "@/stores/brandStore";
import { useMarketShareStore } from "@/stores/marketShareStore";
// import { useTerritoryGetStore } from '@/stores/territoryGetStore';
import toastr from 'toastr'
import { debounce } from 'lodash';

const filterStore = useGeograpyFilter();
const brandStore = useBrandStore();
const marketShareStore = useMarketShareStore();
// const territoryGetStore = useTerritoryGetStore();
const isLoading = ref(false);
const progress = ref(0);


const formatValue = (id) => {
    let val = formData[id];

    if (val === '' || val === null || isNaN(val)) return;

    // Convert to float and 2 decimal
    val = parseFloat(val);

    // Always 2 number after decimal
    formData[id] = val.toFixed(2);
};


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

        await marketShareStore.pullFromSap(month.value);

        clearInterval(interval);
        progress.value = 100;
    } catch (err) {
        console.error(err);
    } finally {
        isLoading.value = false;
    }
}

// Current month
const date = new Date();
const currentMonth = date.toLocaleString('en-US', { month: 'long' });
const currentYear = date.getFullYear();

const month = ref(`${currentMonth}-${currentYear}`);

function unitChange(unit) {
    selected.unit = unit;
}

const retailerOptions = ref([]);
// Reactive selected object
const selected = reactive({
    division: null,
    region: null,
    area: null,
    territory: null,
    thana: null,
    retailer: null,
    unit: 'Bag',
    names: {
        thanas: [],
        retailer: null,
    },
});


// -------------------------------
// Watch retailerOptions changes
// -------------------------------


watch(
    () => brandStore.userTerritorys,
    (map) => {
        selected.names.thanas = map || null;

        // Trigger dependent filters
        filterStore.fetchRetailerFilter(
            '',
            selected.thana,
            month.value
        );
    },
    { immediate: true }
);

// Optional: computed full level name
const selectedLevel = computed(() => {
    return [
        selected.names.thanas,
    ].filter(Boolean).join(' > ');
});


const formData = reactive({});



const isFormValid = computed(() => {
    return selected.retailer;
});




function resetFormData() {
    for (const key in formData) {
        if (Object.hasOwnProperty.call(formData, key)) {
            formData[key] = '';
        }
    }
    selected.division = null,
        selected.region = null,
        selected.area = null,
        selected.territory = null,
        selected.thana = null,
        selected.retailer = null;
}

// ✅ Debounced search (waits 400ms after typing stops)
const searchRetailers = async (query) => {
    try {
        if (!query) {
            // filterStore.retailers = [];
            return;
        }
        await filterStore.fetchRetailerFilter(
            query,
            selected.thana,
            month.value
        );
    } catch (error) {
        console.error('❌ Error fetching retailers:', error);
        filterStore.retailers = [];
    }
};

const debouncedSearchItem = debounce(searchRetailers, 400);

async function brandWiseQty() {
    try {
        // ✅ Set selected.retailer based on retailerOptions
        if (retailerOptions.value && retailerOptions.value.id) {
            selected.retailer = retailerOptions.value.id
        } else {
            selected.retailer = null;
        }


        // ✅ Prepare query parameters
        const params = {
            month: month.value || null,
            division_id: selected.division || null,
            region_id: selected.region || null,
            area_id: selected.area || null,
            territory_id: selected.territory || null,
            thana_id: selected.thana || null,
            retailer_id: selected.retailer || null,
            unit: selected.unit || null,
        };
        console.log('brandWiseQty params ', params)



        // ✅ Fetch brand-wise quantity data
        await marketShareStore.fetchBrandWiseQty(params);



        console.log("✅ Brand-wise quantity loaded:", marketShareStore.brandWiseQty);
        return marketShareStore.brandWiseQty;
    } catch (error) {
        console.error("❌ Error fetching brand-wise qty:", error);
        return null;
    }
}

// Watch for changes in both brand list & API data
watch(
    [() => brandStore.activeBrands, () => marketShareStore.brandWiseQty],
    ([activeBrands, qtyList]) => {
        // Clear old keys while keeping reactivity
        Object.keys(formData).forEach(key => delete formData[key]);

        if (Array.isArray(activeBrands) && activeBrands.length > 0) {
            activeBrands.forEach((brand) => {
                // Look for matching brand in API data
                const brandData = Array.isArray(qtyList)
                    ? qtyList.find(b => Number(b.brand_id) === Number(brand.id))
                    : null;

                // Always set all brand IDs, default qty = 0
                formData[brand.id] = brandData?.qty ?? 0;
            });
        }
    },
    { deep: true, immediate: true }
);




const handleThanaChange = (thanaId) => {
    // Reset retailer
    selected.retailer = null;
    selected.names.retailer = null; // optional if you store names
    retailerOptions.value = [];

    if (thanaId) {

        brandWiseQty();
        filterStore.fetchRetailerFilter('', thanaId, month.value);

    } else {
        filterStore.retailers = [];
    }
};
const optionClassName = (option) => {
    // Apply Tailwind red text if is_sap == 1
    return option.is_sap == 1 ? 'text-red-500 font-bold' : '';
};

const handleSubmit = async () => {
    if (!isFormValid.value) return;

    const submissionData = {
        month: month.value,
        division_id: selected.division,
        region_id: selected.region,
        area_id: selected.area,
        territory_id: selected.territory,
        thana_id: selected.thana,
        retailer_id: selected.retailer,
        unit: selected.unit,
        market_share_data: { ...formData }
    };
    console.log('submissionData', submissionData)

    try {
        await marketShareStore.submitMarketShare(submissionData);
        toastr.success('Operation successful!', 'Success')
        // resetFormData();
    } catch (err) {

        toastr.error(marketShareStore.errorMsg, 'warning')

    }
};

onMounted(async () => {  // ✅ make it async
    await brandStore.fetchActiveBrands();
    // await filterStore.fetchDivisionFilter();
    await filterStore.fetchThanaFilter();

    // Initialize formData for each brand
    // await territoryGetStore.fetchGetUserTerritories();
});
</script>
<style scoped>
.text-green {
    color: green;
    font-weight: bold;
}
</style>
