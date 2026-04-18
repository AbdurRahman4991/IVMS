import { defineStore } from 'pinia'
import api from '../../../plugins/axios'
import toastr from 'toastr'

export const useApprovalStore = defineStore('approvalStore', {
  state: () => ({
    pendingDocs: [],
    selectedDoc: null,
    loading: false,
    filters: {
      type: 'Purchase Order',
      date_from: '',
      date_to: '',
      search: ''
    }
  }),
  actions: {
    async fetchPendingDocs() {
      this.loading = true
      try {
        const res = await api.get('/inventory/approvals/pending', { params: this.filters })
        this.pendingDocs = res.data.data.items || []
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
        const res = await api.get(`/inventory/approvals/details/${id}`)
        this.selectedDoc = res.data.data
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
        await api.post('/inventory/approvals/process', payload)
        toastr.success('Documents processed successfully')
        this.fetchPendingDocs()
        this.selectedDoc = null
      } catch (err) {
        toastr.error('Approval process failed')
        throw err
      } finally {
        this.loading = false
      }
    }
  }
})
