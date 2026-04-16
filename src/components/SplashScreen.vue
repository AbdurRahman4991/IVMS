<template>
  <transition name="fade">
    <div v-if="isVisible" class="splash">
      <div class="card">
        <div class="logo-wrap">
          <img :src="logo" alt="Aman Group Ltd" class="logo" />
          <span class="dot"></span>
        </div>

        <h1 class="title">AMAN GROUP</h1>

        <div class="progress">
          <div class="progress-fill" :style="{ width: progress + '%' }"></div>
        </div>

        <p class="status">{{ loadingText }} · {{ progress }}%</p>
      </div>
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
/* Fullscreen Background */
.splash {
  position: fixed;
  inset: 0;
  background: radial-gradient(circle at top, #ffffff, #f2f4f7);
  display: grid;
  place-items: center;
  z-index: 9999;
  font-family: system-ui, -apple-system, Segoe UI, sans-serif;
}

/* Glass Card */
.card {
  width: 260px;
  padding: 22px 20px 20px;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.06);
  text-align: center;
}

/* Logo + Ring */
.logo-wrap {
  position: relative;
  width: 64px;
  height: 64px;
  margin: 0 auto 12px;
}

.logo {
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: #ffffff;
  padding: 8px;
  border-radius: 14px;
}

.dot {
  position: absolute;
  right: -2px;
  bottom: -2px;
  width: 10px;
  height: 10px;
  background: #c4161c;
  border-radius: 50%;
  animation: pulse 1.4s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); opacity: 0.6; }
  50% { transform: scale(1.4); opacity: 1; }
}

/* Brand */
.title {
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 3px;
  color: #111111;
  margin-bottom: 16px;
}

/* subtitle removed for compact design */

/* Progress */
.progress {
  width: 100%;
  height: 4px;
  background: #e6e8eb;
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: #c4161c;
  transition: width 0.25s linear;
}

/* Status */
.status {
  margin-top: 10px;
  font-size: 10px;
  letter-spacing: 1px;
  color: #666666;
  text-transform: uppercase;
}

/* Fade Transition */
.fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-leave-to {
  opacity: 0;
}
</style>
