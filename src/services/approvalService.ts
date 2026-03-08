// src/services/approvalService.ts
import axios from '@/plugins/axios' // adjust import path if needed

export default {
  getWorkflows(params = {}) {
    return axios.get('/api/approval_workflows', { params })
  },
  getWorkflow(id: string) {
    return axios.get(`/api/approval_workflows/${id}`)
  },
  createWorkflow(data: any) {
    return axios.post('/api/approval_workflows', data)
  },
  updateWorkflow(id: string, data: any) {
    return axios.put(`/api/approval_workflows/${id}`, data)
  },
  deleteWorkflow(id: string) {
    return axios.delete(`/api/approval_workflows/${id}`)
  },
  getInbox(params = {}) {
    return axios.get('/api/approval_requests', { params })
  },
  getRequest(id: string) {
    return axios.get(`/api/approval_requests/${id}`)
  },
  performAction(id: string, action: string, payload = {}) {
    return axios.post(`/api/approval_requests/${id}/${action}`, payload)
  },
}
