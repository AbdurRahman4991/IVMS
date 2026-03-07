import { defineStore } from 'pinia'

export const useThemeStore = defineStore('theme', {
  state: () => ({
    tableHeaderBg: localStorage.getItem('tableHeaderBg') || '#f3f4f6',
    tableHeaderColor: localStorage.getItem('tableHeaderColor') || '#374151',
    formHeaderBg: localStorage.getItem('formHeaderBg') || '#c0d5e8',
    tableBodyBg: localStorage.getItem('tableBodyBg') || '#ffffff',
    tableBodyColor: localStorage.getItem('tableBodyColor') || '#374151',
    primaryBtnBg: localStorage.getItem('primaryBtnBg') || '#2563eb',
    dangerBtnBg: localStorage.getItem('dangerBtnBg') || '#ef4444',
    successBtnBg: localStorage.getItem('successBtnBg') || '#10b981',
    warningBtnBg: localStorage.getItem('warningBtnBg') || '#f97316',
    infoBtnBg: localStorage.getItem('infoBtnBg') || '#6366f1',
    menuBg: localStorage.getItem('menuBg') || '#6ab43e',
    menuActiveBg: localStorage.getItem('menuActiveBg') || '#056735',
    menuText: localStorage.getItem('menuText') || '#ffffff',
    submenuBg: localStorage.getItem('submenuBg') || '#ffffff',
    submenuText: localStorage.getItem('submenuText') || '#1f2937',
    submenuHoverBg: localStorage.getItem('submenuHoverBg') || '#f3f4f6',
    primaryBtnColor: localStorage.getItem('primaryBtnColor') || '#ffffff',
    dangerBtnColor: localStorage.getItem('dangerBtnColor') || '#ffffff',
    successBtnColor: localStorage.getItem('successBtnColor') || '#ffffff',
    warningBtnColor: localStorage.getItem('warningBtnColor') || '#ffffff',
    infoBtnColor: localStorage.getItem('infoBtnColor') || '#ffffff'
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
      root.style.setProperty('--table-body-bg', this.tableBodyBg)
      root.style.setProperty('--table-body-color', this.tableBodyColor)
      root.style.setProperty('--form-header-bg', this.formHeaderBg)
      root.style.setProperty('--primary-btn-bg', this.primaryBtnBg)
      root.style.setProperty('--danger-btn-bg', this.dangerBtnBg)
      root.style.setProperty('--success-btn-bg', this.successBtnBg)
      root.style.setProperty('--warning-btn-bg', this.warningBtnBg)
      root.style.setProperty('--info-btn-bg', this.infoBtnBg)
      root.style.setProperty('--menu-bg', this.menuBg)
      root.style.setProperty('--menu-active-bg', this.menuActiveBg)
      root.style.setProperty('--menu-text', this.menuText)
      root.style.setProperty('--submenu-bg', this.submenuBg)
      root.style.setProperty('--submenu-text', this.submenuText)
      root.style.setProperty('--submenu-hover-bg', this.submenuHoverBg)
      root.style.setProperty('--primary-btn-color', this.primaryBtnColor)
      root.style.setProperty('--danger-btn-color', this.dangerBtnColor)
      root.style.setProperty('--success-btn-color', this.successBtnColor)
      root.style.setProperty('--warning-btn-color', this.warningBtnColor)
      root.style.setProperty('--info-btn-color', this.infoBtnColor)
    },
    resetTheme() {
      this.tableHeaderBg = '#f3f4f6'
      this.tableHeaderColor = '#374151'
      this.tableBodyBg = '#ffffff'
      this.tableBodyColor = '#374151'
      this.formHeaderBg = '#c0d5e8'
      this.primaryBtnBg = '#2563eb'
      this.dangerBtnBg = '#ef4444'
      this.successBtnBg = '#10b981'
      this.warningBtnBg = '#f97316'
      this.infoBtnBg = '#6366f1'
      this.menuBg = '#6ab43e'
      this.menuActiveBg = '#056735'
      this.menuText = '#ffffff'
      this.submenuBg = '#ffffff'
      this.submenuText = '#1f2937'
      this.submenuHoverBg = '#f3f4f6'
      this.primaryBtnColor = '#ffffff'
      this.dangerBtnColor = '#ffffff'
      this.successBtnColor = '#ffffff'
      this.warningBtnColor = '#ffffff'
      this.infoBtnColor = '#ffffff'
      
      Object.keys(this.$state).forEach(key => {
        localStorage.removeItem(key)
      })
      this.applyTheme()
    }
  }
})
