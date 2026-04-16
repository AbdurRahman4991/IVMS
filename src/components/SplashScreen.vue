<template>
  <transition name="splash-fade">
    <div v-if="isVisible" class="splash-screen">
      <!-- Luminous Mesh Background Elements -->
      <div class="mesh mesh-1"></div>
      <div class="mesh mesh-2"></div>

      <div class="content-wrapper">
        <!-- Signature Logo with Circular Loader -->
        <div class="logo-container">
          <!-- Circular SVG Progress Ring -->
          <svg class="progress-ring" viewBox="0 0 100 100">
            <circle
              class="ring-bg"
              cx="50"
              cy="50"
              r="48"
            />
            <circle
              class="ring-fill"
              cx="50"
              cy="50"
              r="48"
              :style="{ strokeDashoffset: ringOffset }"
            />
          </svg>
          
          <div class="logo-inner">
            <img :src="logo" alt="Aman Group" class="brand-logo" />
          </div>
          
          <div class="pulse-dot"></div>
        </div>

        <div class="brand-info">
          <h1 class="brand-title">AMAN GROUP</h1>
          <div class="status-wrap">
            <transition name="status-fade" mode="out-in">
              <p :key="loadingText" class="status-text">{{ loadingText }}</p>
            </transition>
            <span class="percentage font-mono">{{ displayProgress }}%</span>
          </div>
        </div>

        <!-- Secondary Linear Progress (Subtle) -->
        <div class="footer-progress">
          <div class="bar-fill" :style="{ width: progress + '%' }"></div>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import logo from '@/assets/logo.jpg'

const isVisible = ref(true)
const progress = ref(0)
const displayProgress = ref(0)
const loadingText = ref('Initializing')

const emit = defineEmits(['loaded'])

// SVG Ring Calculation (Circumference = 2 * PI * R)
// R=48 -> Circumference ≈ 301.59
const circumference = 301.59
const ringOffset = computed(() => {
  return circumference - (progress.value / 100) * circumference
})

// Counter animation for smooth display
watch(progress, (newVal) => {
  const start = displayProgress.value
  const end = newVal
  const duration = 200
  const startTime = performance.now()

  const animate = (currentTime) => {
    const elapsed = currentTime - startTime
    const currentProgress = Math.min(elapsed / duration, 1)
    displayProgress.value = Math.floor(start + (end - start) * currentProgress)
    
    if (currentProgress < 1) {
      requestAnimationFrame(animate)
    }
  }
  requestAnimationFrame(animate)
})

onMounted(() => {
  // Sophisticated loading simulation
  const timer = setInterval(() => {
    if (progress.value < 100) {
      // Linear but slightly randomized for "natural" feel
      const jump = Math.floor(Math.random() * 3) + 1
      progress.value = Math.min(progress.value + jump, 100)

      if (progress.value >= 25 && progress.value < 60) loadingText.value = 'Preparing environment'
      if (progress.value >= 60 && progress.value < 85) loadingText.value = 'Establishing connection'
      if (progress.value >= 85) loadingText.value = 'Finalizing'
    } else {
      clearInterval(timer)
      setTimeout(() => {
        isVisible.value = false
        setTimeout(() => emit('loaded'), 500)
      }, 600)
    }
  }, 40)
})
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;700&display=swap');

.splash-screen {
  position: fixed;
  inset: 0;
  background: #ffffff;
  z-index: 10000;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'Outfit', sans-serif;
  overflow: hidden;
}

/* Mesh Background Animations */
.mesh {
  position: absolute;
  width: 80vmax;
  height: 80vmax;
  filter: blur(80px);
  opacity: 0.15;
  border-radius: 50%;
  pointer-events: none;
}

.mesh-1 {
  top: -20%;
  right: -20%;
  background: radial-gradient(circle, #c4161c, transparent);
  animation: meshFloat 20s infinite alternate;
}

.mesh-2 {
  bottom: -20%;
  left: -20%;
  background: radial-gradient(circle, #2a5298, transparent);
  animation: meshFloat 25s infinite alternate-reverse;
}

@keyframes meshFloat {
  0% { transform: translate(0, 0); }
  100% { transform: translate(5%, 10%); }
}

.content-wrapper {
  position: relative;
  z-index: 10;
  display: flex;
  flex-direction: column;
  align-items: center;
  max-width: 320px;
  width: 90%;
}

/* Logo & Circular Progress */
.logo-container {
  position: relative;
  width: 140px;
  height: 140px;
  margin-bottom: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: unveil 1s cubic-bezier(0.16, 1, 0.3, 1);
}

.progress-ring {
  position: absolute;
  inset: 0;
  transform: rotate(-90deg);
}

.ring-bg {
  fill: transparent;
  stroke: #f3f4f6;
  stroke-width: 3;
}

.ring-fill {
  fill: transparent;
  stroke: #c4161c;
  stroke-width: 3;
  stroke-linecap: round;
  transition: stroke-dashoffset 0.6s cubic-bezier(0.4, 0, 0.2, 1);
  stroke-dasharray: 301.59; /* Circumference */
}

.logo-inner {
  width: 90px;
  height: 90px;
  background: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.05);
  overflow: hidden;
  padding: 12px;
  z-index: 2;
  transition: transform 0.3s ease;
}

.logo-inner:hover {
  transform: scale(1.05);
}

.brand-logo {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.pulse-dot {
  position: absolute;
  bottom: 12px;
  right: 12px;
  width: 10px;
  height: 10px;
  background: #c4161c;
  border-radius: 50%;
  border: 2px solid #fff;
  z-index: 3;
  box-shadow: 0 0 10px rgba(196, 22, 28, 0.4);
  animation: dotPulse 2s infinite;
}

@keyframes dotPulse {
  0% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.5); opacity: 0.5; }
  100% { transform: scale(1); opacity: 1; }
}

/* Typography & Info */
.brand-info {
  text-align: center;
  animation: slideUpFade 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.2s both;
}

.brand-title {
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 5px;
  color: #1a1a1b;
  margin-bottom: 8px;
}

.status-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 20px;
}

.status-text {
  font-size: 11px;
  font-weight: 500;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.percentage {
  font-size: 11px;
  font-weight: 700;
  color: #c4161c;
}

/* Footer Linear Bar */
.footer-progress {
  position: fixed;
  bottom: 40px;
  width: 120px;
  height: 2px;
  background: #f1f3f5;
  border-radius: 2px;
  overflow: hidden;
  opacity: 0.6;
}

.bar-fill {
  height: 100%;
  background: #c4161c;
  transition: width 0.3s ease;
}

/* Animations */
@keyframes unveil {
  from { opacity: 0; transform: scale(0.8) translateY(20px); filter: blur(10px); }
  to { opacity: 1; transform: scale(1) translateY(0); filter: blur(0); }
}

@keyframes slideUpFade {
  from { opacity: 0; transform: translateY(15px); }
  to { opacity: 1; transform: translateY(0); }
}

/* Page Transitions */
.splash-fade-leave-active {
  transition: all 0.5s cubic-bezier(0.65, 0, 0.35, 1);
}

.splash-fade-leave-to {
  opacity: 0;
  transform: scale(1.05);
  filter: blur(15px);
}

.status-fade-enter-active, .status-fade-leave-active {
  transition: all 0.3s ease;
}

.status-fade-enter-from {
  opacity: 0;
  transform: translateY(5px);
}

.status-fade-leave-to {
  opacity: 0;
  transform: translateY(-5px);
}
</style>
