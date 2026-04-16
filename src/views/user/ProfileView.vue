<template>
  <div class="min-h-screen bg-slate-50/50 py-8 px-4 sm:px-6 lg:px-8 mt-16">
    <div class="max-w-7xl mx-auto">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        <!-- LEFT SIDEBAR: Profile Overview -->
        <div class="lg:col-span-4 space-y-6">
          <div class="bg-white rounded-3xl shadow-sm border border-slate-200/60 overflow-hidden transition-all hover:shadow-md">
            <div class="h-32 bg-gradient-to-r from-blue-600 to-indigo-700"></div>
            <div class="px-6 pb-8 -mt-16 flex flex-col items-center text-center">
              <!-- Avatar -->
              <div class="relative mb-4">
                <div class="absolute inset-0 bg-blue-400/20 rounded-full blur-2xl"></div>
                <el-avatar 
                  :src="auth.user?.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + auth.user?.username" 
                  :size="120"
                  class="relative ring-4 ring-white shadow-xl hover:scale-105 transition-transform duration-300" 
                />
                <div 
                  class="absolute bottom-2 right-2 w-6 h-6 rounded-full border-4 border-white shadow-sm"
                  :class="auth.user?.status ? 'bg-green-500' : 'bg-slate-300'"
                  v-tippy="auth.user?.status ? 'Active' : 'Inactive'"
                ></div>
              </div>

              <h1 class="text-2xl font-bold text-slate-800 tracking-tight">{{ auth.user?.username || 'User Name' }}</h1>
              <p class="text-slate-500 font-medium mb-1">{{ auth.user?.email || 'No Email' }}</p>
              <div class="flex items-center gap-2 mb-6">
                <el-tag effect="dark" round class="!bg-indigo-50 !text-indigo-600 !border-indigo-100 !font-semibold">
                  {{ auth.roleName || 'No Role Assigned' }}
                </el-tag>
                <el-tag :type="auth.user?.status ? 'success' : 'info'" round class="!font-semibold">
                  {{ auth.user?.status ? 'Active' : 'Inactive' }}
                </el-tag>
              </div>

              <!-- Action Button -->
              <el-button 
                size="large" 
                @click="toggleEdit"
                :class="isEdit 
                  ? '!bg-rose-50 !text-rose-600 !border-rose-100' 
                  : '!bg-blue-600 !text-white !border-blue-600 shadow-lg shadow-blue-200'"
                class="!px-10 !py-6 !rounded-2xl font-bold hover:!scale-[1.02] active:!scale-[0.98] transition-all w-full flex items-center justify-center gap-2"
              >
                <el-icon class="text-lg">
                  <component :is="isEdit ? Close : Edit" />
                </el-icon>
                {{ isEdit ? 'Cancel' : 'Edit Profile' }}
              </el-button>
            </div>
          </div>

          <!-- Quick Stats / Assigned Companies -->
          <div class="bg-white rounded-3xl shadow-sm border border-slate-200/60 p-6">
            <h3 class="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 px-2">Assigned Companies</h3>
            <div class="space-y-2">
              <div v-if="!auth.userCompanies?.length" class="text-center py-6 text-slate-400 italic bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                No companies assigned
              </div>
              <div 
                v-for="company in auth.userCompanies" 
                :key="company.id"
                class="flex items-center gap-3 p-3 rounded-2xl hover:bg-slate-50 transition-colors group border border-transparent hover:border-slate-100"
              >
                <div class="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-sm">
                  {{ company.name?.substring(0, 1).toUpperCase() }}
                </div>
                <div class="flex-1 min-w-0">
                  <p class="text-sm font-semibold text-slate-700 truncate">{{ company.name }}</p>
                  <p class="text-xs text-slate-400">ID: {{ company.id }}</p>
                </div>
                <el-icon v-if="String(company.id) === String(auth.selectedCompanyId)" class="text-green-500 text-lg"><CircleCheckFilled /></el-icon>
              </div>
            </div>
          </div>
        </div>

        <!-- MAIN CONTENT -->
        <div class="lg:col-span-8 space-y-6">
          
          <!-- Stat Cards -->
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div v-for="(card, i) in statCards" :key="i"
              class="relative bg-white p-6 rounded-3xl shadow-sm border border-slate-200/60 overflow-hidden group hover:shadow-md transition-all cursor-default">
              <div :class="['absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 rounded-full opacity-5 transition-transform group-hover:scale-110', card.iconBg]"></div>
              <div class="flex items-start justify-between relative z-10">
                <div :class="['w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm', card.iconBg, card.iconColor]">
                  <el-icon class="text-2xl"><component :is="card.icon" /></el-icon>
                </div>
                <span class="text-[10px] font-bold uppercase tracking-widest text-slate-400">{{ card.tag }}</span>
              </div>
              <div class="mt-4 relative z-10">
                <h3 class="text-lg font-extrabold text-slate-800">{{ card.value }}</h3>
                <p class="text-sm text-slate-500 font-medium">{{ card.label }}</p>
              </div>
            </div>
          </div>

          <!-- Profile Details Section -->
          <div class="bg-white rounded-3xl shadow-sm border border-slate-200/60 overflow-hidden">
            <div v-if="!isEdit">
              <div class="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <h2 class="text-xl font-bold text-slate-800 flex items-center gap-3">
                  <el-icon class="text-blue-600"><Document /></el-icon>
                  Account Details
                </h2>
              </div>

              <div class="p-8">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                  <div v-for="(label, key) in infoMap" :key="key" class="group">
                    <p class="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">{{ label }}</p>
                    <div class="flex items-center gap-3">
                      <p class="text-lg text-slate-700 font-semibold group-hover:text-blue-600 transition-colors">
                        {{ auth.user[key] || 'Not Set' }}
                      </p>
                    </div>
                  </div>
                  
                  <div class="group">
                    <p class="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Assigned Role</p>
                    <p class="text-lg text-slate-700 font-semibold">{{ auth.roleName || 'N/A' }}</p>
                  </div>

                  <div class="group">
                    <p class="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Last Sync</p>
                    <p class="text-lg text-slate-700 font-semibold">
                      {{ auth.loginTime ? dayjs(parseInt(auth.loginTime)).format('DD MMM YYYY, hh:mm A') : 'N/A' }}
                    </p>
                  </div>
                </div>

                <div class="mt-12 p-6 bg-amber-50 rounded-2xl border border-amber-100 flex items-start gap-4">
                  <el-icon class="text-xl text-amber-500 mt-1"><Warning /></el-icon>
                  <div>
                    <h4 class="font-bold text-amber-800">Security Note</h4>
                    <p class="text-sm text-amber-700/80 leading-relaxed font-medium">To maintain account security, ensure your registered email address is up to date. Passwords should be changed periodically from the Change Password menu.</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Edit Mode -->
            <div v-else>
              <div class="px-8 py-6 border-b border-slate-100 bg-blue-600 text-white">
                <h2 class="text-xl font-bold flex items-center gap-3">
                  <el-icon><User /></el-icon>
                  Update Personal Information
                </h2>
              </div>
              
              <div class="p-8">
                <el-form 
                  :model="form" 
                  label-position="top" 
                  :rules="rules" 
                  ref="formRef" 
                  size="large"
                >
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    <el-form-item label="Full Name" prop="name" class="!mb-0">
                      <el-input v-model="form.name" placeholder="Enter your full name">
                        <template #prefix><el-icon><User /></el-icon></template>
                      </el-input>
                      <p v-if="auth.errors.name" class="text-rose-500 text-xs mt-1.5 font-medium">{{ auth.errors.name }}</p>
                    </el-form-item>

                    <el-form-item label="Email Address" prop="email" class="!mb-0">
                      <el-input v-model="form.email" placeholder="Enter your email">
                        <template #prefix><el-icon><Message /></el-icon></template>
                      </el-input>
                      <p v-if="auth.errors.email" class="text-rose-500 text-xs mt-1.5 font-medium">{{ auth.errors.email }}</p>
                    </el-form-item>
                  </div>

                  <div class="bg-slate-50 rounded-3xl p-6 md:p-8 border border-slate-200/60 mb-8">
                    <h3 class="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6 flex items-center gap-2">
                      <el-icon><Lock /></el-icon> Password Security
                    </h3>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <el-form-item label="Old Password" prop="old_password">
                        <el-input v-model="form.old_password" type="password" show-password placeholder="Current password">
                          <template #prefix><el-icon><Unlock /></el-icon></template>
                        </el-input>
                      </el-form-item>

                      <el-form-item label="New Password" prop="password">
                        <el-input v-model="form.password" type="password" show-password placeholder="Minimum 6 characters">
                          <template #prefix><el-icon><Lock /></el-icon></template>
                        </el-input>
                      </el-form-item>

                      <el-form-item label="Confirm New Password" prop="password_confirmation" class="md:col-span-2">
                        <el-input v-model="form.password_confirmation" type="password" show-password placeholder="Re-type new password">
                          <template #prefix><el-icon><CircleCheck /></el-icon></template>
                        </el-input>
                      </el-form-item>
                    </div>
                  </div>

                  <div class="flex flex-col sm:flex-row justify-end gap-3 pt-6 border-t border-slate-100">
                    <el-button 
                      size="large"
                      class="!rounded-xl !px-8 font-bold !bg-white !text-slate-500 !border-slate-200 hover:!bg-slate-50"
                      @click="toggleEdit"
                    >
                      Discard Changes
                    </el-button>
                    <el-button 
                      size="large" 
                      :loading="saving"
                      class="!rounded-xl !px-10 font-bold !bg-blue-600 !text-white !border-blue-600 shadow-lg shadow-blue-100"
                      @click="saveProfile"
                    >
                      <el-icon class="mr-2"><Check /></el-icon>
                      Sync Profile
                    </el-button>
                  </div>
                </el-form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useAuthStore } from '@/stores/user/auth'
import dayjs from 'dayjs'
import { 
  User, 
  Edit, 
  Close, 
  Check, 
  Document, 
  Message, 
  Lock, 
  Unlock, 
  CircleCheck, 
  CircleCheckFilled,
  Warning,
  Tickets,
  OfficeBuilding,
  Key
} from '@element-plus/icons-vue'

const auth = useAuthStore()

const isEdit = ref(false)
const saving = ref(false)
const formRef = ref(null)

const form = reactive({
  name: '',
  email: '',
  old_password: '',
  password: '',
  password_confirmation: ''
})

const rules = {
  name: [{ required: true, message: 'Full Name is required', trigger: 'blur' }],
  email: [
    { required: true, message: 'Email is required', trigger: 'blur' },
    { type: 'email', message: 'Please input a valid email address', trigger: 'blur' }
  ],
  password: [
    { min: 6, message: 'Password must be at least 6 characters', trigger: 'blur' }
  ],
  password_confirmation: [
    {
      validator: (rule, value, callback) => {
        if (value && value !== form.password) {
          callback(new Error('Passwords do not match'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

const statCards = computed(() => [
  {
    icon: Key,
    value: auth.roleName || 'Restricted',
    label: 'Primary Role',
    tag: 'Authentication',
    iconBg: 'bg-indigo-50',
    iconColor: 'text-indigo-600'
  },
  {
    icon: OfficeBuilding,
    value: auth.userCompanies?.length || 0,
    label: 'Assigned Companies',
    tag: 'Access Control',
    iconBg: 'bg-blue-50',
    iconColor: 'text-blue-600'
  },
  {
    icon: CircleCheckFilled,
    value: auth.user?.status ? 'Authenticated' : 'Disabled',
    label: 'Account Status',
    tag: 'Identity',
    iconBg: auth.user?.status ? 'bg-emerald-50' : 'bg-rose-50',
    iconColor: auth.user?.status ? 'text-emerald-600' : 'text-rose-600'
  }
])

const infoMap = {
  name: 'Display Name',
  username: 'Account Login ID',
  email: 'Recovery Email',
}

function toggleEdit() {
  if (!isEdit.value) {
    form.name = auth.user?.name || ''
    form.email = auth.user?.email || ''
    form.old_password = ''
    form.password = ''
    form.password_confirmation = ''
  }
  isEdit.value = !isEdit.value
}

async function saveProfile() {
  if (!formRef.value) return

  try {
    const valid = await formRef.value.validate()
    if (!valid) return

    saving.value = true
    await auth.UserUpdate(
      auth.user.id,
      form.name,
      form.email,
      form.password,
      form.old_password,
      form.password_confirmation
    )

    isEdit.value = false
  } catch (error) {
    console.error('Update failed:', error)
  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  // Refresh profile data on mount to ensure latest state
  await auth.initialize()
})
</script>

<style scoped>
.el-form-item :deep(.el-form-item__label) {
  color: #64748b !important;
  font-weight: 700 !important;
  font-size: 0.75rem !important;
  text-transform: uppercase !important;
  letter-spacing: 0.1em !important;
  margin-bottom: 0.5rem !important;
}

.el-input :deep(.el-input__wrapper) {
  border-radius: 1rem !important;
  background-color: #f8fafc !important;
  box-shadow: none !important;
  border: 1px solid #f1f5f9 !important;
  height: 3rem !important;
  padding-left: 1rem !important;
  padding-right: 1rem !important;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.el-input :deep(.el-input__wrapper):hover {
  border-color: #93c5fd !important;
}

.el-input :deep(.el-input__wrapper).is-focus {
  border-color: #3b82f6 !important;
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1) !important;
}

.el-input :deep(.el-input__inner) {
  color: #334155 !important;
  font-weight: 600 !important;
}

.el-input :deep(.el-input__prefix-inner) {
  color: #94a3b8 !important;
}
</style>
