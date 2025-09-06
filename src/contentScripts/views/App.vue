<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import 'uno.css'
import { type CaretLogic, createCaretTracker } from '../caretLogic'

const caretDot = ref<HTMLElement>()
const isVisible = ref(false)
const position = ref({ x: 0, y: 15 })

// Create caret tracker instance
let caretTracker: CaretLogic | null = null

onMounted(() => {
  // Initialize caret tracker with Vue state and position options
  caretTracker = createCaretTracker({
    isVisible,
    position,
  }, {
    offsetX: 0, // 0 = centered horizontally, +10 = right, -10 = left
    offsetY: 15, // 5 = below caret, -15 = above caret, 0 = on caret
  })

  // Start tracking
  caretTracker.init()
})

onUnmounted(() => {
  // Cleanup
  if (caretTracker) {
    caretTracker.destroy()
    caretTracker = null
  }
})
</script>

<template>
  <div class="caret-tracker">
    <!-- Caret dot with Vue animations and styling -->
    <Transition
      name="caret-fade"
      appear
    >
      <div
        v-show="isVisible"
        ref="caretDot"
        class="caret-dot"
        :style="{
          left: `${position.x}px`,
          top: `${position.y}px`,
        }"
      />
    </Transition>
  </div>
</template>

<style scoped>
.caret-tracker {
  position: fixed;
  top: 0;
  left: 0;
  width: 0;
  height: 0;
  pointer-events: none;
  z-index: 2147483647;
}

.caret-dot {
  position: fixed;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: 2px solid rgba(255, 255, 255, 0.8);
  box-shadow:
    0 2px 8px rgba(0, 0, 0, 0.2),
    inset 0 1px 2px rgba(255, 255, 255, 0.3);
  pointer-events: none;
  transform: translate(-50%, 0%);
  animation: pulse 2s infinite ease-in-out;
  transition:
    left 0.15s cubic-bezier(0.4, 0, 0.2, 1),
    top 0.15s cubic-bezier(0.4, 0, 0.2, 1);

}

/* Vue transition animations */
.caret-fade-enter-active,
.caret-fade-leave-active {
  transition: all 0.01s ease;
}

.caret-fade-enter-from {
  opacity: 0;
  transform: translate(-50%, -50%) scale(0.5);
}

.caret-fade-leave-to {
  opacity: 0;
  transform: translate(-50%, -50%) scale(0.8);
}

/* Hover effect when near the dot */
.caret-dot:hover {
  animation-play-state: paused;
  transform: translate(-50%, -50%) scale(1.2);
}
</style>
