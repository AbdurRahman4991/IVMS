import { defineStore } from 'pinia'

export const useThemeStore = defineStore('theme', {
  state: () => ({
    tableHeaderBg: localStorage.getItem('tableHeaderBg') || '#f3f4f6',
    tableHeaderColor: localStorage.getItem('tableHeaderColor') || '#374151',
    formHeaderBg: localStorage.getItem('formHeaderBg') || '#c0d5e8',
    primaryBtnBg: localStorage.getItem('primaryBtnBg') || '#1e40af',
    dangerBtnBg: localStorage.getItem('dangerBtnBg') || '#ef4444'
  }),
  actions: {
    setTheme(key, value) {
      if (this.$state.hasOwnProperty(key)) {
        this.$state[key] = value
        localStorage.setItem(key, value)
        this.applyTheme()
      }
    },
    applyTheme() {
      const root = document.documentElement
      root.style.setProperty('--table-header-bg', this.tableHeaderBg)
      root.style.setProperty('--table-header-color', this.tableHeaderColor)
      root.style.setProperty('--form-header-bg', this.formHeaderBg)
      root.style.setProperty('--primary-btn-bg', this.primaryBtnBg)
      root.style.setProperty('--danger-btn-bg', this.dangerBtnBg)
    },
    resetTheme() {
      this.tableHeaderBg = '#f3f4f6'
      this.tableHeaderColor = '#374151'
      this.formHeaderBg = '#c0d5e8'
      this.primaryBtnBg = '#1e40af'
      this.dangerBtnBg = '#ef4444'
      
      Object.keys(this.$state).forEach(key => {
        localStorage.removeItem(key)
      })
      this.applyTheme()
    }
  }
})
