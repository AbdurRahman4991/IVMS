import { defineStore } from 'pinia'

export const useThemeStore = defineStore('theme', {
  state: () => ({
    tableHeaderBg: localStorage.getItem('tableHeaderBg') || '#f3f4f6',
    tableHeaderColor: localStorage.getItem('tableHeaderColor') || '#374151',
    formHeaderBg: localStorage.getItem('formHeaderBg') || '#c0d5e8',
    tableBodyBg: localStorage.getItem('tableBodyBg') || '#ffffff',
    tableBodyColor: localStorage.getItem('tableBodyColor') || '#374151',
    // Specialized Buttons
    searchBtnBg: localStorage.getItem('searchBtnBg') || '#2563eb',
    searchBtnColor: localStorage.getItem('searchBtnColor') || '#ffffff',
    resetBtnBg: localStorage.getItem('resetBtnBg') || '#f97316',
    resetBtnColor: localStorage.getItem('resetBtnColor') || '#ffffff',
    addBtnBg: localStorage.getItem('addBtnBg') || '#2563eb',
    addBtnColor: localStorage.getItem('addBtnColor') || '#ffffff',
    saveBtnBg: localStorage.getItem('saveBtnBg') || '#10b981',
    saveBtnColor: localStorage.getItem('saveBtnColor') || '#ffffff',
    editBtnBg: localStorage.getItem('editBtnBg') || '#2563eb',
    editBtnColor: localStorage.getItem('editBtnColor') || '#ffffff',
    showBtnBg: localStorage.getItem('showBtnBg') || '#6366f1',
    showBtnColor: localStorage.getItem('showBtnColor') || '#ffffff',
    deleteBtnBg: localStorage.getItem('deleteBtnBg') || '#ef4444',
    deleteBtnColor: localStorage.getItem('deleteBtnColor') || '#ffffff',
    cancelBtnBg: localStorage.getItem('cancelBtnBg') || '#ef4444',
    cancelBtnColor: localStorage.getItem('cancelBtnColor') || '#ffffff',
    listBtnBg: localStorage.getItem('listBtnBg') || '#6366f1',
    listBtnColor: localStorage.getItem('listBtnColor') || '#ffffff',
    // Navigation
    menuBg: localStorage.getItem('menuBg') || '#6ab43e',
    menuActiveBg: localStorage.getItem('menuActiveBg') || '#056735',
    menuText: localStorage.getItem('menuText') || '#ffffff',
    submenuBg: localStorage.getItem('submenuBg') || '#ffffff',
    submenuText: localStorage.getItem('submenuText') || '#1f2937',
    submenuHoverBg: localStorage.getItem('submenuHoverBg') || '#f3f4f6'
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
      root.style.setProperty('--menu-bg', this.menuBg)
      root.style.setProperty('--menu-active-bg', this.menuActiveBg)
      root.style.setProperty('--menu-text', this.menuText)
      root.style.setProperty('--submenu-bg', this.submenuBg)
      root.style.setProperty('--submenu-text', this.submenuText)
      root.style.setProperty('--submenu-hover-bg', this.submenuHoverBg)
      
      // Specialized Buttons
      root.style.setProperty('--search-btn-bg', this.searchBtnBg)
      root.style.setProperty('--search-btn-color', this.searchBtnColor)
      root.style.setProperty('--reset-btn-bg', this.resetBtnBg)
      root.style.setProperty('--reset-btn-color', this.resetBtnColor)
      root.style.setProperty('--add-btn-bg', this.addBtnBg)
      root.style.setProperty('--add-btn-color', this.addBtnColor)
      root.style.setProperty('--save-btn-bg', this.saveBtnBg)
      root.style.setProperty('--save-btn-color', this.saveBtnColor)
      root.style.setProperty('--edit-btn-bg', this.editBtnBg)
      root.style.setProperty('--edit-btn-color', this.editBtnColor)
      root.style.setProperty('--show-btn-bg', this.showBtnBg)
      root.style.setProperty('--show-btn-color', this.showBtnColor)
      root.style.setProperty('--delete-btn-bg', this.deleteBtnBg)
      root.style.setProperty('--delete-btn-color', this.deleteBtnColor)
      root.style.setProperty('--cancel-btn-bg', this.cancelBtnBg)
      root.style.setProperty('--cancel-btn-color', this.cancelBtnColor)
      root.style.setProperty('--list-btn-bg', this.listBtnBg)
      root.style.setProperty('--list-btn-color', this.listBtnColor)
    },
    resetTheme() {
      this.tableHeaderBg = '#f3f4f6'
      this.tableHeaderColor = '#374151'
      this.tableBodyBg = '#ffffff'
      this.tableBodyColor = '#374151'
      this.formHeaderBg = '#c0d5e8'
      this.menuBg = '#6ab43e'
      this.menuActiveBg = '#056735'
      this.menuText = '#ffffff'
      this.submenuBg = '#ffffff'
      this.submenuText = '#1f2937'
      this.submenuHoverBg = '#f3f4f6'
      
      // Reset Specialized Buttons
      this.searchBtnBg = '#2563eb'
      this.searchBtnColor = '#ffffff'
      this.resetBtnBg = '#f97316'
      this.resetBtnColor = '#ffffff'
      this.addBtnBg = '#2563eb'
      this.addBtnColor = '#ffffff'
      this.saveBtnBg = '#10b981'
      this.saveBtnColor = '#ffffff'
      this.editBtnBg = '#2563eb'
      this.editBtnColor = '#ffffff'
      this.showBtnBg = '#6366f1'
      this.showBtnColor = '#ffffff'
      this.deleteBtnBg = '#ef4444'
      this.deleteBtnColor = '#ffffff'
      this.cancelBtnBg = '#ef4444'
      this.cancelBtnColor = '#ffffff'
      this.listBtnBg = '#6366f1'
      this.listBtnColor = '#ffffff'
      
      Object.keys(this.$state).forEach(key => {
        localStorage.removeItem(key)
      })
      this.applyTheme()
    }
  }
})
