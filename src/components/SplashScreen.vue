<template>
  <transition name="fade">
    <div v-if="isVisible" class="splash">
      <img :src="logo" alt="Aman Group Ltd" class="logo" />

      <h1 class="title">AMAN GROUP LTD.</h1>

      <div class="progress-bar">
        <div class="progress-fill" :style="{ width: progress + '%' }"></div>
      </div>

      <p class="status">
        {{ loadingText }} <span>{{ progress }}%</span>
      </p>
    </div>
  </transition>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import logo from '@/assets/logo.jpg'

const isVisible = ref(true)
const progress = ref(0)
const loadingText = ref('Loading')

const emit = defineEmits(['loaded'])

onMounted(() => {
  const interval = setInterval(() => {
    if (progress.value < 100) {
      progress.value++

      if (progress.value === 40) loadingText.value = 'Preparing system'
      if (progress.value === 80) loadingText.value = 'Almost ready'
    } else {
      clearInterval(interval)
      setTimeout(() => {
        isVisible.value = false
        emit('loaded') // Notify parent to remove splash from DOM
      }, 300)
    }
  }, 25)
})
</script>

<style scoped>
/* Splash Background (WHITE) */
.splash {
  position: fixed;
  inset: 0;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  z-index: 9999;
  font-family: system-ui, sans-serif;
}

/* Logo */
.logo {
  width: 90px;
  background: #f5f5f5;
  padding: 6px;
  border-radius: 12px;
  margin-bottom: 18px;
}

/* Brand Name */
.title {
  color: #111111;
  font-size: 22px;
  letter-spacing: 5px;
  font-weight: 700;
  margin-bottom: 32px;
}

/* Progress Bar Track */
.progress-bar {
  width: 240px;
  height: 4px;
  background: #e5e5e5;
  border-radius: 4px;
  overflow: hidden;
}

/* Progress Fill (RED) */
.progress-fill {
  height: 100%;
  background: #c4161c; /* Aman Group Red */
  transition: width 0.25s linear;
}

/* Status Text */
.status {
  margin-top: 12px;
  font-size: 11px;
  letter-spacing: 1px;
  color: #555555;
  text-transform: uppercase;
}

.status span {
  margin-left: 6px;
  font-weight: 600;
  color: #111111;
}

/* Fade Transition */
.fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-leave-to {
  opacity: 0;
}
</style>
