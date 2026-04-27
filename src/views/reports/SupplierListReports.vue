<template>
  <div class="container">
    
    <!-- Full Width Filter -->
    <!-- <div class="filter-bar">
      <div class="filter-row">
        
        <div class="form-group">
          <label>Supplier Type</label>
          <select v-model="supplierType">
            <option value="Local">Local</option>
            <option value="Foreign">Foreign</option>
          </select>
        </div>

        <div class="form-group checkbox">
          <input type="checkbox" v-model="enlisted" />
          <label>Enlisted</label>
        </div>

        <div class="btn-group ">
          <button @click="loadSuppliers">Show</button>
          <button class="close">Reset</button>
        </div>

      </div>
    </div> -->

    <div class="bg-white px-3 py-2 border border-gray-200 rounded shadow-sm mt-4 mb-4">
  
  <el-form :inline="true" size="small" class="flex flex-wrap items-center gap-3">

    <!-- Supplier Type -->
    <el-form-item label="Supplier Type" class="!mb-1">
      <el-select v-model="supplierType" placeholder="Select Type" clearable class="!w-40">
        <el-option label="Local" value="Local" />
        <el-option label="Foreign" value="Foreign" />
      </el-select>
    </el-form-item>

    <!-- Enlisted -->
    <el-form-item class="!mb-1">
      <el-checkbox v-model="enlisted">Enlisted</el-checkbox>
    </el-form-item>

    <!-- Buttons -->
    <el-form-item class="!mb-1">
      <el-tooltip content="Load Suppliers" placement="top">
        <el-button
          @click="loadSuppliers"
          type="primary"
          class="font-bold px-4"
        >
          Show
        </el-button>
      </el-tooltip>

      <el-tooltip content="Reset Filters" placement="top">
        <el-button
          @click="resetFilters"
          type="default"
          class="font-bold px-4"
        >
          Reset
        </el-button>
      </el-tooltip>
    </el-form-item>

  </el-form>

</div>

    <!-- Report -->
    <div class="report" v-if="suppliers.length">
      <h2>AMAN GROUP LTD</h2>
      <p class="address">
        Head Office: 2 Ishakha Avenue, Sector-6, Uttara, Dhaka-1230
      </p>
      <h3>List of Suppliers</h3>

      <table>
        <thead>
          <tr>
            <th>Sl.</th>
            <th>Name</th>
            <th>Address</th>
            <th>Phone</th>
            <th>Email</th>
            <th>Contact Person</th>
            <th>Person Phone</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in suppliers" :key="index">
            <td>{{ index + 1 }}</td>
            <td>{{ item.name }}</td>
            <td>{{ item.address }}</td>
            <td>{{ item.phone }}</td>
            <td>{{ item.email }}</td>
            <td>{{ item.contact }}</td>
            <td>{{ item.contactPhone }}</td>
          </tr>
        </tbody>
      </table>
    </div>

  </div>
</template>

<script setup>
import { ref } from "vue";

const supplierType = ref("Local");
const enlisted = ref(false);
const suppliers = ref([]);


const resetFilters = () => {
  supplierType.value = '';
  enlisted.value = false;
  suppliers.value = [];
};

const loadSuppliers = () => {  
  suppliers.value = [
    {
      name: "Aman Groupe Ltd.",
      address: "Motijheel, Dhaka",
      phone: "01317659523",
      email: "engrabdurrhaman@gmail.com",
      contact: "M Zubair Ahamed",
      contactPhone: "01313002611",
    },
    {
      name: "3S Dreams Automobile",
      address: "Kadirgong",
      phone: "",
      email: "",
      contact: "",
      contactPhone: "",
    },
    {
      name: "3Star Trek International Ltd.",
      address: "Dilkusha C/A, Dhaka",
      phone: "01933767423",
      email: "alfuadb71@gmail.com",
      contact: "Faruq Ahmed",
      contactPhone: "",
    },
  ];
};
</script>

<style scoped>
.container {
  padding: 20px;
  font-family: Arial;
}

/* Full Width Filter */
.filter-bar {
  width: 100%;
  max-width: 1000px;   /* control width */
  margin: 0 auto 20px auto; /* center */
  background: #ffffff;
  border: 1px solid #ddd;
  padding: 15px 20px;
  border-radius: 6px;
}

/* Row Layout */
.filter-row {
  display: flex;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
}

/* Form Group */
.form-group {
  display: flex;
  flex-direction: column;
  min-width: 180px;
}

.checkbox {
  flex-direction: row;
  align-items: center;
  margin-top: 22px;
}

/* Inputs */
select {
  padding: 6px;
  border: 1px solid #ccc;
  border-radius: 4px;
}

/* Buttons */
.btn-group {
   display: flex;
  margin-top: 22px;
  gap:  10px;
  
}

button {
  padding: 7px 15px;
  border: none;
  background: #007bff;
  color: white;
  cursor: pointer;
  border-radius: 4px;
}

button.close {
  background: #6c757d;
}

/* Report */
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