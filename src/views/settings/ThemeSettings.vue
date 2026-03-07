<template>
  <div class="mob theme-settings p-4">
    <div class="flex justify-between items-center mb-6 bg-white p-4 rounded shadow-sm border border-gray-200">
      <div class="flex items-center gap-3">
        <el-button circle @click="$router.back()" size="small">
          <el-icon><ArrowLeft /></el-icon>
        </el-button>
        <div>
          <h1 class="text-xl font-bold text-gray-800 tracking-tight">Theme Settings</h1>
          <p class="text-[10px] font-bold text-blue-500 uppercase tracking-widest">Customize your workspace</p>
        </div>
      </div>
      <el-button size="small" type="warning" @click="themeStore.resetTheme()">Reset to Default</el-button>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <!-- Table Settings -->
      <section class="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h2 class="text-sm font-bold text-slate-700 mb-4 uppercase tracking-wider border-b pb-2">Table Styles</h2>
        <div class="space-y-4">
          <div class="flex justify-between items-center">
            <span class="text-xs font-semibold text-slate-600">Header Background</span>
            <el-color-picker v-model="themeStore.tableHeaderBg" @change="(val) => themeStore.setTheme('tableHeaderBg', val)" size="small" />
          </div>
          <div class="flex justify-between items-center">
            <span class="text-xs font-semibold text-slate-600">Header Text Color</span>
            <el-color-picker v-model="themeStore.tableHeaderColor" @change="(val) => themeStore.setTheme('tableHeaderColor', val)" size="small" />
          </div>
        </div>
      </section>

      <!-- Form Settings -->
      <section class="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h2 class="text-sm font-bold text-slate-700 mb-4 uppercase tracking-wider border-b pb-2">Form Styles</h2>
        <div class="space-y-4">
          <div class="flex justify-between items-center">
            <span class="text-xs font-semibold text-slate-600">Header Grid (Secondary)</span>
            <el-color-picker v-model="themeStore.formHeaderBg" @change="(val) => themeStore.setTheme('formHeaderBg', val)" size="small" />
          </div>
        </div>
      </section>

      <!-- Button Settings -->
      <section class="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h2 class="text-sm font-bold text-slate-700 mb-4 uppercase tracking-wider border-b pb-2">Button Colors</h2>
        <div class="space-y-4">
          <div class="flex justify-between items-center">
            <span class="text-xs font-semibold text-slate-600">Primary Button (Save/Add)</span>
            <el-color-picker v-model="themeStore.primaryBtnBg" @change="(val) => themeStore.setTheme('primaryBtnBg', val)" size="small" />
          </div>
          <div class="flex justify-between items-center">
            <span class="text-xs font-semibold text-slate-600">Danger Button (Cancel/Delete)</span>
            <el-color-picker v-model="themeStore.dangerBtnBg" @change="(val) => themeStore.setTheme('dangerBtnBg', val)" size="small" />
          </div>
        </div>
      </section>
      
      <!-- Preview -->
      <section class="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h2 class="text-sm font-bold text-slate-700 mb-4 uppercase tracking-wider border-b pb-2">Style Preview</h2>
        <div class="space-y-4 scale-95 origin-top-left">
           <div class="p-2 rounded border" :style="{ backgroundColor: themeStore.formHeaderBg }">
              <span class="text-[10px] font-bold">Form Header Sample</span>
           </div>
           <table>
             <thead>
               <tr :style="{ backgroundColor: themeStore.tableHeaderBg, color: themeStore.tableHeaderColor }">
                 <th class="p-1 px-2 text-[10px] border">Header</th>
               </tr>
             </thead>
             <tbody>
               <tr><td class="p-1 px-2 text-[10px] border">Content</td></tr>
             </tbody>
           </table>
           <div class="flex gap-2">
             <button class="px-3 py-1 text-white text-[10px] font-bold rounded" :style="{ backgroundColor: themeStore.primaryBtnBg }">Save</button>
             <button class="px-3 py-1 text-white text-[10px] font-bold rounded" :style="{ backgroundColor: themeStore.dangerBtnBg }">Cancel</button>
           </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { useThemeStore } from '@/stores/themeStore'
import { ArrowLeft } from '@element-plus/icons-vue'

const themeStore = useThemeStore()
</script>

<style scoped>
.theme-settings { @apply bg-slate-50 min-h-screen font-sans; }
th { border: 1px solid #ddd; }
td { border: 1px solid #ddd; }
</style>
