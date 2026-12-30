<script setup>
defineProps({
  message: {
    type: String,
    default: 'Kibo está pronto para começar'
  },
  showMessage: {
    type: Boolean,
    default: true
  },
  isRunning: {
    type: Boolean,
    default: false
  }
})
</script>

<template>
  <section class="kibo-widget" :class="{ 'kibo-active': isRunning }" aria-label="Mascote Kibo">
    <div class="kibo-stage">
      <img
        class="kibo-image"
        src="/assets/Ovo.png"
        alt="Kibo"
        draggable="false"
      >
    </div>
    <p
      class="kibo-message"
      :class="{ 'message-hidden': !showMessage }"
      :aria-hidden="!showMessage"
      aria-live="polite"
    >
      {{ message }}
    </p>
  </section>
</template>

<style scoped>
.kibo-widget {
  position: absolute;
  z-index: 1;
  left: 50%;
  bottom: 0;
  transform: translateX(-50%);
  display: grid;
  justify-items: center;
  pointer-events: none;
}

.kibo-stage {
  width: clamp(260px, 30vw, 360px);
  aspect-ratio: 1;
}

.kibo-image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  filter: drop-shadow(0 5px 4px rgba(65, 48, 30, 0.24));
}

.kibo-active .kibo-image {
  transform-origin: 50% 84%;
  animation: kibo-rock 2.4s ease-in-out infinite;
}

.kibo-message {
  margin-top: -8px;
  padding-bottom: 10px;
  color: #394750;
  font-size: 0.88rem;
  text-shadow: 0 1px 3px rgba(255, 255, 255, 0.8);
}

.kibo-message.message-hidden {
  visibility: hidden;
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
