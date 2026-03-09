<template>
  <!-- Navbar -->
  <header class="bg-white text-white h-10 fixed top-0 inset-x-0 z-50">
    <div class="container mx-auto flex justify-between items-center py-1 px-4">
      <h1 class="flex items-center gap-2 text-lg lg:text-xl font-bold tracking-wide">
        <img class="h-6" :src="img" alt="logo" />
        <span class="text-gray-800">
          {{ selectedCompany?.name ?? '' }}
        </span>
      </h1>

      <!-- Mobile/Tablet Hamburger Menu Toggle -->
      <div v-if="auth.token" class="lg:hidden flex items-center mr-2">
        <button
          @click="openMobileMenu"
          class="p-2 text-gray-700 hover:text-primary transition-colors focus:outline-none"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>

      <!-- User Dropdown (Desktop) -->
      <div v-if="auth.token" class="relative hidden md:block ml-auto mr-4" ref="dropdownRef">
        <el-tooltip content="View Profile and Account Options" placement="bottom">
          <button
            @click="toggleDropdown"
            class="flex items-center gap-1 bg-primary hover:bg-secondary px-1 py-1 rounded text-sm font-medium transition"
          >
            <span>{{ auth.user?.name || 'User' }}</span>
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>
        </el-tooltip>

        <transition name="fade">
          <div
            v-if="open"
            class="absolute right-0 mt-2 w-56 bg-white text-gray-800 rounded shadow-lg z-50 border"
          >
            <div class="px-4 py-2 font-semibold border-b">
              {{ auth.user?.name || 'User' }}
            </div>

            <!-- Company Switch -->
            <div class="px-4 py-2 border-b">
              <div class="text-xs text-gray-500 mb-1">Company</div>

              <div class="text-sm font-medium mb-2">
                {{ selectedCompany?.name || 'Select company' }}
              </div>

              <select
                v-model="selectedCompanyId"
                @change="switchCompany"
                class="w-full border rounded px-2 py-1 text-sm focus:outline-none"
              >
                <option disabled value="">Select company</option>
                <option v-for="c in companies" :key="c.id" :value="String(c.id)">
                  {{ c.name }}
                </option>
              </select>
            </div>

            <!-- Menu -->
            <ul class="text-sm" v-if="auth.user?.is_first_login == 0">
              <li v-can="'profile-view'">
                <RouterLink
                  to="/profile"
                  class="flex items-center px-4 py-2 hover:bg-gray-100"
                  @click="closeAll"
                >
                  <span class="mr-2">👤</span> Profile
                </RouterLink>
              </li>

              <li>
                <el-tooltip content="Logout from System" placement="left">
                  <button
                    @click="logout"
                    class="flex items-center w-full px-4 py-2 hover:bg-gray-100"
                  >
                    <span class="mr-2">🚪</span> Logout
                  </button>
                </el-tooltip>
              </li>
            </ul>

            <ul v-else>
              <li>
                <el-tooltip content="Logout from System" placement="left">
                  <button
                    @click="logout"
                    class="flex items-center w-full px-4 py-2 hover:bg-gray-100"
                  >
                    <span class="mr-2">🚪</span> Logout
                  </button>
                </el-tooltip>
              </li>
            </ul>
          </div>
        </transition>
      </div>

      <!-- User Dropdown (Mobile) -->
      <div v-if="auth.token" class="relative lg:hidden ml-auto" ref="dropdownRefMob">
        <el-tooltip content="Menu" placement="bottom">
          <button
            @click="toggleDropdownMob"
            class="flex items-center gap-1 py-2 rounded text-sm font-medium transition"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke-width="1.5"
              stroke="currentColor"
              class="size-6 text-gray-700"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M12 6.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5ZM12 12.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5ZM12 18.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5Z"
              />
            </svg>
          </button>
        </el-tooltip>

        <transition name="fade">
          <div
            v-if="openMob"
            class="absolute right-0 mt-2 w-48 bg-white text-gray-800 rounded shadow-lg z-50 border"
          >
            <div class="px-4 py-2 font-semibold border-b">
              {{ auth.user?.name || 'User' }}
            </div>

            <ul class="text-sm" v-if="auth.user?.is_first_login == 0">
              <li v-can="'profile-view'">
                <RouterLink
                  to="/profile"
                  class="flex items-center px-4 py-2 hover:bg-gray-100"
                  @click="closeAll"
                >
                  <span class="mr-2">👤</span> Profile
                </RouterLink>
              </li>

              <li>
                <el-tooltip content="Logout" placement="left">
                  <button
                    @click="logout"
                    class="flex items-center w-full px-4 py-2 hover:bg-gray-100"
                  >
                    <span class="mr-2">🚪</span> Logout
                  </button>
                </el-tooltip>
              </li>
            </ul>

            <ul v-else>
              <li>
                <el-tooltip content="Logout" placement="left">
                  <button
                    @click="logout"
                    class="flex items-center w-full px-4 py-2 hover:bg-gray-100"
                  >
                    <span class="mr-2">🚪</span> Logout
                  </button>
                </el-tooltip>
              </li>
            </ul>
          </div>
        </transition>
      </div>
    </div>

    <Menubar v-if="auth.token" ref="menubarRef" />
  </header>

  <!-- Main Content -->
  <main class="mt-16 " v-if="auth.token">
    <SplashScreen v-if="showSplash" @loaded="onSplashComplete" />
    <router-view />
  </main>

  <Login v-else />

  <!-- Footer -->
  <footer
    v-if="auth.token"
    class="fixed bottom-0 inset-x-0 text-center text-xs text-gray-600 py-4 bg-gray-100 border-t hidden md:block"
  >
    {{ currentYear }} © Design & Developed by
    <a href="#" class="text-green hover:underline">AMAN GROUP LTD.</a>
  </footer>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, computed } from 'vue'
import { useRouter } from 'vue-router'
import Menubar from './components/Menubar.vue'
import Login from './components/Login.vue'
import SplashScreen from './components/SplashScreen.vue'
import { useAuthStore } from '@/stores/user/auth'
import { useThemeStore } from '@/stores/themeStore'

// ✅ Import logos (update paths/names to match your assets)
import logoAman from '@/assets/logo.jpg'
import logoCement from '@/assets/logo2.jpg'
import logoFeed from '@/assets/logo3.png'

const router = useRouter()
const auth = useAuthStore()
const themeStore = useThemeStore()

const currentYear = new Date().getFullYear()

const showSplash = ref(true)
const onSplashComplete = () => (showSplash.value = false)

// Dropdown states + refs
const open = ref(false)
const openMob = ref(false)
const dropdownRef = ref(null)
const dropdownRefMob = ref(null)
const menubarRef = ref(null)

const openMobileMenu = () => {
  menubarRef.value?.openMobileMenu()
}

// Companies
const companies = ref([
  { id: 1, name: 'Aman Group Ltd.' },
  { id: 2, name: 'Aman Cement Ltd.' },
  { id: 3, name: 'Aman Feed Ltd.' },
])

// Selected company ID (persisted)
const selectedCompanyId = ref('1')

// Get selected company object
const selectedCompany = computed(() =>
  companies.value.find((c) => String(c.id) === String(selectedCompanyId.value)),
)

// Map company ID → logo
const companyLogos = {
  1: logoAman,
  2: logoCement,
  3: logoFeed,
}

// ✅ Dynamic logo based on selected company
const img = computed(() => companyLogos[String(selectedCompanyId.value)] || logoAman)

// Actions
const toggleDropdown = () => {
  open.value = !open.value
  openMob.value = false
}
const toggleDropdownMob = () => {
  openMob.value = !openMob.value
  open.value = false
}

const closeAll = () => {
  open.value = false
  openMob.value = false
}

const handleClickOutside = (event) => {
  const desktop = dropdownRef.value
  const mobile = dropdownRefMob.value

  if (desktop && desktop.contains(event.target)) return
  if (mobile && mobile.contains(event.target)) return

  closeAll()
}

// ✅ Switch company (persist + title update)
const switchCompany = () => {
  localStorage.setItem('selectedCompanyId', String(selectedCompanyId.value))

  const name = selectedCompany.value?.name || 'Company'
  document.title = `Dashboard - ${name}`

  // Optional hooks:
  // auth.setCompany?.(selectedCompanyId.value)
  // auth.reloadPermissionsOrData?.()

  closeAll()
}

const navigateTo = (path) => {
  router.push(path)
  closeAll()
}

const logout = () => {
  auth.logout()
  closeAll()
}

// ✅ Single onMounted
onMounted(() => {
  themeStore.applyTheme()
  const saved = localStorage.getItem('selectedCompanyId')
  selectedCompanyId.value = saved || String(companies.value[0]?.id || '1')

  const name = selectedCompany.value?.name || 'Aman Group Ltd.'
  document.title = `Dashboard - ${name}`

  document.addEventListener('click', handleClickOutside)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
