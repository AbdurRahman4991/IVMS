import { ref } from 'vue'
import api from '@/plugins/axios'

export default function useCrud(endpoint: string) {
  const items = ref([])
  const parents = ref([])
  const loading = ref(false)
  const error = ref<any>(null)

  const fetchAll = async () => {
    loading.value = true
    try {
      const res = await api.get(endpoint)
      items.value = res.data.data ?? res.data
    } catch (err) {
      console.error(`Error fetching ${endpoint}`, err)
    } finally {
      loading.value = false
    }
  }
  const fetchParent = async () => {
    loading.value = true
    try {
      const res = await api.get(endpoint)
      parents.value = res.data.data ?? res.data
    } catch (err) {
      console.error(`Error fetching ${endpoint}`, err)
    } finally {
      loading.value = false
    }
  }

  const createItem = async (data: any) => {
    error.value = null
    try {
      await api.post(endpoint, data)
      await fetchAll()
    } catch (err: any) {
      if (err.response?.status === 422) {
        error.value = err.response.data.errors
      }
      throw err
    }
  }

  const updateItem = async (id: number, data: any) => {
    error.value = null
    try {
      await api.patch(`${endpoint}/${id}`, data)
      await fetchAll()
    } catch (err: any) {
      if (err.response?.status === 422) {
        error.value = err.response.data.errors
      }
      throw err
    }
  }

  const deleteItem = async (id: number) => {
    try {
      await api.delete(`${endpoint}/${id}`)
      await fetchAll()
    } catch (err) {
      console.error('Delete error:', err)
    }
  }

  return { items, loading, error, fetchAll, fetchParent, createItem, updateItem, deleteItem }
}
