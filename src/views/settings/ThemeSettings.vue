<template>
  <div class="mob theme-settings p-6 min-h-screen">
    <!-- Premium Header -->
    <div class="flex justify-between items-center mb-10 bg-gradient-to-r from-slate-900 to-slate-800 p-8 rounded-[2rem] shadow-md border border-slate-700/50 sticky top-0 z-0 backdrop-blur-md">
      <div class="flex items-center gap-6">
        <el-button circle @click="$router.back()" class="!bg-white/10 !border-white/20 !text-white hover:!bg-white/20 transition-all">
          <el-icon><ArrowLeft /></el-icon>
        </el-button>
        <div>
          <h1 class="text-2xl font-black text-stone-800 tracking-tight uppercase">Visual identity</h1>
          <p class="text-[10px] font-bold text-stone-400 uppercase tracking-[0.3em] mt-1">Workspace Personality & Themes</p>
        </div>
      </div>
      <el-button 
        @click="themeStore.resetTheme()"
        class="!rounded-xl !px-6 !h-12 font-bold !bg-stone-500 !text-white border-none shadow-lg shadow-orange-500/30 hover:!bg-orange-600 active:scale-95 transition-all"
      >
        Restore Factory Defaults
      </el-button>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      <!-- Table Settings -->
      <section class="premium-card">
        <div class="card-header">
          <div class="icon-orb bg-blue-500/10 text-blue-500"><el-icon><Memo /></el-icon></div>
          <h2 class="card-title">Data Grid Styles</h2>
        </div>
        <div class="space-y-6">
          <div class="setting-item">
            <span class="setting-label">Header Surface</span>
            <el-color-picker v-model="themeStore.tableHeaderBg" @change="(val) => themeStore.setTheme('tableHeaderBg', val)" size="large" />
          </div>
          <div class="setting-item">
            <span class="setting-label">Header Typography</span>
            <el-color-picker v-model="themeStore.tableHeaderColor" @change="(val) => themeStore.setTheme('tableHeaderColor', val)" size="large" />
          </div>
          <div class="setting-item border-tl-slate-100 pt-4">
            <span class="setting-label">Body Background</span>
            <el-color-picker v-model="themeStore.tableBodyBg" @change="(val) => themeStore.setTheme('tableBodyBg', val)" size="large" />
          </div>
          <div class="setting-item">
            <span class="setting-label">Body Typography</span>
            <el-color-picker v-model="themeStore.tableBodyColor" @change="(val) => themeStore.setTheme('tableBodyColor', val)" size="large" />
          </div>
        </div>
      </section>

      <!-- Standard Action Buttons -->
      <section class="premium-card lg:col-span-2">
        <div class="card-header">
          <div class="icon-orb bg-emerald-500/10 text-emerald-500"><el-icon><Operation /></el-icon></div>
          <h2 class="card-title">Standard Operations</h2>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
          <div class="setting-item bg-slate-50/50 p-4 rounded-xl border border-dashed border-slate-200">
            <span class="setting-label font-black text-blue-600">Search / Filter</span>
            <div class="flex gap-3">
              <el-color-picker v-model="themeStore.searchBtnBg" @change="(val) => themeStore.setTheme('searchBtnBg', val)" />
              <el-color-picker v-model="themeStore.searchBtnColor" @change="(val) => themeStore.setTheme('searchBtnColor', val)" />
            </div>
          </div>
          <div class="setting-item bg-slate-50/50 p-4 rounded-xl border border-dashed border-slate-200">
            <span class="setting-label font-black text-orange-600">Reset / Clear</span>
            <div class="flex gap-3">
              <el-color-picker v-model="themeStore.resetBtnBg" @change="(val) => themeStore.setTheme('resetBtnBg', val)" />
              <el-color-picker v-model="themeStore.resetBtnColor" @change="(val) => themeStore.setTheme('resetBtnColor', val)" />
            </div>
          </div>
          <div class="setting-item bg-blue-50/50 p-4 rounded-xl border border-blue-100 shadow-sm">
            <span class="setting-label font-black text-blue-700">Add / New Record</span>
            <div class="flex gap-3">
              <el-color-picker v-model="themeStore.addBtnBg" @change="(val) => themeStore.setTheme('addBtnBg', val)" />
              <el-color-picker v-model="themeStore.addBtnColor" @change="(val) => themeStore.setTheme('addBtnColor', val)" />
            </div>
          </div>
          <div class="setting-item bg-emerald-50/50 p-4 rounded-xl border border-emerald-100 shadow-sm">
            <span class="setting-label font-black text-emerald-700">Save / Commit</span>
            <div class="flex gap-3">
              <el-color-picker v-model="themeStore.saveBtnBg" @change="(val) => themeStore.setTheme('saveBtnBg', val)" />
              <el-color-picker v-model="themeStore.saveBtnColor" @change="(val) => themeStore.setTheme('saveBtnColor', val)" />
            </div>
          </div>
          <div class="setting-item bg-rose-50/50 p-4 rounded-xl border border-rose-100 shadow-sm">
            <span class="setting-label font-black text-rose-700">Cancel / Discard</span>
            <div class="flex gap-3">
              <el-color-picker v-model="themeStore.cancelBtnBg" @change="(val) => themeStore.setTheme('cancelBtnBg', val)" />
              <el-color-picker v-model="themeStore.cancelBtnColor" @change="(val) => themeStore.setTheme('cancelBtnColor', val)" />
            </div>
          </div>
        </div>
      </section>

      <!-- Specialized Grid Buttons -->
      <section class="premium-card">
        <div class="card-header">
          <div class="icon-orb bg-indigo-500/10 text-indigo-500"><el-icon><Grid /></el-icon></div>
          <h2 class="card-title">Grid Row Actions</h2>
        </div>
        <div class="space-y-6">
          <div class="setting-item">
            <span class="setting-label">Edit Action</span>
            <div class="flex gap-3">
              <el-color-picker v-model="themeStore.editBtnBg" @change="(val) => themeStore.setTheme('editBtnBg', val)" />
              <el-color-picker v-model="themeStore.editBtnColor" @change="(val) => themeStore.setTheme('editBtnColor', val)" />
            </div>
          </div>
          <div class="setting-item">
            <span class="setting-label">View Details</span>
            <div class="flex gap-3">
              <el-color-picker v-model="themeStore.showBtnBg" @change="(val) => themeStore.setTheme('showBtnBg', val)" />
              <el-color-picker v-model="themeStore.showBtnColor" @change="(val) => themeStore.setTheme('showBtnColor', val)" />
            </div>
          </div>
          <div class="setting-item">
            <span class="setting-label text-red-600">Delete Record</span>
            <div class="flex gap-3">
              <el-color-picker v-model="themeStore.deleteBtnBg" @change="(val) => themeStore.setTheme('deleteBtnBg', val)" />
              <el-color-picker v-model="themeStore.deleteBtnColor" @change="(val) => themeStore.setTheme('deleteBtnColor', val)" />
            </div>
          </div>
          <div class="setting-item border-tl-slate-100 pt-4">
            <span class="setting-label">Back to List</span>
            <div class="flex gap-3">
              <el-color-picker v-model="themeStore.listBtnBg" @change="(val) => themeStore.setTheme('listBtnBg', val)" />
              <el-color-picker v-model="themeStore.listBtnColor" @change="(val) => themeStore.setTheme('listBtnColor', val)" />
            </div>
          </div>
        </div>
      </section>

      <!-- Navigation Styles -->
      <section class="premium-card lg:col-span-2">
        <div class="card-header">
          <div class="icon-orb bg-cyan-500/10 text-cyan-500"><el-icon><Compass /></el-icon></div>
          <h2 class="card-title">Main Navigation & Sidebar</h2>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
          <div class="setting-item">
            <span class="setting-label">Menubar Background</span>
            <el-color-picker v-model="themeStore.menuBg" @change="(val) => themeStore.setTheme('menuBg', val)" />
          </div>
          <div class="setting-item">
            <span class="setting-label font-bold text-emerald-600">Active Entry Bg</span>
            <el-color-picker v-model="themeStore.menuActiveBg" @change="(val) => themeStore.setTheme('menuActiveBg', val)" />
          </div>
          <div class="setting-item">
            <span class="setting-label">Menubar Typography</span>
            <el-color-picker v-model="themeStore.menuText" @change="(val) => themeStore.setTheme('menuText', val)" />
          </div>
          <div class="setting-item border-l border-slate-100 pl-6">
            <span class="setting-label text-[10px] opacity-60">Submenu Surface</span>
            <el-color-picker v-model="themeStore.submenuBg" @change="(val) => themeStore.setTheme('submenuBg', val)" />
          </div>
        </div>
      </section>

      <!-- Dynamic Preview -->
      <section class="premium-card bg-slate-100/50 border-none shadow-inner overflow-hidden">
        <div class="card-header mb-6">
          <div class="icon-orb bg-slate-900 text-white"><el-icon><Picture /></el-icon></div>
          <h2 class="card-title">Real-time Preview</h2>
        </div>
        
        <div class="space-y-6">
           <!-- Form Simulation -->
           <div class="p-4 rounded-2xl shadow-lg bg-white border border-slate-200">
              <div class="p-3 rounded-xl mb-4 border-l-4 border-blue-500" :style="{ backgroundColor: themeStore.formHeaderBg }">
                 <span class="text-[9px] font-black uppercase tracking-widest text-slate-800">Form Composite Header</span>
              </div>
              <div class="flex gap-2">
                 <div class="h-2 w-full bg-slate-100 rounded-full"></div>
                 <div class="h-2 w-1/3 bg-slate-100 rounded-full"></div>
              </div>
           </div>

           <!-- Table Simulation -->
           <div class="rounded-xl overflow-hidden shadow-md border border-slate-200 bg-white">
             <table class="w-full border-collapse">
               <thead>
                 <tr :style="{ backgroundColor: themeStore.tableHeaderBg, color: themeStore.tableHeaderColor }">
                   <th class="p-2 px-3 text-[9px] font-black uppercase text-left">Ref Number</th>
                   <th class="p-2 px-3 text-[9px] font-black uppercase text-right">Volume</th>
                 </tr>
               </thead>
               <tbody>
                 <tr :style="{ backgroundColor: themeStore.tableBodyBg, color: themeStore.tableBodyColor }">
                   <td class="p-2 px-3 text-[10px] font-mono border-t border-slate-50">PR-2024-001</td>
                   <td class="p-2 px-3 text-[10px] font-bold text-right border-t border-slate-50">450.00</td>
                 </tr>
               </tbody>
             </table>
           </div>

           <!-- Button Matrix -->
           <div class="grid grid-cols-4 gap-2">
             <div v-for="btn in [
               { label: 'Save', bg: themeStore.saveBtnBg, clr: themeStore.saveBtnColor },
               { label: 'Add', bg: themeStore.addBtnBg, clr: themeStore.addBtnColor },
               { label: 'Edit', bg: themeStore.editBtnBg, clr: themeStore.editBtnColor },
               { label: 'View', bg: themeStore.showBtnBg, clr: themeStore.showBtnColor },
               { label: 'Del', bg: themeStore.deleteBtnBg, clr: themeStore.deleteBtnColor },
               { label: 'Back', bg: themeStore.listBtnBg, clr: themeStore.listBtnColor },
               { label: 'Src', bg: themeStore.searchBtnBg, clr: themeStore.searchBtnColor },
               { label: 'Rst', bg: themeStore.resetBtnBg, clr: themeStore.resetBtnColor }
             ]" :key="btn.label" 
             class="h-8 flex items-center justify-center rounded-lg text-[8px] font-black uppercase shadow-sm border border-black/5"
             :style="{ backgroundColor: btn.bg, color: btn.clr }">
               {{ btn.label }}
             </div>
           </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { useThemeStore } from '@/stores/themeStore'
import { 
  ArrowLeft, 
  Memo, 
  Operation, 
  Grid, 
  Compass, 
  Picture 
} from '@element-plus/icons-vue'

const themeStore = useThemeStore()
</script>

<style scoped>
.theme-settings { 
  background-color: #f8fafc;
  background-image: radial-gradient(#e2e8f0 0.5px, transparent 0.5px);
  background-size: 24px 24px;
}

.premium-card {
  @apply bg-white p-8 rounded-[2rem] shadow-xl shadow-slate-200/50 border border-slate-100 transition-all duration-500 hover:shadow-2xl hover:-translate-y-1;
}

.card-header {
  @apply flex items-center gap-4 mb-8;
}

.icon-orb {
  @apply w-12 h-12 rounded-2xl flex items-center justify-center text-xl shadow-inner border border-white;
}

.card-title {
  @apply text-sm font-black text-slate-800 uppercase tracking-widest;
}

.setting-item {
  @apply flex justify-between items-center gap-4;
}

.setting-label {
  @apply text-[11px] font-bold text-slate-500 uppercase tracking-wider;
}

:deep(.el-color-picker__trigger) {
  @apply !border-none !rounded-xl !shadow-md;
}
</style>

