import { defineStore } from 'pinia'
import api from '@/plugins/axios' // axios instance (with base URL + token)

export const useSettingsStore = defineStore('settings', {
    state: () => ({
        title: '',
        unit_type: '',
        logo: null,
        logoPreview: null, // base64 or backend full url
    }),

    getters: {
        hasLogo: (state) => !!state.logoPreview,
        isFormValid: (state) => state.title && state.unit_type,
    },

    actions: {
        setTitle(value) {
            this.title = value
        },

        setUnitType(value) {
            this.unit_type = value
        },

        setLogo(file) {
            this.logo = file

            if (file) {
                this.logoPreview = URL.createObjectURL(file) // instant preview
            }
        },

        clearLogo() {
            this.logo = null
            this.logoPreview = null
        },

        async loadSettings() {
            try {
                const { data } = await api.get('/market/settings') // GET API

                this.title = data.title || ''
                this.unit_type = data.unit_type || ''
                this.logoPreview = data.logo_url || null // Backend must return full image URL
            } catch (error) {
                console.error('Failed to load settings', error)
            }
        },

        async updateSettings() {
            try {
                const formData = new FormData()
                formData.append('title', this.title)
                formData.append('unit_type', this.unit_type)

                if (this.logo) {
                    formData.append('logo', this.logo)
                }

                const response = await api.post('/market/settings', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                })

                // Update preview with backend URL
                if (response.data?.data?.logo_url) {
                    this.logoPreview = response.data.data.logo_url
                }

                return response.data
            } catch (error) {
                console.error('Save settings failed:', error)
                throw error
            }
        },

        resetSettings() {
            this.title = ''
            this.unit_type = ''
            this.logo = null
            this.logoPreview = null
        }
    }
})
