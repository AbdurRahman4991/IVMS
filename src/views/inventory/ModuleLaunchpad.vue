<template>
  <div class="launchpad-wrapper">
    <!-- Header Section (Sleek & Minimal) -->
    <div class="header-banner">
      <div class="header-overlay">
        <div class="header-content">
          <div class="badge-smart">Mission Control Center</div>
          <h1 class="welcome-text">Welcome, {{ auth.user?.name || 'Authorized User' }}</h1>
          <p class="subtitle-text">Cloud-scale inventory & procurement management for Aman Group</p>
        </div>
      </div>
    </div>

    <!-- Main Content Area (Zero Margin/Padding Layout) -->
    <div class="smart-layout">
      <el-tabs v-model="activeTab" class="smart-tabs">
        
        <!-- Tab 1: Project Overview -->
        <el-tab-pane name="overview">
          <template #label>
            <div class="smart-tab-label">
              <span class="icon-m">📊</span>
              <span>Dashboard Summary</span>
            </div>
          </template>

          <div class="pane-container animate-slide-up">
            <!-- KPI Strip -->
            <div class="kpi-strip">
              <div v-for="stat in kpis" :key="stat.label" class="kpi-tile" :style="{ '--accent': stat.color }">
                <div class="kpi-icon">{{ stat.icon }}</div>
                <div class="kpi-info">
                  <div class="kpi-val">{{ stat.value }}</div>
                  <div class="kpi-lab">{{ stat.label }}</div>
                </div>
                <div class="kpi-trend" :class="{ neg: stat.change.includes('-') }">{{ stat.change }}</div>
              </div>
            </div>

            <div class="grid-layout-auto mt-6">
              <!-- Stock Position -->
              <div class="content-box">
                <div class="box-head">
                  <h3 class="box-title">Stock Position</h3>
                  <span class="box-tag">By Warehouse</span>
                </div>
                <div class="warehouse-meter-list">
                  <div v-for="w in warehouseStock" :key="w.name" class="meter-item">
                    <div class="meter-head">
                      <span>{{ w.name }}</span>
                      <span class="fw-bold">{{ w.value }}%</span>
                    </div>
                    <div class="meter-track">
                      <div class="meter-fill" :style="{ width: w.value + '%', background: w.color }"></div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Live Alerts -->
              <div class="content-box">
                <div class="box-head">
                  <h3 class="box-title">Critical Alerts</h3>
                  <span class="box-tag">Real-time</span>
                </div>
                <div class="alert-strip-list">
                  <div v-for="alert in alerts" :key="alert.ref" class="alert-strip">
                    <div class="alert-type" :class="alert.status.toLowerCase()">{{ alert.status }}</div>
                    <div class="alert-body">
                      <div class="alert-name">{{ alert.title }}</div>
                      <div class="alert-loc">{{ alert.warehouse }}</div>
                    </div>
                    <div class="alert-stat">{{ alert.qty.split('/')[0] }}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </el-tab-pane>

        <!-- Tab 2: Audit History -->
        <el-tab-pane name="history">
          <template #label>
            <div class="smart-tab-label">
              <span class="icon-m">🕒</span>
              <span>Transaction History</span>
            </div>
          </template>

          <div class="pane-container animate-slide-up">
            <div class="content-box no-pad overflow-hidden">
              <div class="p-6 border-b">
                <h3 class="box-title">Recent Activity</h3>
                <p class="box-subtitle">Master audit trail for all procurement & inventory movements</p>
              </div>
              <div class="table-scroll">
                <table class="smart-table">
                  <thead>
                    <tr>
                      <th>Timestamp</th>
                      <th>Ref No</th>
                      <th>Category</th>
                      <th>Entity / Supplier</th>
                      <th>Quantity</th>
                      <th>State</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="item in history" :key="item.id">
                      <td class="text-muted fs-small">{{ item.date }}</td>
                      <td class="fw-bold text-dark">{{ item.ref }}</td>
                      <td><span class="type-badge" :class="item.typeClass">{{ item.type }}</span></td>
                      <td>
                        <div class="fw-semibold">{{ item.details }}</div>
                        <div class="text-muted fs-small">{{ item.subtitle }}</div>
                      </td>
                      <td class="text-right fw-bold">{{ item.qty }}</td>
                      <td>
                        <div class="status-indicator">
                          <span class="dot-sm" :class="item.statusClass"></span>
                          <span>{{ item.status }}</span>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </el-tab-pane>

        <!-- Tab 3: System Modules (The Requested List) -->
        <el-tab-pane name="modules">
          <template #label>
            <div class="smart-tab-label">
              <span class="icon-m">📌</span>
              <span>All Project Modules</span>
            </div>
          </template>

          <div class="pane-container animate-slide-up">
            <div class="smart-grid-compact">
              <div 
                v-for="module in modules" 
                :key="module.id"
                class="module-tile-smart"
                :class="{ 'locked': !isModuleEnabled(module.id) }"
                @click="handleModuleClick(module)"
              >
                <div class="tile-icon-box" :style="{ background: module.color }">
                  <span class="tile-emoji">{{ module.icon }}</span>
                </div>
                <div class="tile-body">
                  <h3 class="tile-title">{{ module.name }}</h3>
                  <p class="tile-desc">{{ module.description }}</p>
                  <div class="tile-footer">
                    <span v-if="isModuleEnabled(module.id)" class="status-active">
                      <span class="pulse"></span> System Active
                    </span>
                    <span v-else class="status-restricted">🔒 Restricted Access</span>
                  </div>
                </div>
                <div class="tile-action-overlay" v-if="isModuleEnabled(module.id)">
                  <span>Launch Module</span>
                </div>
              </div>
            </div>
          </div>
        </el-tab-pane>

      </el-tabs>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue"
import { useAuthStore } from '@/stores/user/auth'
import { useRouter } from 'vue-router'
import toastr from 'toastr'

const auth = useAuthStore()
const router = useRouter()
const activeTab = ref('modules') // Start on Modules as requested

/** 
 * Modular Setup
 */
const modules = [
  { id: 'PR', name: 'Purchase Requisition(PR)', description: 'Material requirements & project planning', icon: 'PR', color: '#6366f1', path: '/purchase-requisition-lists' },
  { id: 'PO', name: 'Purchase Order(PO)', description: 'Supplier orders & tracking', icon: 'PO', color: '#3b82f6', path: '/purchase-order-lists' },
  { id: 'MMR', name: 'Material Received (MR)', description: 'Goods receipt & verification', icon: 'MRR', color: '#10b981', path: '/material-received-lists' },
  { id: 'QC', name: 'Quality Control (QC)', description: 'Technical inspections & certificates', icon: 'QC', color: '#0ea5e9', path: '/quality-control-lists' },
  { id: 'SR', name: 'Store Requisition(SR)', description: 'Internal inventory requests', icon: 'SR', color: '#8b5cf6', path: '/store-requisition-lists' },
  { id: 'IIS', name: 'Issue Requisition (IR)', description: 'Warehouse stock issue requests', icon: 'IR', color: '#f43f5e', path: '/issue-requisition-lists' },
  { id: 'Return', name: 'Issue Return (IRR)', description: 'Returning issued stock to warehouse', icon: 'IRR', color: '#e11d48', path: '/issue-return-lists' },
  { id: 'Supplier', name: 'Stock Supplier(SUP)', description: 'Maintain vendor database', icon: 'SUP', color: '#d946ef', path: '/supplier-lists' },
  { id: 'Items', name: 'Items Master(ITM)', description: 'Product catalog & dimensions', icon: 'ITM', color: '#14b8a6', path: '/item-lists' },
]

const isModuleEnabled = (id) => {
  // Logic: Some modules might not be in the 'auth.modulePermissions' mapping yet
  // We'll fallback to true for newly added modules or handle them via permission check
  return auth.modulePermissions[id] !== false 
}

const handleModuleClick = (module) => {
  if (isModuleEnabled(module.id)) {
    router.push(module.path)
  } else {
    toastr.warning(`Access to ${module.name} is restricted.`)
  }
}

/** Dashboard Static Data */
const kpis = ref([
  { label: "Inventory SKUs", value: "1.2k", change: "+12", icon: "💎", color: "#6366f1" },
  { label: "Active Stock", value: "248k", change: "+3%", icon: "📦", color: "#10b981" },
  { label: "Overdue Pos", value: "14", change: "-2", icon: "⏳", color: "#f59e0b" },
  { label: "Open PRs", value: "46", change: "+4", icon: "🗒️", color: "#8b5cf6" },
])

const warehouseStock = ref([
  { name: "Dhaka HQ", value: 42, color: "#6366f1" },
  { name: "Chattogram", value: 28, color: "#10b981" },
  { name: "Khulna", value: 18, color: "#f59e0b" },
  { name: "Rajshahi", value: 12, color: "#8b5cf6" },
])

const alerts = ref([
  { status: "Critical", ref: "CEM-01", title: "OPC Cement Low Stock", warehouse: "Dhaka", qty: "120/500" },
  { status: "Overdue", ref: "PO-442", title: "Global Steel PO Delay", warehouse: "CTG", qty: "32 Days" },
])

const history = ref([
  { id: 1, date: "31 Mar 14:20", type: "PO", typeClass: "t-po", ref: "PO-2026-042", details: "StrongBase Cement", subtitle: "Building Materials", qty: "1k Pcs", status: "Open", statusClass: "s-blue" },
  { id: 2, date: "31 Mar 11:30", type: "MRR", typeClass: "t-mrr", ref: "MRR-2026-102", details: "CemCore Ltd", subtitle: "Gypsum Supply", qty: "350 Bags", status: "Done", statusClass: "s-green" },
  { id: 3, date: "30 Mar 16:15", type: "PR", typeClass: "t-pr", ref: "PR-2026-901", details: "Site Alpha", subtitle: "Dhaka Project", qty: "50 Units", status: "Wait", statusClass: "s-orange" },
])
</script>

<style scoped>
/* SMART DESIGN: Zero Margin/Padding Strategy */
.launchpad-wrapper {
  margin: 0;
  padding: 0;
  width: 100%;
  min-height: 100vh;
  background: #f8fafc;
  display: flex;
  flex-direction: column;
}

/* Header Banner - Sleek High-Density */
.header-banner {
  background: url('https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=2000') center/cover;
  height: 240px;
  position: relative;
}
.header-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, rgba(15, 23, 42, 0.95) 0%, rgba(30, 41, 59, 0.7) 100%);
  display: flex;
  align-items: center;
  padding: 0 4rem;
}
.header-content { max-width: 1200px; width: 100%; }
.badge-smart {
  display: inline-block;
  background: rgba(99, 102, 241, 0.2);
  color: #818cf8;
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 12px;
}
.welcome-text { font-size: 2.5rem; font-weight: 900; color: white; margin: 0; line-height: 1; }
.subtitle-text { color: #94a3b8; font-size: 1rem; margin-top: 8px; }

/* Tabs System - Edge to Edge */
.smart-layout {
  flex: 1;
  background: white;
  margin-top: -40px;
  border-radius: 24px 24px 0 0;
  position: relative;
  z-index: 10;
  box-shadow: 0 -10px 40px rgba(0,0,0,0.1);
}

.smart-tabs :deep(.el-tabs__header) {
  margin: 0;
  padding: 0 4rem;
  background: white;
  border-radius: 24px 24px 0 0;
  height: 80px;
  display: flex;
  align-items: center;
}
.smart-tabs :deep(.el-tabs__nav-wrap::after) { display: none; }
.smart-tabs :deep(.el-tabs__item) {
  height: 80px;
  line-height: 80px;
  font-weight: 700;
  font-size: 15px;
  color: #64748b;
  padding: 0 30px !important;
}
.smart-tabs :deep(.el-tabs__item.is-active) { color: #4f46e5; }
.smart-tabs :deep(.el-tabs__active-bar) { height: 4px; border-radius: 4px; background: #4f46e5; }

.smart-tab-label { display: flex; align-items: center; gap: 8px; }
.icon-m { font-size: 18px; }

.pane-container { padding: 3rem 4rem; max-width: 1600px; margin: 0 auto; }

/* KPI Strip */
.kpi-strip {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1.5rem;
}
.kpi-tile {
  background: #f8fafc;
  border-radius: 16px;
  padding: 1.5rem;
  display: flex;
  align-items: center;
  gap: 1.25rem;
  position: relative;
  border: 1px solid #f1f5f9;
}
.kpi-icon {
  width: 48px;
  height: 48px;
  background: white;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);
}
.kpi-val { font-size: 1.5rem; font-weight: 800; color: #0f172a; line-height: 1; }
.kpi-lab { font-size: 13px; color: #64748b; font-weight: 600; margin-top: 4px; }
.kpi-trend {
  position: absolute;
  top: 1rem;
  right: 1.5rem;
  font-size: 11px;
  font-weight: 800;
  color: #10b981;
}
.kpi-trend.neg { color: #ef4444; }

/* Boxes */
.content-box {
  background: white;
  border: 1px solid #f1f5f9;
  border-radius: 20px;
  padding: 2rem;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05);
}
.no-pad { padding: 0; }
.box-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
.box-title { font-size: 1.1rem; font-weight: 800; color: #0f172a; }
.box-tag { font-size: 10px; font-weight: 800; text-transform: uppercase; color: #94a3b8; background: #f1f5f9; padding: 2px 8px; border-radius: 4px; }

/* Warehouse Meters */
.warehouse-meter-list { display: flex; flex-direction: column; gap: 20px; }
.meter-head { display: flex; justify-content: space-between; font-size: 13px; font-weight: 600; color: #475569; margin-bottom: 8px; }
.meter-track { height: 8px; background: #f1f5f9; border-radius: 4px; overflow: hidden; }
.meter-fill { height: 100%; border-radius: 4px; transition: width 1s cubic-bezier(0.4, 0, 0.2, 1); }

/* Alert Strips */
.alert-strip-list { display: flex; flex-direction: column; gap: 12px; }
.alert-strip {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: #f8fafc;
  border-radius: 12px;
}
.alert-type {
  font-size: 9px;
  font-weight: 900;
  text-transform: uppercase;
  padding: 4px 8px;
  border-radius: 4px;
  min-width: 60px;
  text-align: center;
}
.alert-type.critical { background: #fee2e2; color: #ef4444; }
.alert-type.overdue { background: #e0e7ff; color: #4f46e5; }
.alert-name { font-size: 14px; font-weight: 700; color: #1e293b; }
.alert-loc { font-size: 12px; color: #64748b; }
.alert-stat { margin-left: auto; font-weight: 800; color: #0f172a; font-size: 14px; }

/* Table Styles */
.smart-table { width: 100%; border-collapse: collapse; }
.smart-table th {
  padding: 16px 24px;
  background: #f8fafc;
  text-align: left;
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  color: #64748b;
  letter-spacing: 0.5px;
}
.smart-table td { padding: 20px 24px; border-bottom: 1px solid #f1f5f9; font-size: 14px; }
.type-badge { padding: 4px 10px; border-radius: 6px; font-size: 10px; font-weight: 800; }
.t-po { background: #e0f2fe; color: #0369a1; }
.t-mrr { background: #dcfce7; color: #15803d; }
.t-pr { background: #f5f3ff; color: #6d28d9; }
.status-indicator { display: flex; align-items: center; gap: 8px; font-weight: 600; font-size: 13px; }
.dot-sm { width: 6px; height: 6px; border-radius: 50%; display: block; }
.s-blue { background: #3b82f6; box-shadow: 0 0 10px rgba(59,130,246,0.5); }
.s-green { background: #10b981; box-shadow: 0 0 10px rgba(16,185,129,0.5); }
.s-orange { background: #f59e0b; }

/* Modules Grid - Compact & Modern */
.smart-grid-compact {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  gap: 1.5rem;
}
.module-tile-smart {
  background: white;
  border: 1px solid #f1f5f9;
  border-radius: 20px;
  padding: 1.5rem;
  display: flex;
  align-items: center;
  gap: 1.5rem;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: all 0.3s cubic-bezier(0.23, 1, 0.32, 1);
}
.module-tile-smart:hover:not(.locked) {
  border-color: #4f46e5;
  transform: translateY(-4px);
  box-shadow: 0 12px 20px -5px rgba(0,0,0,0.1);
}

.tile-icon-box {
  width: 64px;
  height: 64px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  flex-shrink: 0;
  box-shadow: 0 8px 16px -4px rgba(0,0,0,0.1);
}
.tile-emoji {
  color: white;
  font-size: 16px;
  font-weight: 900;
  letter-spacing: 0;
}
.tile-body { flex: 1; }
.tile-title { font-size: 1.1rem; font-weight: 800; color: #0f172a; margin-bottom: 4px; }
.tile-desc { font-size: 13px; color: #64748b; line-height: 1.3; margin-bottom: 12px; }

.status-active { color: #10b981; font-size: 10px; font-weight: 800; display: flex; align-items: center; gap: 6px; text-transform: uppercase; }
.pulse { width: 6px; height: 6px; background: #10b981; border-radius: 50%; opacity: 0.8; animation: pulse-ring 2s infinite; }
@keyframes pulse-ring { 0% { transform: scale(1); opacity: 1; } 100% { transform: scale(2.5); opacity: 0; } }

.status-restricted { font-size: 10px; font-weight: 800; color: #94a3b8; text-transform: uppercase; }
.locked { opacity: 0.6; filter: grayscale(1); cursor: not-allowed; }

.tile-action-overlay {
  position: absolute;
  inset: 0;
  background: rgba(79, 70, 229, 0.05);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.2s;
}
.module-tile-smart:hover:not(.locked) .tile-action-overlay { opacity: 1; }
.tile-action-overlay span {
  background: #4f46e5;
  color: white;
  padding: 6px 16px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 700;
  transform: translateY(10px);
  transition: transform 0.3s;
}
.module-tile-smart:hover:not(.locked) .tile-action-overlay span { transform: translateY(0); }

/* Animation Utility */
.animate-slide-up { animation: slideUp 0.6s cubic-bezier(0.23, 1, 0.32, 1) forwards; }
@keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }

/* Layout Helpers */
.grid-layout-auto { display: grid; grid-template-columns: repeat(auto-fit, minmax(400px, 1fr)); gap: 1.5rem; }
.mt-6 { margin-top: 1.5rem; }
.fw-bold { font-weight: 800; }
.fw-semibold { font-weight: 650; }
.text-muted { color: #64748b; }
.text-dark { color: #0f172a; }
.text-right { text-align: right; }
.fs-small { font-size: 12px; }

@media (max-width: 1024px) {
  .header-overlay { padding: 0 2rem; }
  .smart-tabs :deep(.el-tabs__header) { padding: 0 2rem; }
  .pane-container { padding: 2rem; }
}
@media (max-width: 640px) {
  .welcome-text { font-size: 1.75rem; }
  .grid-layout-auto { grid-template-columns: 1fr; }
  .smart-grid-compact { grid-template-columns: 1fr; }
}
</style>
