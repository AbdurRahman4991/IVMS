<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-100">
    <div class="w-full max-w-md p-8 bg-white rounded-2xl shadow-xl">
      <h2 class="text-2xl font-bold text-center text-gray-800 mb-6">Login to Your Account</h2>

      <form @submit.prevent="handleLogin" class="space-y-5">
        <div>
          <label class="block text-sm font-medium text-gray-600 mb-1">User</label>
          <input v-model="username" type="text" placeholder="Enter your User Name"
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-secondary" />
        </div>

        <!-- Password field with Eye Toggle -->
        <div>
          <label class="block text-sm font-medium text-gray-600 mb-1">Password</label>
          <div class="relative">
            <input v-model="password" :type="showPass ? 'text' : 'password'" placeholder="Enter your password"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-secondary pr-10" />

            <!-- eye button -->
            <button type="button" @click="showPass = !showPass"
              class="absolute right-3 top-2.5 text-gray-500 hover:text-gray-800">
              <svg v-if="!showPass" xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24"
                stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path stroke-linecap="round" stroke-linejoin="round"
                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>

              <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24"
                stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round"
                  d="M13.875 18.825A10.05 10.05 0 0112 19c-4.477 0-8.268-2.943-9.542-7a9.97 9.97 0 012.23-3.857M9.878 9.878a3 3 0 104.243 4.243M15.121 15.121l3.536 3.536M3.343 3.343l17.314 17.314M21.542 12c-.496 1.578-1.35 3.011-2.488 4.19" />
              </svg>
            </button>
          </div>
        </div>

        <div>
          <button type="submit" :disabled="auth.loading"
            class="w-full bg-green-500 text-white font-semibold py-2 rounded-lg hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition duration-200">
            {{ auth.loading ? 'Logging in...' : 'Login' }}
          </button>
        </div>

        <div v-if="auth.error" class="text-red-500 text-sm text-center">
          {{ auth.error }}
        </div>

      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useAuthStore } from '../stores/auth'

const username = ref('')
const password = ref('')
const showPass = ref(false)  // 👈 password toggle state
const auth = useAuthStore()

const handleLogin = () => {
  auth.login(username.value, password.value)
}
</script>
