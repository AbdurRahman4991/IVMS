<template>
    <div class="min-h-screen flex justify-center items-center bg-gradient-to-br from-indigo-500 to-purple-700">
        <div class="w-full max-w-3xl bg-white dark:bg-gray-900 rounded-2xl shadow-2xl p-8 space-y-6 transition">

            <!-- Header -->
            <div class="flex justify-between items-center">
                <h1 class="text-3xl font-bold text-gray-800 dark:text-gray-100 tracking-wide">Settings</h1>
                <div class="flex gap-2">
                    <el-tag v-if="settingsStore.isFormValid" type="success">Valid</el-tag>
                    <el-tag v-if="isExistingSettings" type="info">Editing</el-tag>
                    <el-tag v-else type="warning">New</el-tag>
                </div>
            </div>

            <!-- Form -->
            <el-form ref="formRef" :model="settingsStore" label-position="top" size="large" class="space-y-4">

                <!-- Title (Editable only on create) -->
                <el-form-item label="Title" required>
                    <el-input v-model="settingsStore.title" placeholder="Enter title" 
                        :disabled="isExistingSettings" clearable maxlength="100"
                        show-word-limit class="rounded-xl">
                        <template #prefix>
                            <el-icon>
                                <Edit />
                            </el-icon>
                        </template>
                    </el-input>
                    <p v-if="isExistingSettings" class="text-xs text-gray-500 mt-1">
                        Title cannot be changed after creation
                    </p>
                </el-form-item>

                <!-- Theme Settings -->
                <el-card shadow="never" class="!rounded-2xl border border-gray-100 mt-6">
                    <template #header>
                        <div class="flex items-center justify-between">
                            <div class="flex items-center gap-2 text-gray-700 font-semibold">
                                <el-icon><Brush /></el-icon>
                                <span>Theme Settings</span>
                            </div>
                            <el-button size="small" type="danger" plain @click="themeStore.resetTheme()">Reset Defaults</el-button>
                        </div>
                    </template>

                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <!-- Table Header Settings -->
                        <div class="space-y-4">
                            <h4 class="text-sm font-bold text-gray-500 uppercase tracking-widest border-b pb-1">Table Header</h4>
                            <div class="flex items-center justify-between">
                                <span class="text-sm text-gray-600">Background Color</span>
                                <el-color-picker v-model="themeStore.tableHeaderBg" @change="(val) => themeStore.setTheme('tableHeaderBg', val)" />
                            </div>
                            <div class="flex items-center justify-between">
                                <span class="text-sm text-gray-600">Text Color</span>
                                <el-color-picker v-model="themeStore.tableHeaderColor" @change="(val) => themeStore.setTheme('tableHeaderColor', val)" />
                            </div>
                        </div>

                        <!-- Table Body Settings -->
                        <div class="space-y-4">
                            <h4 class="text-sm font-bold text-gray-500 uppercase tracking-widest border-b pb-1">Table Body</h4>
                            <div class="flex items-center justify-between">
                                <span class="text-sm text-gray-600">Background Color</span>
                                <el-color-picker v-model="themeStore.tableBodyBg" @change="(val) => themeStore.setTheme('tableBodyBg', val)" />
                            </div>
                            <div class="flex items-center justify-between">
                                <span class="text-sm text-gray-600">Text Color</span>
                                <el-color-picker v-model="themeStore.tableBodyColor" @change="(val) => themeStore.setTheme('tableBodyColor', val)" />
                            </div>
                        </div>

                        <!-- Form & General Settings -->
                        <div class="space-y-4">
                            <h4 class="text-sm font-bold text-gray-500 uppercase tracking-widest border-b pb-1">Forms</h4>
                            <div class="flex items-center justify-between">
                                <span class="text-sm text-gray-600">Form Header Background</span>
                                <el-color-picker v-model="themeStore.formHeaderBg" @change="(val) => themeStore.setTheme('formHeaderBg', val)" />
                            </div>
                        </div>

                        <!-- Button Settings -->
                        <div class="space-y-4">
                            <h4 class="text-sm font-bold text-gray-500 uppercase tracking-widest border-b pb-1">Global Buttons</h4>
                            <div class="flex items-center justify-between">
                                <span class="text-sm text-gray-600">Primary Color (Save/Update)</span>
                                <el-color-picker v-model="themeStore.primaryBtnBg" @change="(val) => themeStore.setTheme('primaryBtnBg', val)" />
                            </div>
                            <div class="flex items-center justify-between">
                                <span class="text-sm text-gray-600">Danger Color (Cancel/Delete)</span>
                                <el-color-picker v-model="themeStore.dangerBtnBg" @change="(val) => themeStore.setTheme('dangerBtnBg', val)" />
                            </div>
                            <div class="flex items-center justify-between">
                                <span class="text-sm text-gray-600">Success Color (Excel/Add)</span>
                                <el-color-picker v-model="themeStore.successBtnBg" @change="(val) => themeStore.setTheme('successBtnBg', val)" />
                            </div>
                            <div class="flex items-center justify-between">
                                <span class="text-sm text-gray-600">Warning Color (PDF/Status)</span>
                                <el-color-picker v-model="themeStore.warningBtnBg" @change="(val) => themeStore.setTheme('warningBtnBg', val)" />
                            </div>
                            <div class="flex items-center justify-between">
                                <span class="text-sm text-gray-600">Info Color (Back/Filter)</span>
                                <el-color-picker v-model="themeStore.infoBtnBg" @change="(val) => themeStore.setTheme('infoBtnBg', val)" />
                            </div>
                        </div>
                    </div>
                </el-card>

                <!-- Logo Section -->
                <el-form-item label="Logo" class="mt-6">
                    <div class="relative w-full">
                        <!-- Editable upload (only for new settings) -->
                        <el-upload v-if="!isExistingSettings" class="w-full" :auto-upload="false" :show-file-list="false"
                            :on-change="handleLogoChange" accept="image/png,image/jpeg,image/jpg" drag>
                            <div v-if="!settingsStore.logoPreview"
                                class="flex flex-col items-center gap-3 text-gray-500 dark:text-gray-400 hover:scale-[1.02] transition cursor-pointer">
                                <el-icon class="!text-[64px]">
                                    <UploadFilled />
                                </el-icon>
                                <p class="font-medium">Drop logo here or <em class="text-indigo-600">click to
                                        upload</em></p>
                                <p class="text-sm opacity-70">PNG, JPG up to 5MB</p>
                            </div>

                            <div v-else class="flex justify-center py-6">
                                <img :src="settingsStore.logoPreview"
                                    class="max-h-52 max-w-[240px] object-contain rounded-lg shadow-md" />
                            </div>
                        </el-upload>

                        <!-- Read-only logo display (for existing settings) -->
                        <div v-else class="w-full border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6">
                            <div v-if="settingsStore.logoPreview" class="flex justify-center">
                                <img :src="settingsStore.logoPreview"
                                    class="max-h-52 max-w-[240px] object-contain rounded-lg shadow-md" />
                            </div>
                            <div v-else class="text-center text-gray-500 dark:text-gray-400">
                                <el-icon class="!text-[48px] mb-2">
                                    <UploadFilled />
                                </el-icon>
                                <p>No logo uploaded</p>
                            </div>
                            <p class="text-xs text-gray-500 text-center mt-3">
                                Logo cannot be changed after creation
                            </p>
                        </div>

                        <button v-if="settingsStore.logoPreview && !isExistingSettings" type="button" 
                            @click="settingsStore.clearLogo()"
                            class="absolute top-3 right-3 bg-red-600 hover:bg-red-700 text-white rounded-full p-2 shadow">
                            <el-icon>
                                <Delete />
                            </el-icon>
                        </button>
                    </div>
                </el-form-item>

        

                <!-- Action Buttons -->
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
                    <!-- <el-button type="primary" :icon="isExistingSettings ? Edit : Check" @click="handleSave" 
                        :loading="loading" :disabled="!settingsStore.isFormValid" size="large" 
                        class="!h-14 !text-base rounded-lg !w-full">
                        {{ isExistingSettings ? 'Update Settings' : 'Create Settings' }}
                    </el-button> -->

                    <!-- <el-button :icon="RefreshLeft" @click="handleReset" size="large"
                        class="!h-14 !text-base rounded-lg !w-full">
                        Reset
                    </el-button> -->
                </div>
            </el-form>

            <!-- Display Current Values -->
            <div class="mt-6 bg-gray-100 dark:bg-gray-800 rounded-xl p-5 space-y-2">
                <h4 class="font-semibold text-lg text-gray-700 dark:text-gray-100">Current Values:</h4>
                <p class="text-gray-700 dark:text-gray-300"><strong>Title:</strong> {{ settingsStore.title || 'Not set'
                    }}</p>
                <p class="text-gray-700 dark:text-gray-300"><strong>Unit Type:</strong> {{ settingsStore.unit_type ||
                    'Not set' }}
                </p>
                <p class="text-gray-700 dark:text-gray-300"><strong>Logo:</strong> {{ settingsStore.logo?.name || 'Not uploaded' }}
                </p>
            </div>
        </div>
    </div>
</template>


<script setup>
import { ref, computed, onMounted } from 'vue'
import { useSettingsStore } from '@/stores/settingsStore'
import { useThemeStore } from '@/stores/themeStore'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
    Edit,
    UploadFilled,
    Delete,
    Check,
    RefreshLeft,
    Brush
} from '@element-plus/icons-vue'

const themeStore = useThemeStore()
const settingsStore = useSettingsStore()
const loading = ref(false)
const formRef = ref(null)

// Check if settings already exist (you can customize this logic)
const isExistingSettings = computed(() => {
    return settingsStore.settingsId !== null // Assuming your store tracks an ID
})

// Load existing settings on component mount
onMounted(async () => {
    try {
        await settingsStore.loadSettings()
    } catch (error) {
        console.log('No existing settings found, ready to create new')
    }
})

const handleLogoChange = (file) => {
    // Validate file size (5MB)
    const maxSize = 5 * 1024 * 1024
    if (file.size > maxSize) {
        ElMessage.error('File size should not exceed 5MB')
        return
    }

    // Validate file type
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg']
    if (!validTypes.includes(file.raw.type)) {
        ElMessage.error('Only PNG and JPG files are allowed')
        return
    }

    if (file.raw) {
        settingsStore.setLogo(file.raw)
        ElMessage.success('Logo uploaded successfully')
    }
}

const handleSave = async () => {
    if (!settingsStore.title) {
        ElMessage.warning('Please enter a title')
        return
    }

    if (!settingsStore.unit_type) {
        ElMessage.warning('Please select a unit type')
        return
    }

    loading.value = true
    try {
        if (isExistingSettings.value) {
            // Update existing settings
            await settingsStore.updateSettings()
            ElMessage.success({
                message: 'Settings updated successfully!',
                type: 'success',
                duration: 3000
            })
        } else {
            // Create new settings
            await settingsStore.createSettings()
            ElMessage.success({
                message: 'Settings created successfully!',
                type: 'success',
                duration: 3000
            })
        }
    } catch (error) {
        ElMessage.error(isExistingSettings.value ? 'Failed to update settings' : 'Failed to create settings')
        console.error(error)
    } finally {
        loading.value = false
    }
}

const handleReset = () => {
    ElMessageBox.confirm(
        'Are you sure you want to reset all settings?',
        'Warning',
        {
            confirmButtonText: 'Yes',
            cancelButtonText: 'Cancel',
            type: 'warning',
        }
    )
        .then(() => {
            settingsStore.resetSettings()
            ElMessage.info('Settings have been reset')
        })
        .catch(() => {
            // Cancel action
        })
}
</script>

<style scoped>
/* Styles remain the same */
</style>