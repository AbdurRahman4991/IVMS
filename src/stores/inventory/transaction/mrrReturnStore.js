import { defineStore } from 'pinia'
import api from '@/plugins/axios'

export const useMRRReturnStore = defineStore('mrrReturn', {
  state: () => ({
    returns: [],
    filters: { search: '', status: '' }
  }),
  actions: {
    async fetchReturns(page = 1) {
      // Mock Data 
      this.returns = [
        { id: 1, return_no: 'MRR-RET-1001', date: '2025-11-20', mrr_ref: 'MR-1043/25', supplier_name: 'ACI Limited', items_count: 2, status: 'Completed' },
      ]
    },
    async fetchReturn(id) {
       return {
          id: id,
          return_no: 'MRR-RET-1001',
          date: '2025-11-20',
          mrr_ref: 'MR-1043/25',
          supplier_id: 1,
          contact_person: 'John Doe',
          status: 'Completed',
          remarks: 'Faulty items',
          items: [
            { item_name: 'Item A', code: 'A-01', returned_qty: 5, unit_price: 100, reason: 'Damaged', warehouse_name: 'Main Store', department_name: 'Admin' }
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
