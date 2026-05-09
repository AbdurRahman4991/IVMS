import { defineStore } from 'pinia'
import api from '../../../plugins/axios'
import toastr from 'toastr'

const normalizeApprovalResult = (response) => {
  const root = response?.data || {}
  const data = root.data || root.Data || root

  if (typeof data === 'boolean') {
    return {
      success: data,
      message: data ? 'Documents processed successfully' : 'Approval process failed'
    }
  }

  return {
    success: data.success ?? data.Success ?? true,
    message: data.message ?? data.Message ?? 'Documents processed successfully'
  }
}

export const useApprovalStore = defineStore('approvalStore', {
  state: () => ({
    pendingDocs: [],
    selectedDoc: null,
    loading: false,
    filters: {
      Type: 'PO',
      RefNo: '',
      FromDate: '',
      ToDate: '',
      StatusId: null,
      ApprovalStatus: '',
      SearchTerm: '',
      DepartmentId: null,
      SupplierId: null,
      WarehouseId: null,
      MRRId: null,
      PageNumber: 1,
      PageSize: 10
    }
  }),
  actions: {
    async fetchPendingDocs() {
      this.loading = true
      try {
        const params = Object.fromEntries(
          Object.entries(this.filters).filter(([, value]) => value !== '' && value !== null && value !== undefined)
        )
        const res = await api.get('/common-approval/pending', { params })
        const data = res.data?.data || res.data?.Data || res.data || {}
        this.pendingDocs = data.items || data.Items || (Array.isArray(data) ? data : [])
      } catch (err) {
        console.error('Fetch pending docs failed:', err)
        // Mocking for demo
        this.pendingDocs = [
          { id: 1062, trans_no: 'PO-1062/25', date: '2025-11-20', supplier: 'ACI Limited', remarks: 'PR-1243/25', department: 'Production', type: 'Purchase Order' },
          { id: 1061, trans_no: 'PO-1061/25', date: '2025-10-23', supplier: 'Khan Auto Solution', remarks: 'DM-5267', department: 'Admin', type: 'Purchase Order' },
          { id: 1059, trans_no: 'PO-1059/25', date: '2025-11-01', supplier: 'Jamal Auto Parts', remarks: 'DM-6611', department: 'Production', type: 'Purchase Order' }
        ]
      } finally {
        this.loading = false
      }
    },
    async fetchDocDetails(id) {
      this.loading = true
      try {
        const type = this.filters.Type || 'PO'
        const res = await api.get(`/common-approval/details/${type}/${id}`)
        this.selectedDoc = res.data?.data || res.data?.Data || res.data
      } catch (err) {
        console.error('Fetch doc details failed:', err)
        // Mocking for demo (matching image 2)
        if (id === 1062) {
          this.selectedDoc = {
            id: 1062,
            trans_no: 'PO-1062/25',
            date: '2025-11-20',
            department: 'Production',
            supplier: 'ACI Limited',
            remarks: 'PR-1243/25',
            items: [
              { id: 1, code: 'GI-1001', item_name: 'Ball Pen (Black)', unit: 'Pcs', quantity: 100, stock_qty: 167, rate: 4.5, consump_qty: 115, lp_date: '2025-06-08', lp_qty: 600, lp_rate: 4.5, lp_supplier: 'UNIQUE E...', approved: true },
              { id: 2, code: 'GI-229', item_name: 'Ball Pen (Blue)', unit: 'Pcs', quantity: 200, stock_qty: 40, rate: 4.5, consump_qty: 9, lp_date: '2024-10-10', lp_qty: 200, lp_rate: 4.5, lp_supplier: 'Mee Statio...', approved: true },
              { id: 3, code: 'GI-730', item_name: 'Ball Pen (Red)', unit: 'Pcs', quantity: 300, stock_qty: 400, rate: 4.5, consump_qty: 0, lp_date: '2024-03-14', lp_qty: 120, lp_rate: 4.5, lp_supplier: 'BISMILLA...', approved: true },
              { id: 4, code: 'GI-1878', item_name: 'Ball Pen White', unit: 'Pcs', quantity: 120, stock_qty: 0, rate: 10.0, consump_qty: 0, lp_date: '2019-07-27', lp_qty: 5, lp_rate: 10.0, lp_supplier: 'Agora', approved: true }
            ],
            history: [
              { trans_no: 'PO-1062/25', date: '2025-11-20', comments: 'Initial Draft', user: 'Admin' }
            ],
            attachments: []
          }
        }
      } finally {
        this.loading = false
      }
    },
    async processApproval(payload) {
      this.loading = true
      try {
        const res = await api.post('/common-approval/action', payload)
        const result = normalizeApprovalResult(res)

        if (!result.success) {
          toastr.error(result.message)
          const error = new Error(result.message)
          error.handled = true
          throw error
        }

        toastr.success(result.message)
        this.fetchPendingDocs()
        this.selectedDoc = null
      } catch (err) {
        if (!err.handled) {
          const result = normalizeApprovalResult(err.response)
          toastr.error(result.message)
        }
        throw err
      } finally {
        this.loading = false
      }
    }
  }
})
