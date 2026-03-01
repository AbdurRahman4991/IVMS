<template>
  <!-- Navbar -->
  <header class="bg-white text-white h-12 fixed top-0 inset-x-0 z-50">
    <div class="container mx-auto flex justify-between items-center py-1 px-4">
      <h1 class="text-lg lg:text-xl font-bold tracking-wide">
        <img class="py-0 h-10" :src="img" alt="logo" />
      </h1>

      <!-- User Dropdown -->
      <div v-if="auth.token" class="relative hidden md:block" ref="dropdownRef">
        <button
          @click="toggleDropdown"
          class="flex items-center gap-1 bg-primary hover:bg-secondary px-3 py-2 rounded text-sm font-medium transition"
        >
          <span>{{ auth.user?.name || 'User' }}</span>
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </button>

        <transition name="fade">
          <div
            v-if="open"
            class="absolute right-0 mt-2 w-48 bg-white text-gray-800 rounded shadow-lg z-50 border"
          >
            <div class="px-4 py-2 font-semibold border-b">{{ auth.user?.name || 'User' }}</div>
            <ul class="text-sm" v-if="auth.user.is_first_login == 0">
              <li v-can="'profile-view'">
                <RouterLink
                  to="/profile"
                  class="flex items-center px-4 py-2 hover:bg-gray-100"
                  @click="toggleDropdown"
                >
                  <svg
                    class="w-5 h-5 mr-2 text-gray-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="1.5"
                      d="M15.75 6a3.75 3.75 0 1 1-7.5 0A3.75 3.75 0 0 1 15.75 6ZM4.5 20.12a7.5 7.5 0 0 1 15 0 17.93 17.93 0 0 1-7.5 1.63 17.93 17.93 0 0 1-7.5-1.63Z"
                    />
                  </svg>
                  Profile
                </RouterLink>
              </li>
              <li>
                <button
                  @click="logout"
                  class="flex items-center w-full px-4 py-2 hover:bg-gray-100"
                >
                  <svg
                    class="w-5 h-5 mr-2 text-gray-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="1.5"
                      d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6A2.25 2.25 0 0 0 5.25 5.25v13.5A2.25 2.25 0 0 0 7.5 21h6A2.25 2.25 0 0 0 15.75 18.75V15m3 0 3-3m0 0-3-3m3 3H9"
                    />
                  </svg>
                  Logout
                </button>
              </li>
            </ul>
            <ul v-else>
              <li>
                <button
                  @click="logout"
                  class="flex items-center w-full px-4 py-2 hover:bg-gray-100"
                >
                  <svg
                    class="w-5 h-5 mr-2 text-gray-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="1.5"
                      d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6A2.25 2.25 0 0 0 5.25 5.25v13.5A2.25 2.25 0 0 0 7.5 21h6A2.25 2.25 0 0 0 15.75 18.75V15m3 0 3-3m0 0-3-3m3 3H9"
                    />
                  </svg>
                  Logout
                </button>
              </li>
            </ul>
          </div>
        </transition>
      </div>
      <!-- <pre>{{ auth.permissions }}</pre> -->
      <!-- User Dropdown Mobile-->
      <div v-if="auth.token" class="relative lg:hidden" ref="dropdownRefMob">
        <button
          @click="toggleDropdownMob"
          class="flex items-center gap-1 py-2 rounded text-sm font-medium transition"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke-width="1.5"
            stroke="currentColor"
            class="size-6"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M12 6.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5ZM12 12.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5ZM12 18.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5Z"
            />
          </svg>
        </button>

        <transition name="fade">
          <div
            v-if="openMob"
            class="absolute right-0 mt-2 w-48 bg-white text-gray-800 rounded shadow-lg z-50 border"
          >
            <div class="px-4 py-2 font-semibold border-b">{{ auth.user?.name || 'User' }}</div>
            <ul class="text-sm" v-show="isMenuOpen" v-if="auth.user.is_first_login == 0">
              <li v-can="'profile-view'">
                <RouterLink to="#" class="flex items-center px-4 py-2 hover:bg-gray-100">
                  <svg
                    class="w-5 h-5 mr-2 text-gray-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="1.5"
                      d="M15.75 6a3.75 3.75 0 1 1-7.5 0A3.75 3.75 0 0 1 15.75 6ZM4.5 20.12a7.5 7.5 0 0 1 15 0 17.93 17.93 0 0 1-7.5 1.63 17.93 17.93 0 0 1-7.5-1.63Z"
                    />
                  </svg>
                  Profile
                </RouterLink>
              </li>

              <li v-can="'territory-mapp-list'">
                <RouterLink
                  to="/geo-settings"
                  class="flex items-center px-4 py-2 hover:bg-gray-100"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke-width="1.5"
                    stroke="currentColor"
                    class="w-5 h-5 mr-2 text-gray-500"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M4.5 12a7.5 7.5 0 0 0 15 0m-15 0a7.5 7.5 0 1 1 15 0m-15 0H3m16.5 0H21m-1.5 0H12m-8.457 3.077 1.41-.513m14.095-5.13 1.41-.513M5.106 17.785l1.15-.964m11.49-9.642 1.149-.964M7.501 19.795l.75-1.3m7.5-12.99.75-1.3m-6.063 16.658.26-1.477m2.605-14.772.26-1.477m0 17.726-.26-1.477M10.698 4.614l-.26-1.477M16.5 19.794l-.75-1.299M7.5 4.205 12 12m6.894 5.785-1.149-.964M6.256 7.178l-1.15-.964m15.352 8.864-1.41-.513M4.954 9.435l-1.41-.514M12.002 12l-3.75 6.495"
                    />
                  </svg>
                  Geo Config
                </RouterLink>
              </li>
              <li v-can="'territory-tree-list'">
                <RouterLink
                  to="/geo-territoy-tree"
                  class="flex items-center px-4 py-2 hover:bg-gray-100"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke-width="1.5"
                    stroke="currentColor"
                    class="w-5 h-5 mr-2 text-gray-500"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M4.5 12a7.5 7.5 0 0 0 15 0m-15 0a7.5 7.5 0 1 1 15 0m-15 0H3m16.5 0H21m-1.5 0H12m-8.457 3.077 1.41-.513m14.095-5.13 1.41-.513M5.106 17.785l1.15-.964m11.49-9.642 1.149-.964M7.501 19.795l.75-1.3m7.5-12.99.75-1.3m-6.063 16.658.26-1.477m2.605-14.772.26-1.477m0 17.726-.26-1.477M10.698 4.614l-.26-1.477M16.5 19.794l-.75-1.299M7.5 4.205 12 12m6.894 5.785-1.149-.964M6.256 7.178l-1.15-.964m15.352 8.864-1.41-.513M4.954 9.435l-1.41-.514M12.002 12l-3.75 6.495"
                    />
                  </svg>
                  Geo Territory Tree
                </RouterLink>
              </li>
              <li v-can="'dealer-group-list'">
                <RouterLink to="/ocrg" class="flex items-center px-4 py-2 hover:bg-gray-100">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke-width="1.5"
                    stroke="currentColor"
                    class="w-5 h-5 mr-2 text-gray-500"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0ZM3.75 12h.007v.008H3.75V12Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm-.375 5.25h.007v.008H3.75v-.008Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"
                    />
                  </svg>
                  Dealer Group
                </RouterLink>
              </li>

              <li v-can="'dealer-list'">
                <RouterLink to="/ocrd" class="flex items-center px-4 py-2 hover:bg-gray-100">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke-width="1.5"
                    stroke="currentColor"
                    class="w-5 h-5 mr-2 text-gray-500"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0ZM3.75 12h.007v.008H3.75V12Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm-.375 5.25h.007v.008H3.75v-.008Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"
                    />
                  </svg>
                  Dealer
                </RouterLink>
              </li>

              <li v-can="'brand-list'">
                <RouterLink to="/brand" class="flex items-center px-4 py-2 hover:bg-gray-100">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke-width="1.5"
                    stroke="currentColor"
                    class="w-5 h-5 mr-2 text-gray-500"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M3.75 7.5v9a2.25 2.25 0 002.25 2.25h12a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-12A2.25 2.25 0 003.75 7.5zm0 0l7.5 4.5L18.75 7.5"
                    />
                  </svg>
                  Brand
                </RouterLink>
              </li>
              <li v-can="'retailer-list'">
                <RouterLink to="/retailers" class="flex items-center px-4 py-2 hover:bg-gray-100">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke-width="1.5"
                    stroke="currentColor"
                    class="w-5 h-5 mr-2 text-gray-500"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M3 9.75V19.5a1.5 1.5 0 001.5 1.5h15a1.5 1.5 0 001.5-1.5V9.75m-18 0l2.122-5.303A1.5 1.5 0 019.014 3h5.972a1.5 1.5 0 011.392 1.447L18.5 9.75m-15.5 0h15.5"
                    />
                  </svg>
                  Retailer
                </RouterLink>
              </li>

              <li v-can="'oter-list'">
                <RouterLink to="/oters" class="flex items-center px-4 py-2 hover:bg-gray-100">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke-width="1.5"
                    stroke="currentColor"
                    class="w-5 h-5 mr-2 text-gray-500"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M3.75 7.5v9a2.25 2.25 0 002.25 2.25h12a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-12A2.25 2.25 0 003.75 7.5zm0 0l7.5 4.5L18.75 7.5"
                    />
                  </svg>
                  Territory
                </RouterLink>
              </li>

              <li v-can="'territory-level-list'">
                <RouterLink
                  to="/territory-level"
                  class="flex items-center px-4 py-2 hover:bg-gray-100"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke-width="1.5"
                    stroke="currentColor"
                    class="w-5 h-5 mr-2 text-gray-500"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0ZM3.75 12h.007v.008H3.75V12Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm-.375 5.25h.007v.008H3.75v-.008Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"
                    />
                  </svg>
                  Territory Level
                </RouterLink>
              </li>
              <li v-can="'setting'">
                <RouterLink to="/settings" class="flex items-center px-4 py-2 hover:bg-gray-100">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke-width="1.5"
                    stroke="currentColor"
                    class="w-5 h-5 mr-2 text-gray-500"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0ZM3.75 12h.007v.008H3.75V12Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm-.375 5.25h.007v.008H3.75v-.008Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"
                    />
                  </svg>
                  Setting
                </RouterLink>
              </li>
              <li v-can="'permission-list'">
                <RouterLink to="/permissions" class="flex items-center px-4 py-2 hover:bg-gray-100">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke-width="1.5"
                    stroke="currentColor"
                    class="w-5 h-5 mr-2 text-gray-500"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0ZM3.75 12h.007v.008H3.75V12Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm-.375 5.25h.007v.008H3.75v-.008Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"
                    />
                  </svg>
                  Permission List
                </RouterLink>
              </li>
              <li v-can="'role-list'">
                <RouterLink to="/roles" class="flex items-center px-4 py-2 hover:bg-gray-100">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke-width="1.5"
                    stroke="currentColor"
                    class="w-5 h-5 mr-2 text-gray-500"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0ZM3.75 12h.007v.008H3.75V12Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm-.375 5.25h.007v.008H3.75v-.008Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"
                    />
                  </svg>
                  Role List
                </RouterLink>
              </li>
              <li v-can="'assign-user-permission'">
                <RouterLink
                  to="/assign-user-permission"
                  class="flex items-center px-4 py-2 hover:bg-gray-100"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke-width="1.5"
                    stroke="currentColor"
                    class="w-5 h-5 mr-2 text-gray-500"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0ZM3.75 12h.007v.008H3.75V12Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm-.375 5.25h.007v.008H3.75v-.008Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"
                    />
                  </svg>
                  Role Assign
                </RouterLink>
              </li>
              <li>
                <button
                  @click="logout"
                  class="flex items-center w-full px-4 py-2 hover:bg-gray-100"
                >
                  <svg
                    class="w-5 h-5 mr-2 text-gray-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="1.5"
                      d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6A2.25 2.25 0 0 0 5.25 5.25v13.5A2.25 2.25 0 0 0 7.5 21h6A2.25 2.25 0 0 0 15.75 18.75V15m3 0 3-3m0 0-3-3m3 3H9"
                    />
                  </svg>
                  Logout
                </button>
              </li>
            </ul>
            <ul v-if="auth.user.is_first_login == 1">
              <li>
                <button
                  @click="logout"
                  class="flex items-center w-full px-4 py-2 hover:bg-gray-100"
                >
                  <svg
                    class="w-5 h-5 mr-2 text-gray-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="1.5"
                      d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6A2.25 2.25 0 0 0 5.25 5.25v13.5A2.25 2.25 0 0 0 7.5 21h6A2.25 2.25 0 0 0 15.75 18.75V15m3 0 3-3m0 0-3-3m3 3H9"
                    />
                  </svg>
                  Logout
                </button>
              </li>
            </ul>
          </div>
        </transition>
      </div>
    </div>

    <!-- Menubar -->
    <Menubar v-if="auth.token" />
  </header>

  <!-- Main Content -->
  <main class="mt-16" v-if="auth.token">
    <SplashScreen v-if="showSplash" @loaded="onSplashComplete" />
    <router-view />
  </main>

  <!-- Login Page -->
  <Login v-else />

  <!-- Mobile Bottom Navigation -->
  <div v-if="auth.token" class="lg:hidden">
    <div
      class="fixed bottom-0 left-0 right-0 z-40 border-t border-gray-200 bg-gray-300 border rounded-full"
    >
      <div class="grid grid-cols-5 h-12">
        <button
          @click="navigateTo('/market-share-create')"
          class="flex flex-col items-center justify-center p-2 hover:bg-gray-50 transition-colors"
          :class="{ 'text-primary': $route.path === '/' }"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke-width="1.5"
            stroke="currentColor"
            class="size-6"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M12 9v6m3-3H9m12 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
            />
          </svg>
          <span class="text-xs mt-1 sr-only">Add New</span>
        </button>

        <button
          @click="navigateTo('/sale-quantity')"
          class="flex flex-col items-center justify-center p-2 hover:bg-gray-50 transition-colors"
          :class="{ 'text-primary': $route.path === '/sale-quantity' }"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke-width="1.5"
            stroke="currentColor"
            class="size-6"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M6 13.5V3.75m0 9.75a1.5 1.5 0 0 1 0 3m0-3a1.5 1.5 0 0 0 0 3m0 3.75V16.5m12-3V3.75m0 9.75a1.5 1.5 0 0 1 0 3m0-3a1.5 1.5 0 0 0 0 3m0 3.75V16.5m-6-9V3.75m0 3.75a1.5 1.5 0 0 1 0 3m0-3a1.5 1.5 0 0 0 0 3m0 9.75V10.5"
            />
          </svg>
          <span class="text-xs mt-1 sr-only">Reports</span>
        </button>

        <div class="flex items-center justify-center">
          <button
            @click="navigateTo('/dashboard')"
            class="flex items-center justify-center w-12 h-12 bg-primary rounded-full hover:bg-primary transition-colors -mt-6 shadow-lg"
          >
            <svg
              class="w-5 h-5 mb-1 text-white group-hover:text-primary"
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                d="m19.707 9.293-2-2-7-7a1 1 0 0 0-1.414 0l-7 7-2 2a1 1 0 0 0 1.414 1.414L2 10.414V18a2 2 0 0 0 2 2h3a1 1 0 0 0 1-1v-4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v4a1 1 0 0 0 1 1h3a2 2 0 0 0 2-2v-7.586l.293.293a1 1 0 0 0 1.414-1.414Z"
              />
            </svg>
            <span class="sr-only">Home</span>
          </button>
        </div>

        <button
          @click="navigateTo('/market-share')"
          class="flex flex-col items-center justify-center p-2 hover:bg-gray-50 transition-colors"
          :class="{ 'text-primary': $route.path === '/market-share' }"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke-width="1.5"
            stroke="currentColor"
            class="size-6"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25M9 16.5v.75m3-3v3M15 12v5.25m-4.5-15H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
            />
          </svg>
          <span class="sr-only">Market Share</span>
        </button>

        <button
          @click="toggleMobileMenu"
          class="flex flex-col items-center justify-center p-2 hover:bg-gray-50 transition-colors"
          :class="{ 'text-primary': mobileMenuOpen }"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke-width="1.5"
            stroke="currentColor"
            class="w-6 h-6"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
            />
          </svg>
          <span class="text-xs mt-1 sr-only">Menu</span>
        </button>
      </div>
    </div>

    <!-- Right Navigation Drawer -->
    <transition name="slide-right">
      <div
        v-if="mobileMenuOpen"
        class="fixed inset-0 z-50 bg-black bg-opacity-50"
        @click="mobileMenuOpen = false"
      >
        <div class="absolute top-0 right-0 h-full w-64 bg-white shadow-xl" @click.stop>
          <!-- Drawer Header -->
          <div class="flex items-center justify-between px-2 h-12 border-b bg-primary text-white">
            <h2 class="text-lg py-3 font-semibold">Menu</h2>
            <button
              @click="mobileMenuOpen = false"
              class="p-1 rounded-full hover:bg-primary transition-colors"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <!-- User Info -->
          <div class="p-4 border-b bg-blue-50">
            <div class="flex items-center space-x-3">
              <div
                class="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-semibold"
              >
                {{ auth.user?.name?.charAt(0) || 'U' }}
              </div>
              <div>
                <p class="font-medium text-gray-900">{{ auth.user?.name || 'User' }}</p>
                <p class="text-sm text-gray-600">{{ auth.user?.email || 'user@example.com' }}</p>
              </div>
            </div>
          </div>

          <!-- Navigation Items -->
          <div class="overflow-y-auto h-full pb-20">
            <nav class="p-2">
              <div class="space-y-1">
                <a
                  v-for="item in filterMobileMenuItems"
                  :key="item.name"
                  @click="navigateTo(item.path)"
                  v-can="item.permission"
                  class="flex items-center px-4 py-3 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                  :class="{
                    'bg-blue-100 text-primary border-r-4 border-primary': $route.path === item.path,
                  }"
                >
                  <component :is="item.icon" class="w-5 h-5 mr-3" />
                  <span class="font-medium">{{ item.name }}</span>
                </a>
              </div>

              <!-- Divider -->
              <div class="my-4 border-t"></div>

              <!-- Additional Actions -->
              <div class="space-y-1">
                <a
                  @click="logout"
                  class="flex items-center px-4 py-3 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer text-red-600"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    class="w-5 h-5 mr-3"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                    />
                  </svg>
                  <span class="font-medium">Logout</span>
                </a>
              </div>
            </nav>
          </div>
        </div>
      </div>
    </transition>
  </div>

  <!-- Footer -->
  <footer
    v-if="auth.token"
    class="fixed bottom-0 inset-x-0 text-center text-xs text-gray-600 py-4 bg-gray-100 border-t hidden md:block"
  >
    {{ currentYear }} © Design & Developed by
    <a href="#" class="text-green hover:underline">AMAN GROUP LTD.</a>
  </footer>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import Menubar from './components/Menubar.vue'
import Login from './components/Login.vue'
import { useAuthStore } from '@/stores/auth'
import img from '../src/assets/logo.jpg'
import SplashScreen from './components/SplashScreen.vue'

const showSplash = ref(true)

const onSplashComplete = () => {
  showSplash.value = false
  console.log('Splash screen completed!')
}
const isSidebarOpen = ref(false)
const router = useRouter()
const currentYear = new Date().getFullYear()
const auth = useAuthStore()

const open = ref(false)
const openMob = ref(false)
const mobileMenuOpen = ref(false)
const dropdownRef = ref(null)

function toggleSidebar() {
  isSidebarOpen.value = !isSidebarOpen.value
}

// Hide sidebar when a link is clicked
function hideSidebar() {
  isSidebarOpen.value = false
}
// Mobile menu items
const mobileMenuItems = [
  { name: 'Dashboard', path: '/dashboard', icon: 'HomeIcon', permission: 'dashboard-view' },
  { name: 'Retailer list', path: '/retailers', icon: 'CubeIcon', permission: 'retailer-list' },
  { name: 'User List', path: '/user-lists', icon: 'CubeIcon', permission: 'user-list' },
]
// ✅ Live filtered menu items
const filterMobileMenuItems = computed(() => {
  return mobileMenuItems.filter((item) => auth.permissions.includes(item.permission))
})

const toggleDropdown = () => {
  open.value = !open.value
}
const toggleDropdownMob = () => {
  openMob.value = !openMob.value
}

const toggleMobileMenu = () => {
  mobileMenuOpen.value = !mobileMenuOpen.value
}

const navigateTo = (path) => {
  router.push(path)
  mobileMenuOpen.value = false
  open.value = false
  openMob.value = false
}

// --- ADD THIS FUNCTION ---
const closeDropdowns = () => {
  open.value = false
  openMob.value = false
}
const showQuickActionMenu = () => {
  // Implement quick action menu logic here
  alert('Quick actions menu would open here')
}

const handleClickOutside = (event) => {
  if (dropdownRef.value && !dropdownRef.value.contains(event.target)) {
    open.value = false
  }
}

onMounted(async () => {
  // await auth.initialize()
  document.title = 'Dashboard - Aman Group Ltd.'
  document.addEventListener('click', handleClickOutside)

  // await auth.initialize()
  document.title = 'Dashboard - Aman Group Ltd.'
  document.addEventListener('click', handleClickOutside)
  // if (auth.isAuthenticated) {
  //   await auth.fetchPermissions()
  // }
})

onBeforeUnmount(async () => {
  document.removeEventListener('click', handleClickOutside)
})

const logout = () => {
  auth.logout()
  mobileMenuOpen.value = false
}

// Simple icon components
const HomeIcon = {
  template:
    '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" /></svg>',
}
const ChartBarIcon = {
  template:
    '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" /></svg>',
}
const CubeIcon = {
  template:
    '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9" /></svg>',
}
const UsersIcon = {
  template:
    '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" /></svg>',
}
const CogIcon = {
  template:
    '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" /></svg>',
}
const UserIcon = {
  template:
    '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg>',
}
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.3s ease;
}

.slide-up-enter-from {
  opacity: 0;
  transform: translateY(100%);
}

.slide-up-leave-to {
  opacity: 0;
  transform: translateY(100%);
}
</style>
