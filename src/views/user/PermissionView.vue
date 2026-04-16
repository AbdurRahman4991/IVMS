<template>
    <div class="mob">
        <div class="flex flex-wrap justify-between items-center gap-4 mb-4">
            <h2 class="text-xl font-semibold text-gray-700"> Permission Lists</h2>
            <el-button 
                
                v-can:create="'usersPermissionToolStripMenuItem'" 
                class="lg:!inline-flex !hidden border-none hover:opacity-90 font-bold" 
                style="background-color: var(--primary-btn-bg) !important; color: var(--primary-btn-color) !important;"
                @click="openModal()"
            >
                + Add {{ title }}
            </el-button>
        </div>

        <!-- <pre>{{ store.permissions }}</pre> -->
        <!-- Table (Desktop) -->
        <div class="hidden md:block max-h-[550px] overflow-y-auto overflow-x-auto border rounded shadow mt-6 bg-white">
            <table class="min-w-full table-fixed border-collapse text-sm">
                <thead class="bg-[var(--table-header-bg)] text-[var(--table-header-color)] sticky top-0 z-1">
                    <tr>
                        <th class="th">SL</th>
                        <th class="th">Name</th>
                        <th class="th">Module</th>
                        <th class="th" v-can:edit="'usersPermissionToolStripMenuItem'">Action</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="(value, index) in store.permissions" :key="value.rId"
                        :style="{ opacity: 0.9 }">
                        <!-- Serial Number -->
                        <td class="td text-center font-semibold">{{ index + 1 }}</td>

                        <td class="td font-mono">
                            {{ value.rDisplayName ?? 'N/A' }}
                        </td>
                        <td class="td font-mono">
                            {{ value.rResourceName ?? 'N/A' }}
                        </td>

                        <td class="td flex items-center justify-center gap-2" v-can:edit="'usersPermissionToolStripMenuItem'">
                            <button @click="openModal(value)" 
                                class="px-3 py-1 border-none font-bold rounded hover:opacity-90 shadow-sm transition-all text-xs"
                                style="background-color: var(--primary-btn-bg) !important; color: var(--primary-btn-color) !important;">
                                Edit
                            </button>
                            <button @click="deletePermission(value.rId)" 
                                class="px-3 py-1 border-none font-bold rounded hover:opacity-90 shadow-sm transition-all text-xs"
                                style="background-color: var(--danger-btn-bg) !important; color: var(--danger-btn-color) !important;">
                                Delete
                            </button>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>

        <!-- Mobile Card View -->
        <div class="md:hidden mt-6 space-y-4 pb-20">
            <div v-for="(value, index) in store.permissions" :key="value.rId"
                class="bg-white p-4 rounded-xl shadow border border-gray-100">
                <div class="flex justify-between items-start mb-2">
                    <span class="text-xs font-bold text-gray-400">#{{ index + 1 }}</span>
                    <span class="px-2 py-0.5 rounded-full text-xs font-semibold" 
                        :style="{ backgroundColor: moduleColors[value.rmId], color: '#333' }">
                        {{ value.rmId }}
                    </span>
                </div>
                <h3 class="font-bold text-gray-800 break-all">{{ value.rDisplayName }}</h3>
                <p class="text-xs text-gray-400 font-mono mt-1">{{ value.rResourceName }}</p>
                
                <div class="mt-4 flex justify-end gap-2">
                    <el-button 
                        size="small"
                        v-can:edit="'usersPermissionToolStripMenuItem'"
                        class="border-none font-bold shadow-sm"
                        style="background-color: var(--primary-btn-bg) !important; color: var(--primary-btn-color) !important;"
                        @click="openModal(value)"
                    >
                        Edit
                    </el-button>
                    <el-button 
                        size="small"
                        v-can:delete="'usersPermissionToolStripMenuItem'"
                        class="border-none font-bold shadow-sm"
                        style="background-color: var(--danger-btn-bg) !important; color: var(--danger-btn-color) !important;"
                        @click="deletePermission(value.rId)"
                    >
                        Delete
                    </el-button>
                </div>
            </div>
        </div>
        <!-- <pre>{{ store.pagination }}</pre> -->
        <!-- Pagination -->
        <div v-if="store.pagination.total > 0" class="mt-4 flex justify-end">
            <el-pagination background layout="prev, pager, next, total" :current-page="store.pagination.current_page"
                :page-size="store.pagination.per_page" :total="store.pagination.total"
                @current-change="store.goToPage" />
        </div>

        <el-dialog :title="isEdit ? 'Edit Permission' : 'Add Permission'" v-model="isModalOpen" :width="dialogWidth">
            <el-form ref="formRef" :model="form" :rules="rules" label-width="140px">

                <!-- Display Name -->
                <el-form-item label="Display Name" prop="rDisplayName">
                    <el-input v-model="form.rDisplayName" placeholder="Enter display name" />
                </el-form-item>

                <el-form-item label="Resource Name" prop="rResourceName">
                    <el-input v-model="form.rResourceName" placeholder="Enter resource name (e.g. GlobalMenu)" />
                </el-form-item>

                <el-form-item label="Module ID" prop="rmId">
                    <el-select
                        v-model="form.rmId"
                        placeholder="Select e.g. 02"
                        clearable
                        filterable
                    >
                    <el-option
                            v-for="r in roles"
                            :key="r.id"
                            :label="r.name"
                            :value="r.id"
                            />

                    </el-select>
                </el-form-item>
            </el-form>

            <template #footer>
                <el-button 
                    class="border-none hover:opacity-90 font-bold" 
                    style="background-color: var(--danger-btn-bg) !important; color: var(--danger-btn-color) !important;"
                    @click="isModalOpen = false"
                >
                    Cancel
                </el-button>
                <el-button 
                    class="border-none hover:opacity-90 font-bold shadow-sm" 
                    style="background-color: var(--save-btn-bg) !important; color: var(--save-btn-color) !important;"
                    @click="savePermission" 
                    :loading="saving"
                >
                    {{ isEdit ? "Update" : "Save" }}
                </el-button>
            </template>
        </el-dialog>

        <!-- Mobile FAB for Add Permission -->
        <div class="lg:hidden fixed bottom-6 right-6 z-50" v-can="'permission-create'">
            <button
                @click="openModal()"
                class="w-14 h-14 rounded-full shadow-2xl flex items-center justify-center text-white transition-transform active:scale-90 hover:scale-105"
                style="background-color: var(--primary-btn-bg) !important;"
            >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-[var(--primary-btn-color)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M12 4v16m8-8H4" />
                </svg>
            </button>
        </div>

    </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { usePermissionStore } from '@/stores/user/setup/permissionStore';




const store = usePermissionStore()
const user = JSON.parse(localStorage.getItem('user')) || null
const form = ref({ rId: null, rDisplayName: '', rResourceName: '', rmId: '' })
const formRef = ref();
const isModalOpen = ref(false)
const isEdit = ref(false)
const saving = ref(false);

const title = 'Permission'

// Modal Responsiveness logic
const windowWidth = ref(window.innerWidth)
const updateWidth = () => {
    windowWidth.value = window.innerWidth
}

onMounted(() => {
    window.addEventListener('resize', updateWidth)
})

onBeforeUnmount(() => {
    window.removeEventListener('resize', updateWidth)
})

const dialogWidth = computed(() => {
    if (windowWidth.value < 768) return '95%'
    return '500px'
})




const rules = {
    rDisplayName: [{ required: true, message: "Display name is required", trigger: "blur" }],
    rResourceName: [{ required: true, message: "Resource name is required", trigger: "blur" }],
    rmId: [{ required: true, message: 'Please select a module', trigger: 'blur' }],
};


// Assign a color to each module
const moduleColors = computed(() => {
    const colors = ['#FDE2E2', '#DFF6DD', '#D0E7FF', '#FFF3CD', '#E9D5FF']
    const map = {}
    let idx = 0
    store.permissions.forEach(p => {
        if (!map[p.rmId]) {
            map[p.rmId] = colors[idx % colors.length]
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
        resetForm();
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
        rId: null,
        rDisplayName: '',
        rResourceName: '',
        rmId: '',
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
