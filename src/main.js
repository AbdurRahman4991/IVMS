import './assets/main.css'
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

import App from './App.vue'
import router from './router'
// Import toastr JS and CSS
import toastr from 'toastr'
import 'toastr/build/toastr.min.css'
import can from '@/directives/can'

// main.js or inside <script setup> before using toastr
toastr.options = {
  closeButton: true,
  progressBar: true,
  newestOnTop: true,
  timeOut: "4000",
  positionClass: "toast-top-right", // 👈 Default position
}




const app = createApp(App)
// You can attach toastr globally if needed
app.config.globalProperties.$toastr = toastr

app.use(createPinia())
app.directive('can', can)
app.use(router)
app.use(ElementPlus)
app.mount('#app')

import { useAuthStore } from '@/stores/user/auth'
const authStore = useAuthStore()

if (authStore.isAuthenticated) {  // ✔ user logged in থাকলে
  authStore.fetchPermissions().catch(error => {
    console.error('Failed to fetch permissions:', error)
  })
}

