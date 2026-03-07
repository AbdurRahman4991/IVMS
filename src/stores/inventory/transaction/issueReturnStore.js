import { defineStore } from 'pinia'

export const useIssueReturnStore = defineStore('issueReturn', {
  state: () => ({
    returns: [],
    filters: { search: '', status: '' }
  }),
  actions: {
    async fetchReturns(page = 1) {
      // Mock Data 
      this.returns = [
        { id: 1, return_no: 'IR-RET-1001', date: '2025-11-20', ir_ref: 'IS-1857/25', department_name: 'Admin', items_count: 2, status: 'Completed' },
      ]
    },
    async fetchReturn(id) {
       return {
          id: id,
          return_no: 'IR-RET-1001',
          date: '2025-11-20',
          ir_ref: 'IS-1857/25',
          department_id: 1,
          status: 'Completed',
          remarks: 'Excess materials returned',
          items: [
            { item_name: 'Ball Pen (Blue)', code: 'GI-229', returned_qty: 5, warehouse_name: 'Admin Store', reason: 'Not Needed' }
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
