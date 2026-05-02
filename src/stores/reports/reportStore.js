import { defineStore } from 'pinia'

const baseSelectOptions = {
  supplierType: [
    { label: 'Local', value: 'Local' },
    { label: 'Foreign', value: 'Foreign' },
  ],
  status: [
    { label: 'Pending', value: 'Pending' },
    { label: 'Approved', value: 'Approved' },
    { label: 'Closed', value: 'Closed' },
  ],
  itemType: [
    { label: 'Raw Material', value: 'Raw Material' },
    { label: 'Finished Goods', value: 'Finished Goods' },
    { label: 'Consumable', value: 'Consumable' },
  ],
}

const reportConfigs = {
  supplierList: {
    fields: [
      { key: 'supplierType', label: 'Supplier Type', type: 'select', placeholder: 'Select Type', options: baseSelectOptions.supplierType },
      { key: 'search', label: 'Search', type: 'input', placeholder: 'Supplier name / phone' },
      { key: 'enlisted', label: 'Enlisted', type: 'checkbox', checkboxLabel: 'Enlisted' },
    ],
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'address', label: 'Address' },
      { key: 'phone', label: 'Phone' },
      { key: 'email', label: 'Email' },
      { key: 'contact', label: 'Contact Person' },
    ],
    rows: [
      { name: 'Aman Group Ltd.', address: 'Motijheel, Dhaka', phone: '01317659523', email: 'info@amangroup.com', contact: 'M Zubair Ahamed', supplierType: 'Local', enlisted: true },
      { name: '3Star Trek International Ltd.', address: 'Dilkusha C/A, Dhaka', phone: '01933767423', email: 'sales@3star.com', contact: 'Faruq Ahmed', supplierType: 'Local', enlisted: true },
    ],
  },
  listOfItems: {
    fields: [
      { key: 'search', label: 'Search', type: 'input', placeholder: 'Item code / name' },
      { key: 'itemType', label: 'Item Type', type: 'select', placeholder: 'Select Type', options: baseSelectOptions.itemType },
    ],
    columns: [
      { key: 'code', label: 'Item Code' },
      { key: 'name', label: 'Item Name' },
      { key: 'itemType', label: 'Type' },
      { key: 'unit', label: 'Unit' },
    ],
    rows: [
      { code: 'ITM-001', name: 'Cement', itemType: 'Raw Material', unit: 'Bag' },
      { code: 'ITM-002', name: 'Steel Rod', itemType: 'Raw Material', unit: 'Kg' },
      { code: 'ITM-003', name: 'Packing Sheet', itemType: 'Consumable', unit: 'Pcs' },
    ],
  },
  default: {
    fields: [
      { key: 'fromDate', label: 'From Date', type: 'date', placeholder: 'From Date' },
      { key: 'toDate', label: 'To Date', type: 'date', placeholder: 'To Date' },
      { key: 'search', label: 'Search', type: 'input', placeholder: 'No / item / party' },
      { key: 'status', label: 'Status', type: 'select', placeholder: 'All', options: baseSelectOptions.status },
    ],
    columns: [
      { key: 'documentNo', label: 'Document No' },
      { key: 'date', label: 'Date' },
      { key: 'party', label: 'Party / Department' },
      { key: 'item', label: 'Item' },
      { key: 'qty', label: 'Qty' },
      { key: 'status', label: 'Status' },
    ],
    rows: [
      { documentNo: 'DOC-001', date: '2026-04-01', party: 'Admin', item: 'Cement', qty: '120 Bag', status: 'Approved' },
      { documentNo: 'DOC-002', date: '2026-04-12', party: 'Factory Store', item: 'Steel Rod', qty: '500 Kg', status: 'Pending' },
      { documentNo: 'DOC-003', date: '2026-04-18', party: 'Procurement', item: 'Packing Sheet', qty: '75 Pcs', status: 'Closed' },
    ],
  },
}

const getReportConfig = (reportKey) => reportConfigs[reportKey] || reportConfigs.default

const getDefaultFilters = (reportKey) => {
  return getReportConfig(reportKey).fields.reduce((filters, field) => {
    filters[field.key] = field.type === 'checkbox' ? false : ''
    return filters
  }, {})
}

const filterRows = (rows, filters = {}) => {
  const search = String(filters.search || '').trim().toLowerCase()

  return rows.filter((row) => {
    const matchesSearch = !search || Object.values(row).some((value) => String(value).toLowerCase().includes(search))
    const matchesSupplierType = !filters.supplierType || row.supplierType === filters.supplierType
    const matchesItemType = !filters.itemType || row.itemType === filters.itemType
    const matchesStatus = !filters.status || row.status === filters.status
    const matchesEnlisted = !filters.enlisted || row.enlisted === true

    return matchesSearch && matchesSupplierType && matchesItemType && matchesStatus && matchesEnlisted
  })
}

export const useReportStore = defineStore('reportStore', {
  state: () => ({
    reportKey: 'default',
    fields: [],
    columns: [],
    rows: [],
    filteredRows: [],
    filters: {},
    hasLoaded: false,
    loading: false,
    error: null,
  }),

  actions: {
    setReport(reportKey = 'default') {
      this.reportKey = reportKey
      const config = getReportConfig(reportKey)

      this.fields = config.fields
      this.columns = config.columns
      this.rows = config.rows
      this.filteredRows = []
      this.filters = getDefaultFilters(reportKey)
      this.hasLoaded = false
      this.error = null
    },

    resetFilters() {
      this.filters = getDefaultFilters(this.reportKey)
      this.filteredRows = []
      this.hasLoaded = false
      this.error = null
    },

    async fetchReport() {
      this.loading = true
      this.error = null

      try {
        this.filteredRows = filterRows(this.rows, this.filters)
        this.hasLoaded = true
        return this.filteredRows
      } catch (err) {
        this.error = err?.message || 'Failed to load report'
        throw err
      } finally {
        this.loading = false
      }
    },
  },
})
