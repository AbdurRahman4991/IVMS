<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-8 px-4 mt-16">
    <div class="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-6">
      <!-- LEFT SIDEBAR: Profile Overview -->
      <div
        class="relative bg-white/90 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/40 overflow-hidden p-8 flex flex-col items-center justify-center text-center transition-all hover:shadow-3xl">
        <!-- Avatar -->
        <div class="relative mb-6">
          <div class="absolute inset-0 bg-blue-400/20 rounded-full blur-2xl"></div>
          <el-avatar :src="user.avatar || 'https://via.placeholder.com/120'" :size="120"
            class="relative ring-4 ring-white/70 shadow-lg" />
          <div v-if="!isEdit"
            class="absolute bottom-0 right-0 w-6 h-6 bg-green-400 rounded-full border-4 border-white shadow"></div>
        </div>


        <h1 class="text-2xl font-bold text-gray-800">{{ user.name }}</h1>
        <p class="text-gray-500 mb-4">{{ user.email }}</p>

        <div class="flex flex-wrap justify-center gap-2">

        </div>

        <!-- Edit Button -->

        <el-button 
          size="large" 
          @click="toggleEdit"
          :class="isEdit 
            ? '!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)]' 
            : '!bg-[var(--primary-btn-bg)] !text-[var(--primary-btn-color)]'"
          class="!px-8 !py-3 !rounded-xl font-medium hover:!scale-105 transition-transform border-none"
        >
          <i :class="isEdit ? 'el-icon-close' : 'el-icon-edit'" class="mr-2"></i>
          {{ isEdit ? 'Cancel' : 'Edit Profile' }}
        </el-button>
      </div>


      <!-- MAIN CONTENT -->
      <div class="lg:col-span-3 space-y-6">
        <!-- View Mode -->
        <div v-if="!isEdit" class="space-y-6">
          <!-- Smart Summary -->
          <div class="grid grid-cols-2 md:grid-cols-4 pt-6 gap-4">
            <div v-for="(card, i) in statCards" :key="i" @click="$router.push(card.route)"
              :class="['rounded-2xl p-6 text-black shadow-xl hover:scale-[1.02] transition-all', card.bg]">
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

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div v-for="(label, key) in infoMap" :key="key"
                class="group p-4 rounded-xl hover:bg-gradient-to-r hover:from-blue-50 hover:to-transparent transition-all">
                <p class="text-sm text-gray-500 mb-1">{{ label }}</p>
                <p class="text-lg font-medium text-gray-800">
                  {{ user[key] || 'Not Set' }}
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- Edit Mode -->
        <div v-else class="bg-white/90 backdrop-blur-xl border border-white/30 rounded-2xl shadow-xl p-8">
          <el-form :model="form" label-position="top" :rules="rules" ref="formRef" size="large" class="space-y-8">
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
                  <span v-if="auth.errors.name" class="text-red-500 text-sm ml-2">
                    {{ auth.errors.name }}
                  </span>
                </el-form-item>

                <el-form-item label="Email Address" prop="email">
                  <el-input v-model="form.email" prefix-icon="el-icon-message" />
                  <span v-if="auth.errors.email" class="text-red-500 text-sm ml-2">
                    {{ auth.errors.email }}
                  </span>
                </el-form-item>

                <el-form-item label="Old Password" prop="old_password">
                  <el-input v-model="form.old_password" type="password" show-password prefix-icon="el-icon-lock" />
                  <span v-if="auth.errors.old_password" class="text-red-500 text-sm ml-2">
                    {{ auth.errors.old_password }}
                  </span>
                </el-form-item>

                <el-form-item label="Password" prop="password">
                  <el-input v-model="form.password" type="password" show-password prefix-icon="el-icon-lock" />
                  <span v-if="auth.errors.password" class="text-red-500 text-sm ml-2">
                    {{ auth.errors.password }}
                  </span>

                </el-form-item>
                <el-form-item label="Confirm Password" prop="password_confirmation">
                  <el-input v-model="form.password_confirmation" type="password" show-password
                    prefix-icon="el-icon-lock" />
                  <span v-if="auth.errors.password_confirmation" class="text-red-500 text-sm ml-2">
                    {{ auth.errors.password_confirmation }}
                  </span>
                </el-form-item>
              </div>
            </div>


            <!-- Buttons -->
            <div class="flex justify-end gap-4 mt-8">
              <el-button class="!bg-[var(--danger-btn-bg)] !text-[var(--danger-btn-color)] border-none hover:opacity-90 font-bold px-6 shadow-sm" size="large" @click="toggleEdit">Cancel</el-button>
              <el-button size="large" :loading="saving"
                class="!px-8 !py-3 !rounded-xl !bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] !border-none hover:opacity-90 font-bold shadow-sm"
                @click="saveProfile">
                <i class="el-icon-check mr-1"></i> Save Changes
              </el-button>
            </div>
          </el-form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useAuthStore } from '@/stores/user/auth'
import dayjs from 'dayjs'
import { rule } from 'postcss'



const auth = useAuthStore()
// Territory Store on mount
// Reactive user
const user = reactive({
  id: null,
  username: null,
  name: 'John Doe',
  email: 'Not Set',
  old_password: '',
  password: '',
  password_confirmation: '',
  avatar: '',
  boss: ''
})

const rules = {
  name: [{ required: true, message: 'Full Name is required', trigger: 'blur' }],
  email: [{ type: 'email', message: 'Please input a valid email address', trigger: 'blur' }],
  password: [
    { min: 6, message: 'Password must be at least 6 characters', trigger: 'blur' }
  ],
  password_confirmation: [
    {
      validator: (rule, value, callback) => {
        if (value !== form.password) {
          callback(new Error('Passwords do not match'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

onMounted(async () => {
  const authUser = JSON.parse(localStorage.getItem('user')) || {}

  // Update reactive user
  user.id = authUser.id || null
  user.boss = authUser.boss || null
  user.username = authUser.username || 'John Doe'
  user.name = authUser.name || 'John Doe'
  user.email = authUser.email || 'Not Set'
  user.avatar = authUser.avatar || ''
})

const isEdit = ref(false)
const saving = ref(false)
const formRef = ref(null)
// 🔹 User Data

const form = reactive({ ...user })

// Stat Cards
const statCards = computed(() => [

  {
    icon: 'el-icon-user',
    value: user.roeles?.[0] || 'Not Assign ', // fallback if no boss
    label: 'Role',
    tag: 'Assign',
    route: '#',   // optional link if needed
    bg: 'bg-gradient-to-br from-secondary to-primary'
  }, {
    icon: 'el-icon-user',
    value: user.boss || 'Not Assign Boss', // fallback if no boss
    label: 'Reporting Boss',
    tag: 'Assign',
    route: '#',   // optional link if needed
    bg: 'bg-gradient-to-br from-secondary to-primary'
  }
  ,
  {
    icon: 'el-icon-map-location',
    value: auth.dealer ?? 0,
    label: 'Total Dealers',
    tag: 'Assigned',
    route: '/ocrd',   // 👈 route added
    bg: 'bg-gradient-to-br from-purple-500 to-purple-600'
  },
  {
    icon: 'el-icon-office-building',
    value: auth.retailer ?? 0,
    label: 'Total Retailers',
    tag: 'Assigned',
    route: '/retailers', // 👈 route added
    bg: 'bg-gradient-to-br from-indigo-500 to-indigo-600'
  },
  {
    icon: 'el-icon-data-line',
    value: 'Log in',
    label: auth.user.last_login_at
      ? dayjs(auth.user.last_login_at).format('DD MMM YYYY, hh:mm A')
      : 'N/A',
    tag: 'Last Login Time',
    route: '#', // optional, static info
    bg: 'bg-gradient-to-br from-pink-500 to-pink-600'
  }
])



// Info Map
const infoMap = {
  name: 'Full Name',
  username: 'User Name',
  email: 'Email Address',

}

// Methods
function toggleEdit() {
  isEdit.value = !isEdit.value
  Object.assign(form, user)
}

async function saveProfile() {
  if (!formRef.value) return

  saving.value = true

  try {
    const valid = await formRef.value.validate()
    if (!valid) return

    Object.assign(user, form)

    await auth.UserUpdate(
      user.id,
      form.name,
      form.email,
      form.password,
      form.old_password,
      form.password_confirmation
    )

    isEdit.value = false
  } catch (error) {
    console.error(error)
  } finally {
    saving.value = false
  }
}


</script>
