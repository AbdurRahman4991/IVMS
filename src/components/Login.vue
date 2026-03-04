<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-100">
    <div class="w-full max-w-md p-8 bg-white rounded-2xl shadow-xl">
      <h2 class="text-2xl font-bold text-center text-gray-800 mb-6">Login to Your Account</h2>
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
        @submit.prevent="handleLogin"
        class="space-y-4"
      >
        <!-- Company -->
        <el-form-item label="Company" prop="company_id">
          <el-select
            v-model="form.company_id"
            placeholder="Select company"
            filterable
            class="w-full"
          >
            <el-option
              v-for="option in companies"
              :key="option.id"
              :label="option.name"
              :value="option.id"
            />
          </el-select>
        </el-form-item>

        <!-- Username -->
        <el-form-item label="User" prop="username">
          <el-input v-model="form.username" placeholder="Enter your username" />
        </el-form-item>

        <!-- Password -->
        <el-form-item label="Password" prop="password">
          <el-input
            v-model="form.password"
            :type="showPass ? 'text' : 'password'"
            placeholder="Enter your password"
            show-password
          />
        </el-form-item>

        <!-- Submit -->
        <el-form-item>
          <el-button type="success" class="w-full" :loading="auth.loading" @click="handleLogin">
            Login
          </el-button>
        </el-form-item>

        <div v-if="auth.error" class="text-red-500 text-sm text-center">
          {{ auth.error }}
        </div>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useAuthStore } from '../stores/user/auth'

const auth = useAuthStore()
const formRef = ref()

const showPass = ref(false)

const companies = ref([
  { id: 1, name: 'Aman Group Ltd.' },
  { id: 2, name: 'Aman Cement Ltd.' },
  { id: 3, name: 'Aman Feed Ltd.' },
])

// Form model
const form = reactive({
  company_id: 1,
  username: '',
  password: '',
})

// Validation rules
const rules = {
  company_id: [{ required: true, message: 'Company is required', trigger: 'change' }],
  username: [{ required: true, message: 'Username is required', trigger: 'blur' }],
  password: [{ required: true, message: 'Password is required', trigger: 'blur' }],
}

const handleLogin = () => {
  formRef.value.validate((valid) => {
    if (valid) {
      auth.login(form.username, form.password, form.company_id)
    }
  })
}
</script>
