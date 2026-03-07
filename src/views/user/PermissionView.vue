<template>
    <div class="mob">
        <div class="flex justify-between items-center mb-4">
            <h2 class="text-xl font-semibold text-gray-700"> Permission Lists</h2>
            <el-button v-show="user?.id == 1" v-can="'permission-create'" type="primary" @click="openModal()">+ Add {{
                title }}</el-button>
        </div>

        <!-- <pre>{{ store.permissions }}</pre> -->
        <!-- Table -->
        <div class="max-h-[550px] overflow-y-auto overflow-x-auto border rounded shadow mt-6">
            <table class="min-w-full table-fixed border-collapse text-sm">
                <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] sticky top-0 z-1">
                    <tr>
                        <th class="th">SL</th>
                        <th class="th">Name</th>
                        <th class="th">Module</th>
                        <th class="th" v-show="user?.id == 1" v-can="'permission-edit'">Action</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="(value, index) in store.permissions" :key="value.id"
                        :style="{ opacity: 0.9 }">
                        <!-- Serial Number -->
                        <td class="td text-center font-semibold">{{ index + 1 }}</td>

                        <td class="td font-mono">

                            {{ value.name ?? 'N/A' }}
                        </td>
                        <td class="td font-mono">

                            {{ value.module ?? 'N/A' }}
                        </td>

                        <td class="td " v-show="user?.id == 1" v-can="'permission-edit'">
                            <button @click="openModal(value)" class="px-3 py-1 bg-[var(--primary-btn-bg)] text-[var(--primary-btn-color)] font-bold rounded mr-2 hover:opacity-90 shadow-sm transition-all"
                                v-show="user?.id == 1" v-can="'permission-edit'">
                                Edit</button>
                            <!-- <button @click="deletepermission(value.id)" class="px-2 py-1 bg-red-500 text-white rounded">🗑 Delete</button> -->

                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
        <!-- <pre>{{ store.pagination }}</pre> -->
        <!-- Pagination -->
        <div v-if="store.pagination.total > 0" class="mt-4 flex justify-end">
            <el-pagination background layout="prev, pager, next, total" :current-page="store.pagination.current_page"
                :page-size="store.pagination.per_page" :total="store.pagination.total"
                @current-change="store.goToPage" />
        </div>

        <el-dialog :title="isEdit ? 'Edit Permission' : 'Add Permission'" v-model="isModalOpen" width="500px">
            <el-form ref="formRef" :model="form" :rules="rules" label-width="140px" enctype="multipart/form-data">

                <!-- permission Name -->
                <el-form-item label="permission Name" prop="name">
                    <el-input v-model="form.name" placeholder="Enter permission name" />
                </el-form-item>

                <el-form-item label="Module Name" prop="module">
                    <el-input v-model="form.module" placeholder="Enter Module name" />
                </el-form-item>
            </el-form>

            <template #footer>
                <el-button class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] border-none hover:opacity-90 font-bold" @click="isModalOpen = false">Cancel</el-button>
                <el-button class="!bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] border-none hover:opacity-90 font-bold" @click="savePermission" :loading="saving">
                    {{ isEdit ? "Update" : "Save" }}
                </el-button>
            </template>
        </el-dialog>

    </div>
</template>

<script setup>
import { ref, computed, watchEffect, onMounted } from 'vue'
import { usePermissionStore } from '@/stores/user/setup/permissionStore';




const store = usePermissionStore()
const user = JSON.parse(localStorage.getItem('user')) || null
const form = ref({ id: null, name: '', module: '' })
const formRef = ref();
const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false);




const rules = {
    name: [{ required: true, message: "name is required", trigger: "blur" }],
    module: [{ required: true, message: "module is required", trigger: "blur" }],
};


// Assign a color to each module
const moduleColors = computed(() => {
    const colors = ['#FDE2E2', '#DFF6DD', '#D0E7FF', '#FFF3CD', '#E9D5FF'] // red, green, blue, yellow, purple
    const map = {}
    let idx = 0
    store.permissions.forEach(p => {
        if (!map[p.module]) {
            map[p.module] = colors[idx % colors.length]
            idx++
        }
    })
    return map
})



function openModal(item = null) {
    if (item) {
        // Edit mode
        isEdit.value = true;
        form.value = { ...item };


    } else {
        // Create mode
        isEdit.value = false;
        form.value = { id: null, name: '' };
    }

    isModalOpen.value = true;
}


async function savePermission() {


    await formRef.value.validate(async (valid) => {
        if (!valid) return;  // যদি validation fail হয়, function stop

        isModalOpen.value = false;  // close modal immediately

        saving.value = true; // loading state
        try {
            if (isEdit.value) {

                // edit mode → call update API
                await store.updatePermission(form.value);
            } else {
                // create mode → call add API
                await store.addPermission(form.value);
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

    };

}

function deletePermission(id) {
    if (confirm("Are you sure you want to delete this item?")) {
        store.deletePermission(id);
    }
}
onMounted(() => store.fetchPermissions(1))
</script>

<style scoped>
.th {
    border: 1px solid #1e40af;
    padding: 0.5rem 1rem;
    text-align: left;
    background-color: var(--table-header-bg);
    color: var(--table-header-color);
}

.td {
    border: 1px solid #d1d5db;
    padding: 0.5rem 1rem;
    background-color: var(--table-body-bg);
    color: var(--table-body-color);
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
