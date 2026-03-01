// composables/useLoader.js
import { ElLoading } from 'element-plus'
import { ref } from 'vue'

const loadingInstance = ref(null)

export function useLoader() {
    /**
     * Show loader
     * @param {Object} options - Loader options
     * @param {string} options.text - Text to show
     * @param {string} options.background - Overlay background
     * @param {string|HTMLElement} options.spinner - Custom spinner class or HTML
     * @param {boolean} options.fullscreen - Fullscreen loader
     * @param {boolean} options.lock - Lock scroll
     */
    const show = ({
        text = 'Loading...',
        background = 'rgba(0, 0, 0, 0.5)',
        spinner = 'el-icon-loading',
        fullscreen = true,
        lock = true,
    } = {}) => {
        hide() // Close previous if any

        loadingInstance.value = ElLoading.service({
            lock,
            text,
            background,
            spinner,
            fullscreen,
            customClass: 'custom-loader-wrapper',
            body: true,
        })
    }

    const hide = () => {
        loadingInstance.value?.close()
        loadingInstance.value = null
    }

    return { show, hide }
}
