
<template>
  <div class="p-6">
    <h1 class="text-2xl font-bold mb-4">Approval System</h1>

    <!-- Tabs -->
    <div class="flex gap-4 mb-6">
      <button @click="tab='permissions'" :class="tabClass('permissions')">
  Permissions
</button>
      <button @click="tab='settings'" :class="tabClass('settings')">Settings</button>
      <button @click="tab='approvals'" :class="tabClass('approvals')">My Approvals</button>
      
    </div>

    <div v-if="tab === 'permissions'">
  <h2 class="text-xl font-semibold mb-4">User Permissions</h2>

  <div class="mb-4">
    <label>User</label>
    <select v-model="permission.user" class="border p-2 w-full">
      <option v-for="u in users" :key="u.id" :value="u.id">
        {{ u.name }}
      </option>
    </select>
  </div>

  <div class="mb-4">
    <label>Process</label>
    <select v-model="permission.process" class="border p-2 w-full">
      <option v-for="p in processes" :key="p.id" :value="p.id">
        {{ p.name }}
      </option>
    </select>
  </div>



  <button class="bg-green-600 text-white px-4 py-2 rounded">
    Save Permission
  </button>
</div>

    <!-- SETTINGS -->
    <div v-if="tab === 'settings'">
      <h2 class="text-xl font-semibold mb-4">Approval Settings</h2>

      <div class="mb-4">
        <label class="block mb-1">Process</label>
        <select v-model="selectedProcess" class="border p-2 w-full">
          <option disabled value="">Select Process</option>
          <option v-for="p in processes" :key="p.id" :value="p.id">{{ p.name }}</option>
        </select>
      </div>

      <div>
        <h3 class="font-semibold mb-2">Levels</h3>
        <div v-for="(level, index) in levels" :key="index" class="border p-3 mb-2 rounded">
          <div class="flex justify-between mb-2">
            <span>Level {{ index + 1 }}</span>
            <button @click="removeLevel(index)" class="text-red-500">Remove</button>
          </div>

          <select v-model="level.user" class="border p-2 w-full">
            <option disabled value="">Select User</option>
            <option v-for="u in users" :key="u.id" :value="u.id">{{ u.name }}</option>
          </select>
        </div>

        <button @click="addLevel" class="bg-blue-500 text-white px-4 py-2 rounded">Add Level</button>
      </div>

      <button class="mt-4 bg-green-600 text-white px-6 py-2 rounded">Save Settings</button>
    </div>

    <!-- APPROVAL LIST -->
    <div v-if="tab === 'approvals'">
      <h2 class="text-xl font-semibold mb-4">My Approvals</h2>

      <table class="w-full border">
        <thead>
          <tr class="bg-gray-200">
            <th class="p-2 border">Doc No</th>
            <th class="p-2 border">Type</th>
            <th class="p-2 border">Status</th>
            <th class="p-2 border">Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in approvals" :key="item.id">
            <td class="p-2 border">{{ item.doc }}</td>
            <td class="p-2 border">{{ item.type }}</td>
            <td class="p-2 border">{{ item.status }}</td>
            <td class="p-2 border">
              <button class="bg-green-500 text-white px-2 py-1 mr-2 rounded">Approve</button>
              <button class="bg-red-500 text-white px-2 py-1 rounded">Reject</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const tab = ref('settings')

const selectedProcess = ref('')

const processes = ref([
  { id: 1, name: 'Sales Return' },
  { id: 2, name: 'Supplier Update' }
])

const users = ref([
  { id: 1, name: 'Manager' },
  { id: 2, name: 'Admin' },
  { id: 3, name: 'Director' }
])

const levels = ref([
  { user: '' }
])

const approvals = ref([
  { id: 1, doc: 'DOC001', type: 'Return', status: 'Pending' },
  { id: 2, doc: 'DOC002', type: 'Update', status: 'Pending' }
])

const permission = ref({
  user: '',
  process: '',
  can_create: false
})

const addLevel = () => {
  levels.value.push({ user: '' })
}

const removeLevel = (index) => {
  levels.value.splice(index, 1)
}

const tabClass = (name) => {
  return tab.value === name
    ? 'bg-blue-600 text-white px-4 py-2 rounded'
    : 'bg-gray-200 px-4 py-2 rounded'
}
</script>

<style>
body {
  font-family: Arial, sans-serif;
}
</style>
