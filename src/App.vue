<template>
  <!-- Navbar -->
  <header class="bg-white shadow-md fixed top-0 inset-x-0 z-50">
    <div class="container mx-auto flex flex-row justify-between items-center py-0.5 lg:py-1 px-4 gap-2 lg:gap-4">
      <div class="flex items-center gap-2 lg:gap-4">
        <!-- Logo + Title Group -->
        <h1 class="flex items-center gap-2 text-base lg:text-lg font-bold tracking-tight">
          <img class="h-5 lg:h-6.5 w-auto object-contain" :src="companyLogo" alt="logo" />
        </h1>
      </div>

      <!-- Actions Block (Mobile + Desktop logic handled inside) -->
      <div class="flex items-center gap-2 lg:gap-4 flex-1 justify-end lg:justify-between">
        <!-- Company Switcher (Integrated for both Mobile/Desktop) -->
        <div v-if="auth.token && auth.userCompanies.length > 1" class="flex-1 max-w-[110px] sm:max-w-xs relative ml-1 lg:ml-0">
            <select
              :value="auth.selectedCompanyId"
              @change="e => { 
                  console.log('[UI] Manual Switch Change:', e.target.value);
                  auth.switchCompany(e.target.value);
              }"
              class="bg-blue-50/70 border-2 border-primary/70 text-slate-800 text-[9px] lg:text-xs font-black rounded lg:rounded-xl focus:ring-2 focus:ring-primary/40 focus:border-primary block w-full py-0.5 lg:py-1 px-1 lg:px-2 transition-all outline-none cursor-pointer hover:bg-white hover:border-primary shadow-sm shadow-blue-100"
              :disabled="auth.Loading"
            >
              <option disabled value="">Switch</option>
              <option v-for="c in auth.userCompanies" :key="c.id" :value="String(c.id)">
                {{ c.name.length > 50 ? c.name.substring(0, 50) + '...' : c.name }}
              </option>
            </select>
            <div v-if="auth.Loading" class="absolute right-1 lg:right-4 top-1/2 -translate-y-1/2">
               <div class="animate-spin h-2 w-2 lg:h-4 lg:w-4 border-2 border-primary border-t-transparent rounded-full"></div>
            </div>
        </div>

        <!-- Global Action Icons (Mobile Hamburger + User Profile Dots) -->
        <div class="flex items-center gap-1 sm:gap-2">
           <!-- Mobile/Tablet Hamburger Menu Toggle -->
           <div v-if="auth.token" class="lg:hidden flex items-center">
             <button
               @click="openMobileMenu"
               class="p-1 text-gray-700 hover:text-primary transition-colors focus:outline-none"
             >
               <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
               </svg>
             </button>
           </div>

           <!-- User Dropdown (Desktop) -->
           <div v-if="auth.token" class="relative hidden lg:block ml-4" ref="dropdownRef">
             <el-tooltip content="View Profile and Account Options" placement="bottom">
               <button
                 @click="toggleDropdown"
                 class="flex items-center gap-1 bg-primary hover:bg-secondary px-2 py-1 rounded text-sm font-medium transition text-white"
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
                <div v-if="open" class="absolute right-0 mt-2 w-56 bg-white text-gray-800 rounded shadow-lg z-50 border">
                  <div class="px-4 py-3 font-semibold border-b bg-gray-50 text-primary">
                    {{ auth.user?.name || 'User Profile' }}
                  </div>
                  <ul class="text-sm">
                    <li v-can="'profile-view'">
                      <RouterLink to="/profile" class="flex items-center px-4 py-2 hover:bg-gray-100" @click="closeAll">
                        <span class="mr-2">👤</span> Profile
                      </RouterLink>
                    </li>
                    <li>
                      <el-tooltip content="Logout from System" placement="left">
                        <button @click="logout" class="flex items-center w-full px-4 py-2 hover:bg-gray-100">
                          <span class="mr-2">🚪</span> Logout
                        </button>
                      </el-tooltip>
                    </li>
                  </ul>
                </div>
             </transition>
           </div>

           <!-- User Dropdown (Mobile) -->
           <div v-if="auth.token" class="relative lg:hidden" ref="dropdownRefMob">
             <el-tooltip content="Menu" placement="bottom">
               <button
                 @click="toggleDropdownMob"
                 class="flex items-center p-1 rounded text-sm font-medium transition"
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
                <div v-if="openMob" class="absolute right-0 mt-2 w-48 bg-white text-gray-800 rounded shadow-lg z-50 border">
                  <div class="px-4 py-3 font-semibold border-b bg-gray-50 text-primary uppercase text-[10px] tracking-wider">
                    {{ auth.user?.name || 'User Profile' }}
                  </div>
                  <ul class="text-sm">
                    <li v-can="'profile-view'">
                      <RouterLink to="/profile" class="flex items-center px-4 py-2 hover:bg-gray-100" @click="closeAll">
                        <span class="mr-2">👤</span> Profile
                      </RouterLink>
                    </li>
                    <li>
                      <el-tooltip content="Logout" placement="left">
                        <button @click="logout" class="flex items-center w-full px-4 py-2 hover:bg-gray-100">
                          <span class="mr-2">🚪</span> Logout
                        </button>
                      </el-tooltip>
                    </li>
                  </ul>
                </div>
             </transition>
           </div>
        </div>
      </div>
    </div>
    <Menubar v-if="auth.token" ref="menubarRef" />
  </header>
  <!-- Main Content -->
  <main class="mt-[42px] lg:mt-[72px]" v-if="auth.token">
    <SplashScreen v-if="showSplash || !isAppReady" @loaded="onSplashComplete" />
    <router-view v-if="isAppReady" />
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
const isAppReady = ref(false)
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

// ✅ Dynamic logo based on selected company
const companyLogo = computed(() => {
  const logo = auth.selectedCompany?.logo
  if (logo) return logo

  // Specific fallbacks for known companies
  const id = String(auth.selectedCompanyId)
  if (id === '2') return logoCement
  if (id === '3') return logoFeed

  // Default fallback for any other company or ID '1'
  return logoAman
})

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

const navigateTo = (path) => {
  router.push(path)
  closeAll()
}

const logout = () => {
  auth.logout()
  closeAll()
}

// ✅ Update title when company changes
import { watch } from 'vue'
watch(
  () => auth.selectedCompany?.name,
  (newName) => {
    if (newName) {
      document.title = `Dashboard - ${newName}`
    }
  },
  { immediate: true }
)

onMounted(async () => {
  themeStore.applyTheme()

  // ✅ Re-hydrate session + refresh permissions from server on every page load
  // Wait for initialize() to complete so permissions are ready BEFORE menu renders
  if (auth.token) {
    await auth.initialize()
  }

  // ✅ Mark app as ready — this unblocks router-view and menu rendering
  isAppReady.value = true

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
