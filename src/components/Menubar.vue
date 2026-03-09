<template>
  <!-- Desktop Menu -->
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
            :class="{ 'text-white font-bold underline': isGroupActive(group) }"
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
                d="M5 15l7-7 7 7"
              />
            </svg>
          </button>
     

        <!-- Dropdown content (Level 2) -->
        <div
          class="absolute left-0 top-full mt-1 w-56 bg-white text-gray-800 rounded-md shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 border border-gray-200"
        >
          <div class="py-1">
            <template v-for="child in group.children" :key="child.name">
              <!-- If child has sub-children (Level 3) -->
              <div v-if="child.children" class="relative group/sub">
                
                  <button
                    class="w-full flex justify-between items-center px-4 py-2 text-sm hover:bg-gray-100 transition-colors text-left"
                    :class="{ 'bg-gray-50 font-semibold text-secondary': isPathActive(child) }"
                  >
                    {{ child.name }}
                    <svg
                      class="w-4 h-4 -rotate-90"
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
           

                <!-- Sub-dropdown (Level 3) -->
                <div
                  class="absolute left-full top-0 ml-0 w-56 bg-white border border-gray-200 rounded-md shadow-xl opacity-0 invisible group-hover/sub:opacity-100 group-hover/sub:visible transition-all duration-200"
                >
                  <div class="py-1">
                    <RouterLink
                      v-for="sub in child.children"
                      :key="sub.name"
                      :to="sub.path"
                      class="block px-4 py-2 text-sm hover:bg-gray-100 transition-colors"
                      active-class="active-menu-item"
                    >
                      {{ sub.name }}
                    </RouterLink>
                  </div>
                </div>
              </div>

              <!-- Standard Link (Level 2) -->
              <RouterLink
                v-else
                :to="child.path"
                class="block px-4 py-2 text-sm hover:bg-gray-100 transition-colors"
                active-class="active-menu-item"
              >
                {{ child.name }}
              </RouterLink>
            </template>
          </div>
        </div>
      </div>
    </nav>
  </div>

  <!-- Mobile Drawer Menu -->
  <el-drawer
    v-model="isMobileMenuOpen"
    direction="ltr"
    size="80%"
    :with-header="false"
    class="mobile-menu-drawer"
  >
    <div class="flex flex-col h-full bg-white text-gray-800" v-if="user?.is_first_login == 0">
      <div class="p-4 border-b flex justify-between items-center bg-gray-50">
        <h2 class="text-lg font-bold text-primary">Menu</h2>
        <button @click="isMobileMenuOpen = false" class="text-gray-500 hover:text-gray-800">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div class="flex-1 overflow-y-auto w-full">
        <el-menu
          class="mobile-el-menu pb-10"
          :default-active="route.path"
          @select="handleMobileSelect"
          :unique-opened="true"
        >
          <!-- Single Mobile Items -->
          <el-menu-item
            v-for="item in filteredMenuItems"
            :key="item.name"
            :index="item.path"
            v-can="item.permission"
          >
            {{ item.name }}
          </el-menu-item>

          <!-- Group Mobile Items -->
          <el-sub-menu
             v-for="group in filteredGroups"
             :key="group.name"
             :index="group.name"
          >
            <template #title>
              <span class="font-semibold">{{ group.name }}</span>
            </template>

            <template v-for="child in group.children" :key="child.name">
              <!-- Level 3 submenu -->
              <el-sub-menu v-if="child.children" :index="child.name">
                <template #title>
                  <span>{{ child.name }}</span>
                </template>
                <el-menu-item
                  v-for="sub in child.children"
                  :key="sub.name"
                  :index="sub.path"
                >
                  {{ sub.name }}
                </el-menu-item>
              </el-sub-menu>

              <!-- Level 2 item -->
              <el-menu-item v-else :index="child.path">
                {{ child.name }}
              </el-menu-item>
            </template>
          </el-sub-menu>
        </el-menu>
      </div>
    </div>
  </el-drawer>
</template>

<script setup>
import { useAuthStore } from '@/stores/user/auth'
import { useRouter, useRoute } from 'vue-router'
import { computed, ref } from 'vue'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()
const user = computed(() => auth.user)

// Mobile Menu State
const isMobileMenuOpen = ref(false)

const openMobileMenu = () => {
  isMobileMenuOpen.value = true
}

const handleMobileSelect = (index) => {
  if (index) {
    router.push(index)
    isMobileMenuOpen.value = false
  }
}

// Expose method to parent App.vue
defineExpose({
  openMobileMenu
})

/* ===========================
   MENU CONFIG
=========================== */
const menuItems = [
  { name: 'Dashboard', path: '/', permission: 'dashboard' },
  { name: 'Settings', path: '/theme-settings', permission: 'dashboard' }
]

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
      { name: 'User-Company Mapping', path: '/user-company-mapping', permission: 'user-list' },
      { name: 'Department-Company Mapping', path: '/department-company-mapping', permission: 'user-list' },
      { name: 'Approval Setup', path: '/approval-setup/workflows', permission: 'user-list' },
    ],
  },
 
  {
    name: 'Inventory Setup',
    children: [
      {
        name: 'Warehouse',
        children: [
          { name: 'Warehouse Type List', path: '/warehouse-type-lists', permission: 'user-list' },
          { name: 'Warehouse  List', path: '/warehouse-lists', permission: 'user-list' },
        ],
      },
      {
        name: 'Item Setup',
        children: [
          { name: 'Location  List', path: '/location-lists', permission: 'user-list' },
          { name: 'Rack  List', path: '/rack-lists', permission: 'user-list' },
          { name: 'Financial  List', path: '/financial-lists', permission: 'user-list' },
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
          { name: 'Terms & Condition', path: '/term-condition-lists', permission: 'user-list' },
        ],
      },
      { name: 'Supplier  List', path: '/supplier-lists', permission: 'user-list' },
      { name: 'Item List', path: '/item-lists', permission: 'user-list' },
    ],
  },
  {
    name: 'Inventory',
    children: [
      { name: 'Procurement Summary', path: '/procurement-summary', permission: 'user-list' },
      {
        name: 'Purchase Requisition',
        path: '/purchase-requisition-lists',
        permission: 'user-list',
      },
      {
        name: 'Purchase Order',
        path: '/purchase-order-lists',
        permission: 'user-list',
      },
      { name: 'Material Received(MRR)', path: '/material-received-lists', permission: 'user-list' },
      { name: 'MRR Return', path: '/material-received-return-lists', permission: 'user-list' },
      { name: 'Quality Certificate(QC)', path: '/quality-certificate-lists', permission: 'user-list' },
      { name: 'QC Return', path: '/quality-certificate-return-lists', permission: 'user-list' },
      { name: 'Store Requisition(SR)', path: '/store-requisition-lists', permission: 'user-list' },
      { name: 'Issue Requisition(IR)', path: '/issue-requisition-lists', permission: 'user-list' },
      { name: 'Issue Return', path: '/issue-return-lists', permission: 'user-list' },
      { name: 'Adjustment', path: '/adjustment-lists', permission: 'user-list' },
      { name: 'Document Approval', path: '/document-approvals', permission: 'user-list' },
    ],
  },
]

/* ===========================
   FILTER BY PERMISSION (Recursive)
=========================== */
const filterMenu = (items) => {
  return items
    .map((item) => {
      if (item.children) {
        const filteredChildren = filterMenu(item.children)
        if (filteredChildren.length > 0) {
          return { ...item, children: filteredChildren }
        }
        return null
      }
      return auth.permissions.includes(item.permission) ? item : null
    })
    .filter(Boolean)
}

const filteredMenuItems = computed(() =>
  menuItems.filter((item) => auth.permissions.includes(item.permission)),
)

const filteredGroups = computed(() => filterMenu(menuGroups))

/* ===========================
   Check if any child in group is active (Recursive)
=========================== */
const isPathActive = (item) => {
  if (item.path && route.path.startsWith(item.path)) return true
  if (item.children) {
    return item.children.some((child) => isPathActive(child))
  }
  return false
}

const isGroupActive = (group) => {
  return isPathActive(group)
}
</script>

<style scoped>
.bg-menu {
  background-color: var(--menu-bg);
  color: var(--menu-text);
}
.active-menu-item {
  font-weight: bold;
  padding: 0.5rem 1rem;
  background-color: var(--menu-active-bg) !important;
  color: var(--menu-text) !important;
}

.primary {
  color: var(--menu-bg);
}
.secondary {
  color: var(--menu-active-bg);
}

/* Dropdown specific styles */
.group .absolute {
  background-color: var(--submenu-bg);
  color: var(--submenu-text);
}

.group .absolute .hover\:bg-gray-100:hover {
  background-color: var(--submenu-hover-bg) !important;
}

.group .absolute .active-menu-item {
  background-color: var(--submenu-hover-bg) !important;
  color: var(--menu-active-bg) !important;
}

/* Ensure child menus also follow sub-menu bg */
.group\/sub .absolute {
  background-color: var(--submenu-bg);
}

/* Transition for rotation */
.group-hover\:rotate-180 {
  transform: rotate(180deg);
}

/* Mobile Menu Overrides */
:deep(.mobile-menu-drawer .el-drawer__body) {
  padding: 0 !important;
}

:deep(.mobile-el-menu) {
  border-right: none;
}
:deep(.mobile-el-menu .el-menu-item) {
  font-size: 14px;
}
:deep(.mobile-el-menu .el-sub-menu__title) {
  font-size: 14px;
}
:deep(.mobile-el-menu .el-menu-item.is-active) {
  background-color: var(--menu-active-bg) !important;
  color: var(--menu-text) !important;
  font-weight: bold;
}
</style>
