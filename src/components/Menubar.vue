<template>
  <div class="bg-menu text-white hidden lg:block" v-if="user?.is_first_login == 0">
    <nav
      class="flex flex-wrap space-x-6 text-sm mx-auto container text-white xl:justify-center px-1 justify-start"
    >
      <!-- Single menu items -->
      <RouterLink
        v-for="item in filteredMenuItems"
        :key="item.name"
        :to="item.path"
        v-can="item.permission"
        class="py-2 hover:text-gray-200 transition-colors"
        active-class="active-menu-item"
      >
        {{ item.name }}
      </RouterLink>

      <!-- Group menu with dropdown -->
      <div v-for="group in filteredGroups" :key="group.name" class="relative group">
        <!-- Group header that triggers dropdown -->
        <button
          class="py-2 px-2 font-semibold hover:text-gray-200 transition-colors flex items-center gap-1"
          :class="{ 'text-white': isGroupActive(group) }"
        >
          {{ group.name }}
          <svg
            class="w-4 h-4 transition-transform duration-200 group-hover:rotate-180"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </button>

        <!-- Dropdown content -->
        <div
          class="absolute left-0 top-full mt-1 w-48 bg-white text-gray-800 rounded-md shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 border border-gray-200"
        >
          <div class="py-1">
            <RouterLink
              v-for="child in group.children"
              :key="child.name"
              :to="child.path"
              v-can="child.permission"
              class="block px-4 py-2 text-sm hover:bg-gray-100 transition-colors"
              active-class="active-menu-item"
            >
              {{ child.name }}
            </RouterLink>
          </div>
        </div>
      </div>
    </nav>
  </div>
</template>

<script setup>
import { useAuthStore } from '@/stores/user/auth'
import { useRoute } from 'vue-router'
import { computed } from 'vue'

const auth = useAuthStore()
const route = useRoute()
const user = computed(() => auth.user)

/* ===========================
   MENU CONFIG
=========================== */
const menuItems = [{ name: 'Dashboard', path: '/', permission: 'dashboard' }]

const menuGroups = [
  {
    name: 'User Setup',
    children: [
      { name: 'User List ', path: '/user-lists', permission: 'user-list' },
      { name: 'Permission List', path: '/permissions', permission: 'permission-list' },
      { name: 'Role List & Permission Assign', path: '/roles', permission: 'role-list' },
      {
        name: 'User Assign By Role',
        path: '/assign-user-permission',
        permission: 'assign-user-permission',
      },
      { name: 'Company Group', path: '/company-group-list', permission: 'user-list' },
      { name: 'Company List', path: '/company-lists', permission: 'user-list' },
      { name: 'Department List', path: '/department-lists', permission: 'user-list' },
    ],
  },
  {
    name: 'Inventory Setup',
    children: [
      { name: 'Warehouse Type List', path: '/warehouse-type-lists', permission: 'user-list' },
      { name: 'Warehouse  List', path: '/warehouse-lists', permission: 'user-list' },
      { name: 'Location  List', path: '/location-lists', permission: 'user-list' },
      { name: 'Rack  List', path: '/rack-lists', permission: 'user-list' },
      { name: 'Financial  List', path: '/financial-lists', permission: 'user-list' },
      { name: 'Supplier  List', path: '/supplier-lists', permission: 'user-list' },
      { name: 'Item Group List', path: '/item-group-lists', permission: 'user-list' },
      { name: 'Item Unit List', path: '/item-unit-lists', permission: 'user-list' },
      { name: 'Currency List', path: '/currency-lists', permission: 'user-list' },
      { name: 'Color List', path: '/color-lists', permission: 'user-list' },
      { name: 'Grade List', path: '/grade-lists', permission: 'user-list' },
      { name: 'Model List', path: '/model-lists', permission: 'user-list' },
      { name: 'Item Category List', path: '/item-category-lists', permission: 'user-list' },
      { name: 'Brand List', path: '/brand-lists', permission: 'user-list' },
      { name: 'Origin List', path: '/origin-lists', permission: 'user-list' },
      { name: 'Size List', path: '/size-lists', permission: 'user-list' },
      { name: 'Style List', path: '/style-lists', permission: 'user-list' },
      { name: 'Po Terms Condition List', path: '/po-terms-lists', permission: 'user-list' },
      { name: 'Item List', path: '/item-lists', permission: 'user-list' },
    ],
  },
   {
    name: 'Inventory',
    children: [
      { name: 'Item List', path: '/item-lists', permission: 'user-list' },
    ],
  },
]

/* ===========================
   FILTER BY PERMISSION
=========================== */
const filteredMenuItems = computed(() =>
  menuItems.filter((item) => auth.permissions.includes(item.permission)),
)

const filteredGroups = computed(() =>
  menuGroups
    .map((group) => ({
      ...group,
      children: group.children.filter((child) => auth.permissions.includes(child.permission)),
    }))
    .filter((group) => group.children.length > 0),
)

/* ===========================
   Check if any child in group is active
=========================== */
const isGroupActive = (group) => {
  return group.children.some((child) => route.path.startsWith(child.path))
}
</script>

<style scoped>
.bg-menu {
  background-color: #6ab43e; /* Tailwind's green-400 */
}
.active-menu-item {
  font-weight: bold;
  padding: 0.5rem 1rem;
  background: #056735;
  color: #fff; /* Tailwind's green-400 */
}

.primary {
  color: #6ab43e;
}
.secondary {
  color: #056735;
}
/* Ensure dropdown appears above other content */
.group:hover .group-hover\:visible {
  visibility: visible;
}

.group:hover .group-hover\:opacity-100 {
  opacity: 1;
}
</style>
