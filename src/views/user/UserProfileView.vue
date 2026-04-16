<template>
    <div class="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-8 px-4 mt-16">
        <div class="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-6">
            <!-- LEFT SIDEBAR: Profile Overview -->
            <div
                class="relative bg-white/90 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/40 overflow-hidden p-8 flex flex-col items-center justify-center text-center transition-all hover:shadow-3xl">
                <!-- Avatar -->
                <div class="relative mb-6">
                    <div class="absolute inset-0 bg-blue-400/20 rounded-full blur-2xl"></div>
                    <el-avatar :src="'https://via.placeholder.com/120'" :size="120"
                        class="relative ring-4 ring-white/70 shadow-lg" />
                    <div v-if="!isEdit"
                        class="absolute bottom-0 right-0 w-6 h-6 bg-green-400 rounded-full border-4 border-white shadow">
                    </div>
                </div>

                <h1 class="text-2xl font-bold text-gray-800">{{ authUser.user?.name ?? 'No Name' }}</h1>
                <p class="text-gray-500 mb-4">{{ authUser.user?.email ?? 'No Email' }}

                </p>
                <!-- Edit Button -->
                <div class="mt-8" v-can="'user-edit'">
                    <el-tooltip :content="isEdit ? 'Cancel Editing' : 'Edit User Profile'" placement="top">
                        <el-button 
                            size="large" 
                            @click="toggleEdit"
                            :class="isEdit 
                                ? '!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)]' 
                                : '!bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)]'"
                            class="!px-8 !py-3 !rounded-xl font-medium hover:!scale-105 transition-transform border-none"
                        >
                            <el-icon class="mr-2">
                                <component :is="isEdit ? Close : Edit" />
                            </el-icon>
                            {{ isEdit ? 'Cancel' : 'Edit Profile' }}
                        </el-button>
                    </el-tooltip>
                </div>
            </div>


            <!-- MAIN CONTENT -->
            <div class="lg:col-span-3 space-y-6">
                <!-- View Mode -->
                <div v-if="!isEdit" class="space-y-6">
                    <!-- Smart Summary -->
                    <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div v-for="(card, i) in statCards" :key="i" @click="$router.push(card.route)"
                            :class="['rounded-2xl p-6 text-black shadow-xl hover:scale-[1.02] transition-all cursor-pointer', card.bg]">
                            <div class="flex justify-between mb-3">
                                <div class="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                                    <i :class="card.icon" class="text-2xl"></i>
                                </div>
                                <span class="text-xs bg-white/20 px-2 py-1 rounded-full">{{ card.tag }}</span>
                            </div>
                            <h3 class="text-sm font-bold mb-1">{{ card.value }}</h3>
                            <p class="text-sm opacity-80">{{ card.label }}</p>
                        </div>
                    </div>

                    <!-- Info Card -->
                    <div class="bg-white/90 backdrop-blur-xl border border-white/30 rounded-2xl shadow-xl p-8">
                        <h2 class="text-2xl font-semibold text-gray-800 mb-8 flex items-center gap-2">
                            <i class="el-icon-document"></i> Profile Details
                        </h2>

                        <!-- SINGLE GRID -->
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div
                                class="group p-4 rounded-xl hover:bg-gradient-to-r hover:from-blue-50 hover:to-transparent transition-all">
                                <p class="text-sm text-gray-500 mb-1">Full Name</p>
                                <p class="text-lg font-medium text-gray-800">
                                    {{ authUser.username?.username || 'N/A' }}
                                </p>
                            </div>

                            <div
                                class="group p-4 rounded-xl hover:bg-gradient-to-r hover:from-blue-50 hover:to-transparent transition-all">
                                <p class="text-sm text-gray-500 mb-1">User Name</p>
                                <p class="text-lg font-medium text-gray-800">
                                    {{ authUser.user?.username || 'N/A' }}
                                </p>
                            </div>

                            <div
                                class="group p-4 rounded-xl hover:bg-gradient-to-r hover:from-blue-50 hover:to-transparent transition-all">
                                <p class="text-sm text-gray-500 mb-1">Email</p>
                                <p class="text-lg font-medium text-gray-800">
                                    {{ authUser.user?.email || 'N/A' }}
                                </p>
                            </div>

                            <div
                                class="group p-4 rounded-xl hover:bg-gradient-to-r hover:from-blue-50 hover:to-transparent transition-all">
                                <p class="text-sm text-gray-500 mb-1">User Phone</p>
                                <p class="text-lg font-medium text-gray-800">
                                    {{ authUser.user?.phone || 'N/A' }}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Edit Mode -->
                <div v-else>
                    <el-form :model="form" label-position="top" :rules="rules" ref="formRef" size="large"
                        class="space-y-8">
                        <!-- Basic Info -->
                        <div class="bg-white/90 rounded-2xl border border-gray-100 shadow-xl overflow-hidden">
                            <div class="bg-gradient-to-r from-primary to-indigo-600 text-white p-6">
                                <h3 class="text-xl font-bold flex items-center gap-3">
                                    <i class="el-icon-user"></i> Basic Information
                                </h3>
                            </div>
                            <div class="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                                <el-form-item label="Full Name" prop="name" required>
                                    <el-input v-model="form.name" prefix-icon="el-icon-user" />
                                    <span v-if="territoryUserStore.errors?.name"
                                        class="text-red-500 text-sm mt-1 block">
                                        {{ territoryUserStore.errors.name }}
                                    </span>
                                </el-form-item>

                                <el-form-item label="User Name" prop="username" required>
                                    <el-input v-model="form.username" prefix-icon="el-icon-user" />
                                    <span v-if="territoryUserStore.errors?.username"
                                        class="text-red-500 text-sm mt-1 block">
                                        {{ territoryUserStore.errors.username }}
                                    </span>
                                </el-form-item>

                                <el-form-item label="Email Address" prop="email">
                                    <el-input v-model="form.email" prefix-icon="el-icon-message" />
                                    <span v-if="territoryUserStore.errors?.email"
                                        class="text-red-500 text-sm mt-1 block">
                                        {{ territoryUserStore.errors.email }}
                                    </span>
                                </el-form-item>

                                <el-form-item v-if="auth.role[0] == 'superadmin'" label="Password" prop="password"
                                    v-can="'user-password-change'">
                                    <el-input v-model="form.password" type="password" show-password
                                        prefix-icon="el-icon-lock" />
                                    <span v-if="territoryUserStore.errors?.password"
                                        class="text-red-500 text-sm mt-1 block">
                                        {{ territoryUserStore.errors.password }}
                                    </span>
                                </el-form-item>
                            </div>
                        </div>

                        <!-- Buttons -->
                        <div v-can="'user-edit'" class="flex justify-end gap-4 mt-8">
                            <el-tooltip content="Cancel and Revert Changes" placement="top">
                                <el-button class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] border-none hover:opacity-90 font-bold px-6" size="large" @click="toggleEdit">Cancel</el-button>
                            </el-tooltip>
                            <el-tooltip content="Save Profile Changes" placement="top">
                                <el-button size="large" :loading="saving"
                                    class="!px-8 !py-3 !rounded-xl !bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)] !border-none hover:opacity-90 font-bold"
                                    @click="saveProfile">
                                    <el-icon class="mr-1"><Check /></el-icon> Save Changes
                                </el-button>
                            </el-tooltip>
                        </div>
                    </el-form>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed, watch } from 'vue'
import { Edit, Close, Check } from '@element-plus/icons-vue'
// import { useTerritoryGetStore } from '@/stores/territoryGetStore'
import { useUserStore } from '@/stores/user/userStore'
import { useAuthStore } from '@/stores/user/auth'
import dayjs from 'dayjs'
import { useRoute } from 'vue-router'

const route = useRoute()
const auth = useAuthStore()

// Stores
// const territoryGetStore = useTerritoryGetStore()
const territoryUserStore = useUserStore()

// Computed auth user
const authUser = computed(() => territoryUserStore.user_profile || {})

// Form validation rules
const rules = {
    name: [{ required: true, message: 'Full Name is required', trigger: 'blur' }],
    username: [{ required: true, message: 'User Name is required', trigger: 'blur' }],
    email: [
        { type: 'email', message: 'Please enter a valid email address', trigger: 'blur' }
    ],
    password: [
        { min: 6, message: 'Password must be at least 6 characters', trigger: 'blur' }
    ]
}

// Reactive state
const isEdit = ref(false)
const saving = ref(false)
const formRef = ref(null)

// Form data - initialize with empty values
const form = reactive({
    name: '',
    username: '',
    email: '',
    password: '',
    phone: ''
})

// Stat Cards
const statCards = computed(() => [
    {
        icon: 'el-icon-user',
        value: territoryUserStore.user_profile?.roles?.[0] || 'N/A',
        label: 'Role',
        tag: 'Assign Role',
        route: '#',
        bg: 'bg-gradient-to-br from-secondary to-primary'
    },
    {
        icon: 'el-icon-data-line',
        value: 'Log in',
        label: territoryUserStore.user_profile?.last_login_at
            ? dayjs(territoryUserStore.user_profile.last_login_at).format('DD MMM YYYY, hh:mm A')
            : 'N/A',
        tag: 'Last Login Time',
        route: '#',
        bg: 'bg-gradient-to-br from-pink-500 to-pink-600'
    }
])

// Watch for changes in authUser and update form
watch(authUser, (newUser) => {
    if (newUser?.user) {
        Object.assign(form, {
            name: newUser.user.name || '',
            username: newUser.user.username || '',
            email: newUser.user.email || '',
            phone: newUser.user.phone || '',
            password: ''
        })
    }
}, { immediate: true })

// Lifecycle
onMounted(async () => {
    // Fetch user profile
    await territoryUserStore.userProfileShow(route.params.username)

    const profile = territoryUserStore.user_profile
    if (!profile?.id) return

    // Fetch territories
    // await territoryGetStore.fetchGetUserTerritories(profile.id)
})

// Methods
function toggleEdit() {
    if (isEdit.value) {
        // Cancel - reset form to current user data
        if (authUser.value?.user) {
            Object.assign(form, {
                name: authUser.value.user.name || '',
                username: authUser.value.user.username || '',
                email: authUser.value.user.email || '',
                phone: authUser.value.user.phone || '',
                password: ''
            })
        }
    }
    isEdit.value = !isEdit.value
}

async function saveProfile() {
    if (!formRef.value) return

    try {
        // Validate form
        await formRef.value.validate()

        saving.value = true

        const userId = authUser.value?.user?.id
        if (!userId) {
            console.error('User ID not found')
            return
        }

        // API request
        await territoryUserStore.singleUserUpdate(userId, form)

        isEdit.value = false
    } catch (error) {
        console.error('Update failed:', error)
    } finally {
        saving.value = false
    }
}
</script>