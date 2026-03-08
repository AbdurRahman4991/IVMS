<template>
  <div class="mt-28">
    <div class="dashboard">
      <main class="main-content">
        <div class="content">
          <!-- KPIs -->
          <div class="stats-grid">
            <div
              v-for="stat in kpis"
              :key="stat.label"
              class="stat-card"
              :style="{ '--stat-color': stat.color }"
            >
              <div class="stat-header">
                <div class="stat-icon">{{ stat.icon }}</div>
                <span class="stat-change" :class="{ negative: stat.change.includes('-') }">
                  {{ stat.change }}
                </span>
              </div>
              <h3 class="stat-value">{{ stat.value }}</h3>
              <p class="stat-label">{{ stat.label }}</p>
              <div class="stat-progress">
                <div class="progress-bar" :style="{ width: stat.progress + '%', background: stat.color }"></div>
              </div>
            </div>
          </div>

          <!-- Procurement Pipeline + Inventory Alerts -->
          <div class="content-row">
            <!-- PO Pipeline -->
            <div class="chart-card">
              <div class="card-header">
                <div>
                  <h2 class="card-title">Procurement Pipeline</h2>
                  <p class="card-subtitle">PR → PO → GRN status summary</p>
                </div>

                <div style="display:flex; gap: .5rem; flex-wrap:wrap;">
                  <select v-model="period" class="region-select">
                    <option value="this_month">This Month</option>
                    <option value="last_month">Last Month</option>
                    <option value="this_quarter">This Quarter</option>
                  </select>
                  <select v-model="selectedWarehouse" class="region-select">
                    <option value="all">All Warehouses</option>
                    <option v-for="w in warehouseOptions" :key="w" :value="w">{{ w }}</option>
                  </select>
                </div>
              </div>

              <div class="bar-chart">
                <div v-for="p in procurementPipeline" :key="p.name" class="bar-row">
                  <div class="bar-label-section">
                    <span class="bar-label">{{ p.name }}</span>
                    <span class="bar-value">{{ p.value }}</span>
                  </div>
                  <div class="bar-track">
                    <div class="bar-fill" :style="{ width: p.percent + '%', background: p.color }"></div>
                  </div>
                </div>
              </div>

              <div class="miniCards">
                <div class="miniCard">
                  <div class="miniTitle">Open PR</div>
                  <div class="miniValue">{{ openPrCount }}</div>
                </div>
                <div class="miniCard">
                  <div class="miniTitle">Open PO</div>
                  <div class="miniValue">{{ openPoCount }}</div>
                </div>
                <div class="miniCard">
                  <div class="miniTitle">Pending GRN</div>
                  <div class="miniValue">{{ pendingGrnCount }}</div>
                </div>
              </div>
            </div>

            <!-- Inventory Alerts -->
            <div class="table-card">
              <div class="card-header">
                <div>
                  <h2 class="card-title">Inventory & Procurement Alerts</h2>
                  <p class="card-subtitle">Low stock / stockout / overdue PO</p>
                </div>

                <div style="display:flex; gap: .5rem; flex-wrap:wrap;">
                  <el-tooltip content="Show All Alerts" placement="top">
                    <button class="filter-btn" :class="{ activeBtn: alertFilter === 'all' }" @click="alertFilter='all'">All</button>
                  </el-tooltip>
                  <el-tooltip content="Show Low Stock Alerts" placement="top">
                    <button class="filter-btn" :class="{ activeBtn: alertFilter === 'low' }" @click="alertFilter='low'">Low</button>
                  </el-tooltip>
                  <el-tooltip content="Show Stockout Alerts" placement="top">
                    <button class="filter-btn" :class="{ activeBtn: alertFilter === 'stockout' }" @click="alertFilter='stockout'">Stockout</button>
                  </el-tooltip>
                  <el-tooltip content="Show Overdue Purchase Orders" placement="top">
                    <button class="filter-btn" :class="{ activeBtn: alertFilter === 'overdue_po' }" @click="alertFilter='overdue_po'">Overdue PO</button>
                  </el-tooltip>
                </div>
              </div>

              <div class="table-wrapper">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Type</th>
                      <th>Ref</th>
                      <th>Item / Supplier</th>
                      <th>Warehouse</th>
                      <th>Qty</th>
                      <th>Status</th>
                      <th>Age</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="a in filteredAlerts" :key="a.type + a.ref">
                      <td>
                        <span class="pill" :class="a.type === 'PO' ? 'pillPo' : 'pillInv'">
                          {{ a.type }}
                        </span>
                      </td>
                      <td style="font-weight:700;">{{ a.ref }}</td>
                      <td>{{ a.title }}</td>
                      <td>{{ a.warehouse }}</td>
                      <td>{{ a.qty }}</td>
                      <td>
                        <span
                          class="status-badge"
                          :class="a.status === 'Stockout' ? 'status-stockout' : a.status === 'Low' ? 'status-low' : 'status-overdue'"
                        >
                          {{ a.status }}
                        </span>
                      </td>
                      <td>
                        <span class="share-trend" :class="{ negative: a.ageText.includes('Over') }">
                          {{ a.ageText }}
                        </span>
                      </td>
                    </tr>

                    <tr v-if="filteredAlerts.length === 0">
                      <td colspan="7" style="text-align:center; padding: 1.25rem; color:#6b7280;">
                        No alerts for this filter.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- Spend Trend + Supplier Performance -->
          <div class="content-row">
            <!-- Spend Trend -->
            <div class="chart-card">
              <div class="card-header">
                <div>
                  <h2 class="card-title">Procurement Spend Trend</h2>
                  <p class="card-subtitle">Monthly spend (৳) & variance</p>
                </div>
              </div>

              <div class="line-chart">
                <div class="chart-area">
                  <svg class="line-svg" viewBox="0 0 400 200" preserveAspectRatio="none">
                    <line x1="0" y1="180" x2="400" y2="180" stroke="#e5e7eb" stroke-width="1" />
                    <line x1="0" y1="120" x2="400" y2="120" stroke="#e5e7eb" stroke-width="1" />
                    <line x1="0" y1="60" x2="400" y2="60" stroke="#e5e7eb" stroke-width="1" />

                    <polyline
                      :points="spendLinePoints"
                      fill="none"
                      stroke="#3b82f6"
                      stroke-width="3"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />

                    <circle
                      v-for="(p, i) in spendData"
                      :key="p.month"
                      :cx="pointX(i)"
                      :cy="pointY(p.value, maxSpendValue)"
                      r="5"
                      fill="#3b82f6"
                      class="data-point"
                    />
                  </svg>
                </div>

                <div class="x-axis">
                  <span v-for="p in spendData" :key="p.month" class="axis-label">{{ p.month }}</span>
                </div>

                <div class="legendRow">
                  <div class="legendPill">
                    <span class="dot" style="background:#3b82f6;"></span>
                    <span>Spend (৳)</span>
                  </div>
                  <div class="legendNote">
                    <span style="font-weight:700;">YTD:</span> ৳ {{ ytdSpend.toLocaleString() }}
                    &nbsp;•&nbsp;
                    <span style="font-weight:700;">Avg/Month:</span> ৳ {{ avgSpend.toLocaleString() }}
                  </div>
                </div>
              </div>
            </div>

            <!-- Supplier Performance -->
            <div class="table-card">
              <div class="card-header">
                <div>
                  <h2 class="card-title">Supplier Performance</h2>
                  <p class="card-subtitle">On-time delivery, lead time, defect rate</p>
                </div>

                <select v-model="supplierSort" class="region-select">
                  <option value="ontime">Sort: On-time %</option>
                  <option value="lead">Sort: Lead Time</option>
                  <option value="spend">Sort: Spend</option>
                </select>
              </div>

              <div class="table-wrapper">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Supplier</th>
                      <th>On-time</th>
                      <th>Avg Lead Time</th>
                      <th>Defect</th>
                      <th>PO Count</th>
                      <th>Spend</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="s in sortedSuppliers" :key="s.name">
                      <td><span class="facility-name">{{ s.name }}</span></td>
                      <td>
                        <div class="meter">
                          <div class="meterFill" :style="{ width: s.onTime + '%', background: meterColor(s.onTime) }"></div>
                          <div class="meterText">{{ s.onTime }}%</div>
                        </div>
                      </td>
                      <td>{{ s.leadDays }} days</td>
                      <td>{{ s.defect }}%</td>
                      <td>{{ s.poCount }}</td>
                      <td style="font-weight:700;">৳ {{ s.spend.toLocaleString() }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- Open Purchase Orders -->
          <div class="table-card">
            <div class="card-header">
              <div>
                <h2 class="card-title">Open Purchase Orders</h2>
                <p class="card-subtitle">Track delivery, GRN pending & overdue</p>
              </div>

              <div style="display:flex; gap:.5rem; flex-wrap:wrap;">
                <input v-model="poSearch" class="search" placeholder="Search PO / Supplier / Item..." />
                <select v-model="poStatus" class="region-select">
                  <option value="all">All</option>
                  <option value="Open">Open</option>
                  <option value="Partial">Partial</option>
                  <option value="Overdue">Overdue</option>
                </select>
              </div>
            </div>

            <div class="table-wrapper">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>PO No</th>
                    <th>Supplier</th>
                    <th>Warehouse</th>
                    <th>Item</th>
                    <th>Ordered</th>
                    <th>Received</th>
                    <th>Due Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="po in filteredPOs" :key="po.poNo">
                    <td style="font-weight:800;">{{ po.poNo }}</td>
                    <td>{{ po.supplier }}</td>
                    <td>{{ po.warehouse }}</td>
                    <td>{{ po.item }}</td>
                    <td>{{ po.ordered }}</td>
                    <td>{{ po.received }}</td>
                    <td>{{ po.dueDate }}</td>
                    <td>
                      <span class="status-badge" :class="po.status === 'Overdue' ? 'status-overdue' : 'status-open'">
                        {{ po.status }}
                      </span>
                    </td>
                  </tr>

                  <tr v-if="filteredPOs.length === 0">
                    <td colspan="8" style="text-align:center; padding: 1.25rem; color:#6b7280;">
                      No purchase orders found.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";

/** Filters */
const period = ref("this_month");
const selectedWarehouse = ref("all");
const alertFilter = ref("all");
const supplierSort = ref("ontime");
const poSearch = ref("");
const poStatus = ref("all");

/** KPI Cards */
const kpis = ref([
  { label: "Total SKUs", value: "1,245", change: "+18", icon: "🏷️", color: "#3b82f6", progress: 72 },
  { label: "On-hand Qty", value: "248,520", change: "+3.1%", icon: "📦", color: "#10b981", progress: 80 },
  { label: "Low Stock Items", value: "37", change: "-6", icon: "⚠️", color: "#f59e0b", progress: 40 },
  { label: "Stockout Items", value: "9", change: "+2", icon: "⛔", color: "#ef4444", progress: 20 },
  { label: "Open PR", value: "46", change: "+4", icon: "🧾", color: "#8b5cf6", progress: 55 },
  { label: "Open PO", value: "32", change: "-3", icon: "🛒", color: "#6b7280", progress: 48 },
  { label: "Pending GRN", value: "19", change: "+2", icon: "🚚", color: "#0ea5e9", progress: 62 },
  { label: "Monthly Spend", value: "৳ 1.62Cr", change: "+5.4%", icon: "💳", color: "#14b8a6", progress: 67 },
]);

/** Warehouses */
const warehouseStock = ref([
  { name: "Dhaka WH", value: 38, color: "#3b82f6" },
  { name: "Chattogram WH", value: 26, color: "#10b981" },
  { name: "Khulna WH", value: 18, color: "#f59e0b" },
  { name: "Rajshahi WH", value: 12, color: "#8b5cf6" },
  { name: "Sylhet WH", value: 6, color: "#6b7280" },
]);
const warehouseOptions = computed(() => warehouseStock.value.map((x) => x.name));

/** Procurement pipeline summary (counts + bar % just for visualization) */
const procurementPipeline = computed(() => {
  // Mock numbers vary by period for demo
  const base =
    period.value === "last_month"
      ? { pr: 52, po: 38, grn: 29, closed: 31 }
      : period.value === "this_quarter"
      ? { pr: 160, po: 118, grn: 96, closed: 104 }
      : { pr: 46, po: 32, grn: 19, closed: 24 };

  const max = Math.max(base.pr, base.po, base.grn, base.closed);

  return [
    { name: "PR Created", value: base.pr, percent: Math.round((base.pr / max) * 100), color: "#8b5cf6" },
    { name: "PO Issued", value: base.po, percent: Math.round((base.po / max) * 100), color: "#3b82f6" },
    { name: "GRN Done", value: base.grn, percent: Math.round((base.grn / max) * 100), color: "#10b981" },
    { name: "Closed", value: base.closed, percent: Math.round((base.closed / max) * 100), color: "#6b7280" },
  ];
});

const openPrCount = computed(() => (period.value === "this_quarter" ? 160 : period.value === "last_month" ? 52 : 46));
const openPoCount = computed(() => (period.value === "this_quarter" ? 118 : period.value === "last_month" ? 38 : 32));
const pendingGrnCount = computed(() => (period.value === "this_quarter" ? 96 : period.value === "last_month" ? 29 : 19));

/** Alerts: inventory + overdue PO */
const alerts = ref([
  { type: "INV", ref: "SKU:CEM-OPC-50", title: "OPC Cement 50kg", warehouse: "Dhaka WH", qty: "OnHand 120 / Min 300", status: "Low", ageText: "7 days" },
  { type: "INV", ref: "SKU:CEM-PCC-50", title: "PCC Cement 50kg", warehouse: "Dhaka WH", qty: "OnHand 0 / Min 250", status: "Stockout", ageText: "Today" },
  { type: "INV", ref: "SKU:GYPSUM", title: "Gypsum", warehouse: "Khulna WH", qty: "OnHand 45 / Min 100", status: "Low", ageText: "12 days" },
  { type: "PO", ref: "PO-2026-0142", title: "UltraCem Industries", warehouse: "Chattogram WH", qty: "Ordered 500 / Rec 120", status: "Overdue", ageText: "Over 9 days" },
  { type: "PO", ref: "PO-2026-0170", title: "BuildRight Corp", warehouse: "Rajshahi WH", qty: "Ordered 200 / Rec 0", status: "Overdue", ageText: "Over 4 days" },
]);

const filteredAlerts = computed(() => {
  const w = selectedWarehouse.value === "all" ? null : selectedWarehouse.value;

  return alerts.value.filter((a) => {
    const matchW = w ? a.warehouse === w : true;

    const matchTypeStatus =
      alertFilter.value === "all"
        ? true
        : alertFilter.value === "low"
        ? a.type === "INV" && a.status === "Low"
        : alertFilter.value === "stockout"
        ? a.type === "INV" && a.status === "Stockout"
        : a.type === "PO" && a.status === "Overdue";

    return matchW && matchTypeStatus;
  });
});

/** Spend trend */
const spendData = ref([
  { month: "Jul", value: 8600000 },
  { month: "Aug", value: 9400000 },
  { month: "Sep", value: 9050000 },
  { month: "Oct", value: 11200000 },
  { month: "Nov", value: 10300000 },
  { month: "Dec", value: 12100000 },
]);

const maxSpendValue = computed(() => Math.max(...spendData.value.map((x) => x.value)));
const ytdSpend = computed(() => spendData.value.reduce((s, x) => s + x.value, 0));
const avgSpend = computed(() => Math.round(ytdSpend.value / spendData.value.length));

/** Chart point helpers */
const pointX = (i) => i * 66.67 + 33.33;
const pointY = (val, max) => 200 - (val / max) * 160 - 20;

const spendLinePoints = computed(() => {
  return spendData.value.map((p, i) => `${pointX(i)},${pointY(p.value, maxSpendValue.value)}`).join(" ");
});

/** Supplier performance */
const suppliers = ref([
  { name: "UltraCem Industries", onTime: 92, leadDays: 6, defect: 0.8, poCount: 18, spend: 18500000 },
  { name: "BuildRight Corp", onTime: 84, leadDays: 9, defect: 1.6, poCount: 12, spend: 13650000 },
  { name: "CemCore Ltd", onTime: 88, leadDays: 8, defect: 1.1, poCount: 10, spend: 11700000 },
  { name: "StrongBase Cement", onTime: 76, leadDays: 12, defect: 2.4, poCount: 7, spend: 8200000 },
]);

const sortedSuppliers = computed(() => {
  const arr = [...suppliers.value];
  if (supplierSort.value === "lead") return arr.sort((a, b) => a.leadDays - b.leadDays);
  if (supplierSort.value === "spend") return arr.sort((a, b) => b.spend - a.spend);
  return arr.sort((a, b) => b.onTime - a.onTime);
});

const meterColor = (val) => {
  if (val >= 90) return "#10b981";
  if (val >= 80) return "#f59e0b";
  return "#ef4444";
};

/** Open POs */
const purchaseOrders = ref([
  { poNo: "PO-2026-0142", supplier: "UltraCem Industries", warehouse: "Chattogram WH", item: "OPC Cement 50kg", ordered: 500, received: 120, dueDate: "2026-02-12", status: "Overdue" },
  { poNo: "PO-2026-0170", supplier: "BuildRight Corp", warehouse: "Rajshahi WH", item: "Clinker", ordered: 200, received: 0, dueDate: "2026-02-20", status: "Overdue" },
  { poNo: "PO-2026-0191", supplier: "CemCore Ltd", warehouse: "Dhaka WH", item: "Gypsum", ordered: 350, received: 200, dueDate: "2026-03-05", status: "Partial" },
  { poNo: "PO-2026-0204", supplier: "StrongBase Cement", warehouse: "Khulna WH", item: "HDPE Bag", ordered: 1000, received: 0, dueDate: "2026-03-10", status: "Open" },
]);

const filteredPOs = computed(() => {
  const w = selectedWarehouse.value === "all" ? null : selectedWarehouse.value;
  const q = poSearch.value.trim().toLowerCase();

  return purchaseOrders.value.filter((po) => {
    const matchW = w ? po.warehouse === w : true;
    const matchStatus = poStatus.value === "all" ? true : po.status === poStatus.value;

    const matchQuery = !q
      ? true
      : [po.poNo, po.supplier, po.warehouse, po.item].some((t) => t.toLowerCase().includes(q));

    return matchW && matchStatus && matchQuery;
  });
});
</script>

<style scoped>
* { margin: 0; padding: 0; box-sizing: border-box; }

.main-content { flex: 1; display: flex; flex-direction: column; overflow: auto; }
.content { padding: 2rem; display: flex; flex-direction: column; gap: 1.5rem; }

.stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1.5rem; }

.stat-card {
  background: white; border-radius: 0.75rem; padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  transition: transform 0.2s, box-shadow 0.2s;
}
.stat-card:hover { transform: translateY(-2px); box-shadow: 0 4px 6px rgba(0,0,0,0.1); }

.stat-header { display:flex; align-items:center; justify-content:space-between; margin-bottom: 1rem; }
.stat-icon {
  background: var(--stat-color);
  padding: 0.75rem; border-radius: 0.5rem; font-size: 1.5rem;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}
.stat-change { color:#10b981; font-size:.875rem; font-weight:600; padding:.25rem .5rem; background:#d1fae5; border-radius:.25rem; }
.stat-change.negative { color:#ef4444; background:#fee2e2; }
.stat-value { font-size: 2rem; font-weight:bold; color:#1f2937; margin-bottom:.25rem; }
.stat-label { color:#6b7280; font-size:.875rem; margin-bottom:.75rem; }
.stat-progress { height:4px; background:#e5e7eb; border-radius:2px; overflow:hidden; }
.progress-bar { height:100%; transition: width .3s ease; }

.content-row { display:grid; grid-template-columns: repeat(auto-fit, minmax(420px, 1fr)); gap: 1.5rem; }

.chart-card, .table-card {
  background:white; border-radius:.75rem; padding:1.5rem;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.card-header {
  display:flex; align-items:center; justify-content:space-between;
  gap:1rem; margin-bottom:1rem; flex-wrap:wrap;
}

.card-title { font-size:1.125rem; font-weight:600; color:#1f2937; }
.card-subtitle { color:#6b7280; font-size:.875rem; margin-top:.25rem; }

.region-select, .search {
  padding:.5rem 1rem; border:1px solid #d1d5db; border-radius:.5rem;
  font-size:.875rem; outline:none; cursor:pointer; background:white;
}
.search { cursor:text; min-width: 240px; }

.bar-chart { display:flex; flex-direction:column; gap:1.25rem; margin-top:1rem; }
.bar-row { display:flex; flex-direction:column; gap:.5rem; }
.bar-label-section { display:flex; justify-content:space-between; align-items:center; }
.bar-label { font-size:.875rem; color:#4b5563; font-weight:500; }
.bar-value { font-size:.875rem; color:#1f2937; font-weight:600; }
.bar-track { height:12px; background:#e5e7eb; border-radius:6px; overflow:hidden; }
.bar-fill { height:100%; border-radius:6px; transition: width .3s ease; }

.filter-btn {
  padding:.5rem .9rem; background:#f3f4f6; border:1px solid #d1d5db;
  border-radius:.5rem; font-size:.85rem; cursor:pointer;
  transition: background .2s, border .2s;
}
.filter-btn:hover { background:#e5e7eb; }
.activeBtn { background: rgba(59,130,246,.15); border-color: rgba(59,130,246,.35); }

.table-wrapper { overflow-x:auto; margin-top:1rem; }
.data-table { width:100%; border-collapse:collapse; }
.data-table thead { background:#f9fafb; }
.data-table th {
  padding:.75rem 1rem; text-align:left; font-size:.75rem; font-weight:600; color:#6b7280;
  text-transform:uppercase; letter-spacing:.05em;
}
.data-table td { padding:1rem; font-size:.875rem; color:#1f2937; border-top:1px solid #e5e7eb; }
.data-table tr:hover { background:#f9fafb; }

.facility-name { font-weight:600; color:#1f2937; }

.status-badge { padding:.25rem .75rem; border-radius:9999px; font-size:.75rem; font-weight:800; }
.status-low { background:#fef3c7; color:#92400e; }
.status-stockout { background:#fee2e2; color:#991b1b; }
.status-open { background:#dbeafe; color:#1d4ed8; }
.status-overdue { background:#fee2e2; color:#991b1b; }

.share-trend { color:#10b981; font-size:.75rem; font-weight:800; }
.share-trend.negative { color:#ef4444; }

.pill { display:inline-flex; align-items:center; padding:.25rem .6rem; border-radius:9999px; font-size:.72rem; font-weight:800; border:1px solid #e5e7eb; }
.pillInv { background:#f3f4f6; color:#374151; }
.pillPo { background:#dbeafe; color:#1d4ed8; border-color:#bfdbfe; }

.line-chart { height: 250px; }
.chart-area { height:200px; margin-bottom:.5rem; }
.line-svg { width:100%; height:100%; }
.data-point { cursor:pointer; transition:r .2s; }
.data-point:hover { r:7; }
.x-axis { display:flex; justify-content:space-around; padding: 0 2rem; }
.axis-label { font-size:.75rem; color:#6b7280; }

.legendRow { display:flex; align-items:center; justify-content:space-between; gap:.75rem; margin-top:.75rem; flex-wrap:wrap; }
.legendPill {
  display:inline-flex; align-items:center; gap:.5rem; padding:.35rem .6rem;
  border:1px solid #e5e7eb; border-radius:9999px; font-size:.8rem; color:#374151; background:#fff;
}
.legendNote { color:#374151; font-size:.85rem; }
.dot { width:10px; height:10px; border-radius:9999px; display:inline-block; }

.meter { position:relative; height:26px; background:#e5e7eb; border-radius:6px; overflow:hidden; }
.meterFill { position:absolute; height:100%; left:0; top:0; border-radius:6px; transition: width .25s ease; }
.meterText { position:absolute; inset:0; display:flex; align-items:center; justify-content:center; font-size:.75rem; font-weight:800; color:#111827; }

.miniCards { display:grid; grid-template-columns: repeat(3, 1fr); gap: .75rem; margin-top: 1rem; }
.miniCard { background:#f9fafb; border:1px solid #e5e7eb; border-radius:.75rem; padding:.75rem; }
.miniTitle { color:#6b7280; font-size:.8rem; font-weight:700; }
.miniValue { color:#111827; font-size:1.25rem; font-weight:900; margin-top:.25rem; }

@media (max-width: 1200px) { .content-row { grid-template-columns: 1fr; } }
@media (max-width: 768px) {
  .content { padding: 1rem; }
  .stats-grid { grid-template-columns: 1fr; }
  .search { min-width: 100%; }
  .miniCards { grid-template-columns: 1fr; }
}
</style>