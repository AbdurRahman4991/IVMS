// src/stores/approvalStore.ts
import { defineStore } from 'pinia'
import approvalService from '@/services/approvalService'

export const useApprovalStore = defineStore('approval', {
  state: () => ({
    workflows: [] as any[],
    requests: [] as any[],
    loading: false,
  }),
  actions: {
    async fetchWorkflows() {
      this.loading = true
      const { data } = await approvalService.getWorkflows()
      this.workflows = data
      this.loading = false
    },
    async fetchWorkflow(id: string) {
      this.loading = true
      const { data } = await approvalService.getWorkflow(id)
      this.loading = false
      return data
    },
    async createWorkflow(payload: any) {
      await approvalService.createWorkflow(payload)
      await this.fetchWorkflows()
    },
    async updateWorkflow(id: string, payload: any) {
      await approvalService.updateWorkflow(id, payload)
      await this.fetchWorkflows()
    },
    async deleteWorkflow(id: string) {
      await approvalService.deleteWorkflow(id)
      await this.fetchWorkflows()
    },
    async fetchInbox(params = {}) {
      this.loading = true
      const { data } = await approvalService.getInbox(params)
      this.requests = data
      this.loading = false
    },
    async fetchRequest(id: string) {
      this.loading = true
      const { data } = await approvalService.getRequest(id)
      this.loading = false
      return data
    },
    async actOnRequest(id: string, action: string, payload = {}) {
      await approvalService.performAction(id, action, payload)
      await this.fetchInbox()
    },
  },
})
