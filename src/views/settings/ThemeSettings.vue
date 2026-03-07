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
          <div class="flex justify-between items-center border-t pt-2 mt-2">
            <span class="text-xs font-semibold text-slate-600">Body Background</span>
            <el-color-picker v-model="themeStore.tableBodyBg" @change="(val) => themeStore.setTheme('tableBodyBg', val)" size="small" />
          </div>
          <div class="flex justify-between items-center">
            <span class="text-xs font-semibold text-slate-600">Body Text Color</span>
            <el-color-picker v-model="themeStore.tableBodyColor" @change="(val) => themeStore.setTheme('tableBodyColor', val)" size="small" />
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
            <span class="text-xs font-semibold text-slate-600">Primary Button (Bg / Text)</span>
            <div class="flex gap-2">
              <el-color-picker v-model="themeStore.primaryBtnBg" @change="(val) => themeStore.setTheme('primaryBtnBg', val)" size="small" />
              <el-color-picker v-model="themeStore.primaryBtnColor" @change="(val) => themeStore.setTheme('primaryBtnColor', val)" size="small" />
            </div>
          </div>
          <div class="flex justify-between items-center">
            <span class="text-xs font-semibold text-slate-600">Danger Button (Bg / Text)</span>
            <div class="flex gap-2">
              <el-color-picker v-model="themeStore.dangerBtnBg" @change="(val) => themeStore.setTheme('dangerBtnBg', val)" size="small" />
              <el-color-picker v-model="themeStore.dangerBtnColor" @change="(val) => themeStore.setTheme('dangerBtnColor', val)" size="small" />
            </div>
          </div>
          <div class="flex justify-between items-center pt-2 border-t">
            <span class="text-xs font-semibold text-slate-600">Success Button (Bg / Text)</span>
            <div class="flex gap-2">
              <el-color-picker v-model="themeStore.successBtnBg" @change="(val) => themeStore.setTheme('successBtnBg', val)" size="small" />
              <el-color-picker v-model="themeStore.successBtnColor" @change="(val) => themeStore.setTheme('successBtnColor', val)" size="small" />
            </div>
          </div>
          <div class="flex justify-between items-center">
            <span class="text-xs font-semibold text-slate-600">Warning Button (Bg / Text)</span>
            <div class="flex gap-2">
              <el-color-picker v-model="themeStore.warningBtnBg" @change="(val) => themeStore.setTheme('warningBtnBg', val)" size="small" />
              <el-color-picker v-model="themeStore.warningBtnColor" @change="(val) => themeStore.setTheme('warningBtnColor', val)" size="small" />
            </div>
          </div>
          <div class="flex justify-between items-center">
            <span class="text-xs font-semibold text-slate-600">Info Button (Bg / Text)</span>
            <div class="flex gap-2">
              <el-color-picker v-model="themeStore.infoBtnBg" @change="(val) => themeStore.setTheme('infoBtnBg', val)" size="small" />
              <el-color-picker v-model="themeStore.infoBtnColor" @change="(val) => themeStore.setTheme('infoBtnColor', val)" size="small" />
            </div>
          </div>
        </div>
      </section>

      <!-- Navigation Settings -->
      <section class="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h2 class="text-sm font-bold text-slate-700 mb-4 uppercase tracking-wider border-b pb-2">Navigation Styles</h2>
        <div class="space-y-4">
          <div class="flex justify-between items-center">
            <span class="text-xs font-semibold text-slate-600">Menubar Background</span>
            <el-color-picker v-model="themeStore.menuBg" @change="(val) => themeStore.setTheme('menuBg', val)" size="small" />
          </div>
          <div class="flex justify-between items-center">
            <span class="text-xs font-semibold text-slate-600">Active Menu Background</span>
            <el-color-picker v-model="themeStore.menuActiveBg" @change="(val) => themeStore.setTheme('menuActiveBg', val)" size="small" />
          </div>
          <div class="flex justify-between items-center">
            <span class="text-xs font-semibold text-slate-600">Menubar Text Color</span>
            <el-color-picker v-model="themeStore.menuText" @change="(val) => themeStore.setTheme('menuText', val)" size="small" />
          </div>
          <div class="flex justify-between items-center border-t pt-2 mt-2">
            <span class="text-xs font-semibold text-slate-600">Dropdown Background</span>
            <el-color-picker v-model="themeStore.submenuBg" @change="(val) => themeStore.setTheme('submenuBg', val)" size="small" />
          </div>
          <div class="flex justify-between items-center">
            <span class="text-xs font-semibold text-slate-600">Dropdown Text Color</span>
            <el-color-picker v-model="themeStore.submenuText" @change="(val) => themeStore.setTheme('submenuText', val)" size="small" />
          </div>
          <div class="flex justify-between items-center">
            <span class="text-xs font-semibold text-slate-600">Dropdown Hover Bg</span>
            <el-color-picker v-model="themeStore.submenuHoverBg" @change="(val) => themeStore.setTheme('submenuHoverBg', val)" size="small" />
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
             <button class="px-3 py-1 text-[10px] font-bold rounded" :style="{ backgroundColor: themeStore.primaryBtnBg, color: themeStore.primaryBtnColor }">Save</button>
             <button class="px-3 py-1 text-[10px] font-bold rounded" :style="{ backgroundColor: themeStore.dangerBtnBg, color: themeStore.dangerBtnColor }">Cancel</button>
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
