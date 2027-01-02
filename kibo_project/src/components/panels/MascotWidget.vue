<script setup>
import { computed } from 'vue'
import { useUserStore } from '../../stores/user.js'

defineProps({
  isRunning: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['open-check-in'])
const userStore = useUserStore()

const kiboImages = {
  neutral: '/assets/neutro.png',
  feliz: '/assets/feliz.png',
  cansado: '/assets/cansado.png',
  ansioso: '/assets/triste.png',
  exausto: '/assets/dormir.png'
}

const kiboImage = computed(() => kiboImages[userStore.userEmotion] || kiboImages.neutral)
</script>

<template>
  <section class="kibo-widget" :class="{ 'kibo-active': isRunning }" aria-label="Mascote Kibo">
    <div class="kibo-stage">
      <Transition name="kibo-expression" mode="out-in">
        <img
          :key="kiboImage"
          class="kibo-image"
          :src="kiboImage"
          alt="Kibo"
          draggable="false"
        >
      </Transition>
    </div>
    <button
      type="button"
      class="mood-button"
      @click="emit('open-check-in')"
    >
      Mudar humor
    </button>
  </section>
</template>

<style scoped>
.kibo-widget {
  position: fixed;
  z-index: 1;
  left: 50%;
  bottom: -96px;
  transform: translateX(-50%);
  display: grid;
  justify-items: center;
  pointer-events: none;
}

.kibo-stage {
  width: clamp(500px, 52vw, 680px);
  aspect-ratio: 1;
}

.kibo-image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  filter: drop-shadow(0 5px 4px rgba(65, 48, 30, 0.24));
  transition: opacity 0.28s ease, transform 0.28s ease;
}

.kibo-expression-enter-active,
.kibo-expression-leave-active {
  transition: opacity 0.24s ease, transform 0.24s ease;
}

.kibo-expression-enter-from,
.kibo-expression-leave-to {
  opacity: 0;
  transform: scale(0.96);
}

.kibo-active .kibo-image {
  transform-origin: 50% 84%;
  animation: kibo-rock 2.4s ease-in-out infinite;
}

.mood-button {
  pointer-events: auto;
  margin-top: 2px;
  margin-bottom: 8px;
  border: 1px solid rgba(38, 40, 42, 0.12);
  border-radius: 999px;
  padding: 6px 12px;
  background: rgba(255, 255, 255, 0.82);
  color: #394750;
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 3px 10px rgba(30, 39, 56, 0.08);
}

@keyframes kibo-rock {
  0%, 100% {
    transform: translateX(-7px) rotate(-3deg);
  }

  50% {
    transform: translateX(7px) rotate(3deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .kibo-active .kibo-image {
    animation: none;
  }
}
</style>
