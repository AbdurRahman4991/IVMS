import { useAuthStore } from '@/stores/auth'

export default {
    mounted(el, binding) {
        const auth = useAuthStore()
        const permission = binding.value

        const hasAccess = auth.hasPermission(permission)

        if (!hasAccess) {
            el.parentNode && el.parentNode.removeChild(el)
        }
    }
}
