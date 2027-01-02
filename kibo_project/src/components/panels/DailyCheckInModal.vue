<script setup>
import { ref, watch } from 'vue'
import { useUserStore } from '../../stores/user.js'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['close'])
const userStore = useUserStore()
const selectedEmotion = ref(userStore.userEmotion)
const saving = ref(false)

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) selectedEmotion.value = userStore.userEmotion
  }
)

const moods = [
  { value: 'feliz', label: 'Feliz / Motivado' },
  { value: 'neutral', label: 'Neutro / Tranquilo' },
  { value: 'cansado', label: 'Cansado' },
  { value: 'ansioso', label: 'Ansioso / Triste' },
  { value: 'exausto', label: 'Sem energia / Com sono' }
]

async function guardarHumor() {
  if (!selectedEmotion.value || saving.value) return
  saving.value = true
  await userStore.AddUserEmotion(selectedEmotion.value)
  saving.value = false
  emit('close')
}
</script>

<template>
  <div
    v-if="open"
    class="checkin-overlay"
    role="dialog"
    aria-modal="true"
    aria-labelledby="checkin-title"
    @keydown.esc.prevent.stop="emit('close')"
  >
    <section class="checkin-card card">
      <button
        type="button"
        class="checkin-close"
        aria-label="Fechar check-in"
        @click="emit('close')"
      >
        ×
      </button>

      <div class="checkin-heading">
        <span class="checkin-mark" aria-hidden="true">K</span>
        <div>
          <p class="checkin-eyebrow">Check-in diário · Sequência {{ userStore.streakDiario }}</p>
          <h2 id="checkin-title">Como te sentes hoje?</h2>
        </div>
      </div>

      <div class="mood-options" role="radiogroup" aria-label="Selecionar humor">
        <button
          v-for="mood in moods"
          :key="mood.value"
          type="button"
          class="mood-option"
          :class="{ selected: selectedEmotion === mood.value }"
          role="radio"
          :aria-checked="selectedEmotion === mood.value"
          @click="selectedEmotion = mood.value"
        >
          <span>{{ mood.label }}</span>
        </button>
      </div>

      <button
        type="button"
        class="btn btn-primary checkin-save"
        :disabled="saving"
        @click="guardarHumor"
      >
        {{ saving ? 'A guardar...' : 'Guardar humor' }}
      </button>
    </section>
  </div>
</template>

<style scoped>
.checkin-overlay {
  position: fixed;
  z-index: 20;
  inset: 0;
  display: grid;
  place-items: center;
  padding: 24px;
  background: rgba(28, 37, 42, 0.42);
  backdrop-filter: blur(5px);
  -webkit-backdrop-filter: blur(5px);
}

.checkin-card {
  position: relative;
  width: min(480px, 100%);
  display: grid;
  gap: 18px;
  padding: 26px;
}

.checkin-close {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 30px;
  height: 30px;
  border: none;
  border-radius: 8px;
  background: rgba(38, 40, 42, 0.08);
  cursor: pointer;
  font-size: 1.25rem;
  line-height: 1;
}

.checkin-heading {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-right: 28px;
}

.checkin-mark {
  width: 44px;
  height: 44px;
  flex: 0 0 44px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--accent);
  color: var(--text-main);
  font-weight: 800;
}

.checkin-eyebrow {
  margin-bottom: 3px;
  color: var(--text-muted);
  font-size: 0.78rem;
  font-weight: 700;
}

.checkin-heading h2 {
  font-size: 1.28rem;
}

.mood-options {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 9px;
}

.mood-option {
  min-height: 58px;
  display: flex;
  align-items: center;
  gap: 9px;
  border: 1px solid var(--surface-border);
  border-radius: 12px;
  padding: 10px 12px;
  background: rgba(255, 255, 255, 0.64);
  cursor: pointer;
  text-align: left;
  font-weight: 650;
  transition: background 0.16s ease, border-color 0.16s ease, transform 0.16s ease;
}

.mood-option:last-child {
  grid-column: 1 / -1;
}

.mood-option:hover {
  transform: translateY(-1px);
  background: rgba(255, 255, 255, 0.92);
}

.mood-option.selected {
  border-color: var(--accent);
  background: rgba(242, 201, 87, 0.24);
  box-shadow: 0 0 0 2px rgba(242, 201, 87, 0.14);
}

.checkin-save {
  justify-self: end;
}

@media (max-width: 520px) {
  .checkin-card {
    padding: 22px 18px;
  }

  .mood-options {
    grid-template-columns: 1fr;
  }

  .mood-option:last-child {
    grid-column: auto;
  }
}
</style>
