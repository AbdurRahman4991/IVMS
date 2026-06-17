<template>
  <section class="approval-timeline" v-loading="loading">
    <div class="timeline-main">
      <div class="timeline-title-row">
        <h2>Approval Timeline - {{ displayRefNo }}</h2>
        <span v-if="loadError" class="timeline-error">{{ loadError }}</span>
      </div>

      <div v-if="timelineSteps.length" class="timeline-track">
        <div
          v-for="(step, index) in timelineSteps"
          :key="step.key"
          class="timeline-step"
          :class="[`is-${step.status}`, { 'is-current': step.current }]"
        >
          <div class="step-node">
            <el-icon v-if="step.status === 'approved'"><Check /></el-icon>
            <span v-else-if="step.status === 'rejected'">!</span>
            <el-icon v-else-if="step.type === 'final'"><UserFilled /></el-icon>
            <span v-else>{{ step.initials }}</span>
          </div>

          <div v-if="index < timelineSteps.length - 1" class="step-line" />

          <div class="step-card">
            <div class="step-title">{{ step.title }}</div>
            <div class="step-state">{{ step.stateText }}</div>
            <div class="step-person">{{ step.personText }}</div>
            <div class="step-meta">{{ step.metaText }}</div>
            <div v-if="step.approverText" class="step-approvers">
              Can approve: {{ step.approverText }}
            </div>
          </div>
        </div>
      </div>

      <el-empty v-else-if="!loading" description="No approval timeline configured for this document." :image-size="70" />
    </div>

    <aside class="timeline-summary">
      <div v-for="item in summaryItems" :key="item.label" class="summary-row">
        <span>{{ item.label }}</span>
        <strong>{{ item.value }}</strong>
      </div>
    </aside>
  </section>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import dayjs from 'dayjs'
import commonApprovalService from '@/services/commonApprovalService'
import { Check, UserFilled } from '@element-plus/icons-vue'

const props = defineProps({
  documentType: {
    type: String,
    default: '',
  },
  documentId: {
    type: [String, Number],
    default: null,
  },
  record: {
    type: Object,
    default: () => ({}),
  },
  config: {
    type: Object,
    default: () => ({}),
  },
})

const loading = ref(false)
const loadError = ref('')
const configuration = ref([])
const history = ref([])

const typeNames = {
  PR: 'Purchase Requisition (PR)',
  PO: 'Purchase Order (PO)',
  MRR: 'Material Received Report (MRR)',
  QC: 'Quality Control (QC)',
  SR: 'Store Requisition (SR)',
  Issue: 'Issue',
  ISSUE: 'Issue',
}

const firstValue = (row = {}, keys = [], fallback = '') => {
  for (const key of keys) {
    const value = row?.[key]
    if (value !== null && value !== undefined && value !== '') return value
  }
  return fallback
}

const getArray = (row = {}, keys = []) => {
  for (const key of keys) {
    const value = row?.[key]
    if (Array.isArray(value)) return value
  }
  return []
}

const extractItems = (response) => {
  const root = response?.data ?? response ?? {}
  const data = root.data ?? root.Data ?? root
  if (Array.isArray(data)) return data
  if (Array.isArray(data.items)) return data.items
  if (Array.isArray(data.Items)) return data.Items
  return []
}

const normalizeType = computed(() => String(props.documentType || props.config.approvalType || '').trim())
const displayType = computed(() => typeNames[normalizeType.value] || typeNames[normalizeType.value.toUpperCase()] || normalizeType.value || 'Document')
const displayRefNo = computed(() => firstValue(props.record, ['refNo', 'RefNo', 'transactionNo', 'TransactionNo', 'prNo', 'poNo', 'mrrNo', 'qcNo', 'srNo', 'irNo', 'transNo'], 'N/A'))

const details = computed(() => {
  const configured = getArray(props.record, props.config.detailKeys || [])
  if (configured.length) return configured
  return getArray(props.record, ['details', 'Details', 'items', 'Items'])
})

const amountValue = computed(() => {
  const direct = firstValue(props.record, ['totalPrice', 'TotalPrice', 'amount', 'Amount', 'totalAmount', 'TotalAmount', 'grandTotal', 'GrandTotal', 'netAmount', 'NetAmount'], null)
  if (direct !== null) return Number(direct || 0)
  return details.value.reduce((sum, item) => {
    const qty = Number(firstValue(item, ['quantity', 'Quantity', 'receivedQuantity', 'ReceivedQuantity'], 0))
    const rate = Number(firstValue(item, ['rate', 'Rate', 'unitPrice', 'UnitPrice', 'purchaseRate', 'PurchaseRate'], 0))
    return sum + (qty * rate)
  }, 0)
})

const formatDateTime = (value) => value && dayjs(value).isValid() ? dayjs(value).format('DD/MM/YYYY hh:mm A') : ''
const formatDate = (value) => value && dayjs(value).isValid() ? dayjs(value).format('DD/MM/YYYY') : 'N/A'
const formatMoney = (value) => Number(value || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const getName = (row = {}) => firstValue(row, ['approverName', 'ApproverName', 'userName', 'UserName', 'name', 'Name'], 'Waiting')
const getLevel = (row = {}) => Number(firstValue(row, ['levelNo', 'LevelNo', 'approvalStage', 'ApprovalStage', 'level', 'Level'], 0))
const getAction = (row = {}) => String(firstValue(row, ['action', 'Action', 'status', 'Status'], '')).toLowerCase()
const isApprovedAction = (row = {}) => row?.isApproved === true || row?.IsApproved === true || getAction(row).includes('approve')
const isRejectedAction = (row = {}) => row?.isRejected === true || row?.IsRejected === true || getAction(row).includes('reject')
const initials = (name = '') => {
  const parts = String(name || '').split(/\s+/).filter(Boolean)
  return (parts[0]?.[0] || '?') + (parts[1]?.[0] || '')
}

const configByLevel = computed(() => {
  const map = new Map()
  configuration.value.forEach((row) => {
    const level = getLevel(row)
    if (!level) return
    if (!map.has(level)) map.set(level, [])
    map.get(level).push(row)
  })
  return map
})

const historyByLevel = computed(() => {
  const map = new Map()
  history.value.forEach((row) => {
    const level = getLevel(row)
    if (!level) return
    if (!map.has(level)) map.set(level, [])
    map.get(level).push(row)
  })
  return map
})

const timelineSteps = computed(() => {
  const levels = new Set([...configByLevel.value.keys(), ...historyByLevel.value.keys()])
  const orderedLevels = [...levels].sort((a, b) => a - b)
  const approvedLevels = new Set()
  const rejectedLevels = new Set()

  orderedLevels.forEach((level) => {
    const rows = historyByLevel.value.get(level) || []
    if (rows.some(isApprovedAction)) approvedLevels.add(level)
    if (rows.some(isRejectedAction)) rejectedLevels.add(level)
  })

  const firstPendingLevel = orderedLevels.find((level) => !approvedLevels.has(level) && !rejectedLevels.has(level))
  const createdBy = firstValue(props.record, ['createdByName', 'CreatedByName', 'originatorName', 'OriginatorName', 'requisitorName', 'requestedByName', 'RequestedByName'], 'Created')
  const createdDate = firstValue(props.record, ['createdDate', 'CreatedDate', 'transactionDate', 'TransactionDate', 'requisitionDate', 'orderDate', 'receivedDate', 'date'], '')

  const steps = [{
    key: 'created',
    type: 'created',
    title: 'Created',
    status: 'approved',
    stateText: 'Created',
    personText: createdBy,
    metaText: formatDateTime(createdDate),
    initials: initials(createdBy),
  }]

  orderedLevels.forEach((level) => {
    const approvers = configByLevel.value.get(level) || []
    const rows = historyByLevel.value.get(level) || []
    const approved = rows.find(isApprovedAction)
    const rejected = rows.find(isRejectedAction)
    const current = firstPendingLevel === level
    const approverNames = approvers.map(getName).filter(Boolean)
    const actor = approved || rejected || rows[rows.length - 1]
    const person = actor ? getName(actor) : (approverNames[0] || 'Waiting')
    const actionDate = firstValue(actor || {}, ['actionDate', 'ActionDate', 'date', 'Date'], '')
    const status = rejected ? 'rejected' : approved ? 'approved' : current ? 'current' : 'waiting'

    steps.push({
      key: `level-${level}`,
      type: 'level',
      title: `Level ${level}`,
      status,
      current,
      stateText: approved ? 'Approved' : rejected ? 'Rejected' : current ? 'Pending (Current)' : 'Pending',
      personText: person,
      metaText: approved ? `Since ${formatDateTime(actionDate)}` : rejected ? formatDateTime(actionDate) : 'Waiting',
      approverText: approverNames.join(', '),
      initials: initials(person),
    })
  })

  const allDone = orderedLevels.length > 0 && orderedLevels.every((level) => approvedLevels.has(level))
  steps.push({
    key: 'final',
    type: 'final',
    title: 'Final',
    status: allDone ? 'approved' : 'waiting',
    stateText: allDone ? 'Approved' : 'Pending',
    personText: allDone ? 'Completed' : 'Waiting',
    metaText: allDone ? 'All levels approved' : 'Waiting',
    initials: 'F',
  })

  return steps
})

const summaryItems = computed(() => [
  { label: 'Document Type', value: displayType.value },
  { label: 'Ref No', value: displayRefNo.value },
  { label: 'Transaction Date', value: formatDate(firstValue(props.record, ['transactionDate', 'TransactionDate', 'requisitionDate', 'orderDate', 'receivedDate', 'entryDate', 'date'])) },
  { label: 'Department', value: firstValue(props.record, ['departmentName', 'DepartmentName', 'department_name', 'hrmCompanyDepartmentName', 'department'], 'N/A') },
  { label: 'Amount', value: `৳ ${formatMoney(amountValue.value)}` },
])

const loadTimeline = async () => {
  history.value = getArray(props.record, ['history', 'History'])

  if (!normalizeType.value || !props.documentId) return
  loading.value = true
  loadError.value = ''

  try {
    const [configResponse, historyResponse] = await Promise.all([
      commonApprovalService.getApprovalConfiguration(normalizeType.value),
      commonApprovalService.getApprovalHistory(normalizeType.value, props.documentId),
    ])
    configuration.value = extractItems(configResponse)
    history.value = extractItems(historyResponse)
  } catch (error) {
    console.error('Approval timeline load failed:', error)
    loadError.value = 'Timeline load failed'
    configuration.value = []
    history.value = getArray(props.record, ['history', 'History'])
  } finally {
    loading.value = false
  }
}

onMounted(loadTimeline)
watch(() => [normalizeType.value, props.documentId, props.record], loadTimeline)
</script>

<style scoped>
.approval-timeline {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  overflow: hidden;
  margin-bottom: 0;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 14px 30px rgba(15, 23, 42, 0.08);
}

.timeline-main {
  min-width: 0;
  padding: 1rem 1.25rem 1.15rem;
}

.timeline-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.85rem;
}

.timeline-title-row h2 {
  color: #111827;
  font-size: 0.88rem;
  font-weight: 800;
}

.timeline-error {
  color: #dc2626;
  font-size: 0.7rem;
  font-weight: 700;
}

.timeline-track {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(150px, 1fr);
  align-items: start;
  overflow-x: auto;
  padding: 0.35rem 0.25rem 0.45rem;
}

.timeline-step {
  position: relative;
  min-width: 150px;
  padding-top: 1.95rem;
}

.step-node {
  position: absolute;
  top: 1.15rem;
  left: 0.2rem;
  z-index: 2;
  display: grid;
  width: 1.9rem;
  height: 1.9rem;
  place-items: center;
  border-radius: 999px;
  border: 1px solid #d1d5db;
  background: #f8fafc;
  color: #64748b;
  font-size: 0.66rem;
  font-weight: 900;
}

.step-line {
  position: absolute;
  top: 2.08rem;
  left: 2.35rem;
  right: 0.65rem;
  height: 1px;
  background: #cbd5e1;
}

.step-line::after {
  content: "";
  position: absolute;
  right: -0.05rem;
  top: -0.22rem;
  width: 0.48rem;
  height: 0.48rem;
  border-top: 1px solid #cbd5e1;
  border-right: 1px solid #cbd5e1;
  transform: rotate(45deg);
}

.step-card {
  margin-right: 0.5rem;
  padding: 0.7rem 0.75rem;
  border: 1px solid transparent;
  border-radius: 6px;
  min-height: 6.1rem;
}

.timeline-step.is-current .step-card {
  border-color: #3b82f6;
  background: linear-gradient(180deg, #f8fbff 0%, #eff6ff 100%);
  box-shadow: 0 0 0 1px rgba(59, 130, 246, 0.18), 0 10px 24px rgba(37, 99, 235, 0.12);
}

.timeline-step.is-approved .step-node {
  border-color: #22c55e;
  background: #22c55e;
  color: #fff;
}

.timeline-step.is-current .step-node {
  border-color: #f9a8d4;
  background: #fce7f3;
  color: #be185d;
}

.timeline-step.is-waiting .step-node {
  background: #f8fafc;
  color: #64748b;
}

.timeline-step.is-rejected .step-node {
  border-color: #ef4444;
  background: #fee2e2;
  color: #b91c1c;
}

.step-title {
  color: #111827;
  font-size: 0.68rem;
  font-weight: 900;
}

.step-state {
  margin-top: 0.12rem;
  color: #2563eb;
  font-size: 0.65rem;
  font-weight: 800;
}

.is-approved .step-state {
  color: #16a34a;
}

.is-rejected .step-state {
  color: #dc2626;
}

.step-person {
  margin-top: 0.65rem;
  color: #111827;
  font-size: 0.7rem;
  font-weight: 800;
}

.step-meta,
.step-approvers {
  margin-top: 0.14rem;
  color: #64748b;
  font-size: 0.64rem;
  line-height: 1.15;
}

.timeline-summary {
  padding: 1.05rem 1.15rem;
  border-left: 1px solid #eef2f7;
  background: #fff;
}

.summary-row {
  display: grid;
  grid-template-columns: 112px 10px minmax(0, 1fr);
  gap: 0.5rem;
  margin-bottom: 0.72rem;
  color: #334155;
  font-size: 0.72rem;
}

.summary-row::before {
  content: ":";
  grid-column: 2;
  grid-row: 1;
  color: #64748b;
  font-weight: 800;
}

.summary-row span {
  grid-column: 1;
  color: #475569;
  font-weight: 700;
}

.summary-row strong {
  grid-column: 3;
  color: #111827;
  font-weight: 800;
  overflow-wrap: anywhere;
}

@media (max-width: 900px) {
  .approval-timeline {
    grid-template-columns: 1fr;
  }

  .timeline-summary {
    border-top: 1px solid #eef2f7;
    border-left: 0;
  }
}
</style>
