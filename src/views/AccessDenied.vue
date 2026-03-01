<template>
  <div class="min-h-screen flex flex-col justify-center items-center bg-gray-100">
    <div class="bg-white p-10 rounded-xl shadow-lg text-center max-w-md">
      <svg class="w-16 h-16 mx-auto text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
          d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <h1 class="text-3xl font-bold mt-4 text-red-600">Access Denied</h1>
      <p class="mt-2 text-gray-600">You do not have permission to view this page.</p>
      <button @click="goHome" class="mt-6 px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition">
        Go to Dashboard
      </button>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
const router = useRouter();

const goHome = () => {
  router.push('/'); // Redirect to dashboard or home
}
</script>

<style scoped>
/* Optional: extra hover animation */
button:hover {
  transform: scale(1.05);
  transition: transform 0.2s;
}
</style>
