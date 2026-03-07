import { defineStore } from 'pinia'

export const useAdjustmentStore = defineStore('adjustment', {
  state: () => ({
    adjustments: [],
    filters: { search: '', status: '' }
  }),
  actions: {
    async fetchAdjustments(page = 1) {
      // Mock Data 
      this.adjustments = [
        { id: 1, adjustment_no: 'ADJ-1001', date: '2025-11-20', type: 'Stock In', remarks: 'Physical count variance', items_count: 5, status: 'Completed' },
      ]
    },
    async fetchAdjustment(id) {
       return {
          id: id,
          adjustment_no: 'ADJ-1001',
          date: '2025-11-20',
          type: 'Stock In',
          status: 'Completed',
          remarks: 'Physical count variance',
          items: [
            { item_name: 'Item A', code: 'A-01', system_qty: 100, physical_qty: 105, adjusted_qty: 5, warehouse_name: 'Main Store', reason: 'Found extra' }
          ]
       }
    },
    async saveAdjustment(payload) {
      return new Promise((resolve) => {
        setTimeout(() => resolve(true), 500)
      })
    }
  }
})
