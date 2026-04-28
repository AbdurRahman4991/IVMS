<template>
  <div class="container">
    <div class="bg-white px-3 py-2 border border-gray-200 rounded shadow-sm mt-4 mb-4">
      <el-form :inline="true" size="small" class="flex flex-wrap items-center gap-3">
        <el-form-item label="Search" class="!mb-1">
          <el-input
            v-model="searchTerm"
            placeholder="Item code / name"
            clearable
            class="!w-56"
            @keyup.enter="loadItems"
          />
        </el-form-item>

        <el-form-item label="Item Type" class="!mb-1">
          <el-select v-model="itemType" placeholder="Select Type" clearable class="!w-40">
            <el-option label="Raw Material" value="Raw Material" />
            <el-option label="Finished Goods" value="Finished Goods" />
            <el-option label="Consumable" value="Consumable" />
          </el-select>
        </el-form-item>

        <el-form-item class="!mb-1">
          <el-tooltip content="Load Items" placement="top">
            <el-button type="primary" class="font-bold px-4" @click="loadItems">
              Show
            </el-button>
          </el-tooltip>

          <el-tooltip content="Reset Filters" placement="top">
            <el-button type="default" class="font-bold px-4" @click="resetFilters">
              Reset
            </el-button>
          </el-tooltip>
        </el-form-item>
      </el-form>
    </div>

    <div v-if="filteredItems.length" class="report">
      <h2>AMAN GROUP LTD</h2>
      <p class="address">Head Office: 2 Ishakha Avenue, Sector-6, Uttara, Dhaka-1230</p>
      <h3>List of Items</h3>

      <table>
        <thead>
          <tr>
            <th>Sl.</th>
            <th>Item Code</th>
            <th>Item Name</th>
            <th>Type</th>
            <th>Unit</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in filteredItems" :key="item.code">
            <td>{{ index + 1 }}</td>
            <td>{{ item.code }}</td>
            <td>{{ item.name }}</td>
            <td>{{ item.type }}</td>
            <td>{{ item.unit }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'

const searchTerm = ref('')
const itemType = ref('')
const items = ref([])

const filteredItems = computed(() => {
  const search = searchTerm.value.trim().toLowerCase()

  return items.value.filter((item) => {
    const matchesSearch = !search
      || item.code.toLowerCase().includes(search)
      || item.name.toLowerCase().includes(search)
    const matchesType = !itemType.value || item.type === itemType.value

    return matchesSearch && matchesType
  })
})

const resetFilters = () => {
  searchTerm.value = ''
  itemType.value = ''
  items.value = []
}

const loadItems = () => {
  items.value = [
    { code: 'ITM-001', name: 'Cement', type: 'Raw Material', unit: 'Bag' },
    { code: 'ITM-002', name: 'Steel Rod', type: 'Raw Material', unit: 'Kg' },
    { code: 'ITM-003', name: 'Packing Sheet', type: 'Consumable', unit: 'Pcs' },
  ]
}
</script>

<style scoped>
.container {
  padding: 20px;
  font-family: Arial;
}

.report {
  margin-top: 20px;
}

.report h2,
.report h3,
.address {
  text-align: center;
}

table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 10px;
}

th,
td {
  border: 1px solid #000;
  padding: 6px;
  font-size: 14px;
}

th {
  background: #eee;
}
</style>
