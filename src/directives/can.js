import { useAuthStore } from '@/stores/user/auth'

export default {
    mounted(el, binding) {
        updatePermission(el, binding)
    },
    updated(el, binding) {
        updatePermission(el, binding)
    }
}

function updatePermission(el, binding) {
    const authStore = useAuthStore()
    const resource = binding.value // This can be dynamic
    const action = binding.arg || 'readOnly' // e.g. 'add', 'edit', 'delete', 'print'
    
    // Safety check: If resource is undefined or null, we assume we don't block (or block if desired)
    // For general items like dashboard with no specific permission key.
    if (!resource) return;

    if (!authStore.can(resource, action)) {
        el.style.display = 'none'
    } else {
        el.style.display = ''
    }
}
