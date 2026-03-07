import { defineStore } from 'pinia'

export const useQCReturnStore = defineStore('qcReturn', {
  state: () => ({
    returns: [],
    filters: { search: '', status: '' }
  }),
  actions: {
    async fetchReturns(page = 1) {
      // Mock Data 
      this.returns = [
        { id: 1, return_no: 'QC-RET-1001', date: '2025-11-20', qc_ref: 'QC-953/25', items_count: 3, status: 'Completed' },
      ]
    },
    async fetchReturn(id) {
       return {
          id: id,
          return_no: 'QC-RET-1001',
          date: '2025-11-20',
          qc_ref: 'QC-953/25',
          cost_center_id: 1,
          status: 'Completed',
          remarks: 'Failed secondary inspection',
          items: [
            { item_name: 'Item X', code: 'X-01', returned_qty: 15, reason: 'Failed test', warehouse_name: 'Main Store', batch: 'BT-09' }
          ]
       }
    },
    async saveReturn(payload) {
      return new Promise((resolve) => {
        setTimeout(() => resolve(true), 500)
      })
    }
  }
})
