<script setup>
import { ref } from 'vue'
import { usePomodoroStore } from '../../stores/pomodoro.js'
import { useUserStore } from '../../stores/user.js'

const emit = defineEmits(['notify'])

const pomodoroStore = usePomodoroStore()
const userStore = useUserStore()

const editId = ref(null)
const form = ref({
  nomeSetup: '',
  foco: 25,
  pausaCurta: 5,
  pausaLonga: 15
})

function isAtivo(setup) {
  return String(pomodoroStore.currentPomodoro?.id) === String(setup.id) || setup.status
}

async function guardarSetup() {
  if (!userStore.user) return

  const res =
    editId.value !== null
      ? await pomodoroStore.editarPomodoro(editId.value, form.value)
      : await pomodoroStore.criarPomodoro(form.value, userStore.user.id)

  emit('notify', res.message, !res.success)
  if (res.success) {
    cancelarEdicao()
  }
}

function editar(setup) {
  editId.value = setup.id
  form.value = {
    nomeSetup: setup.nomeSetup,
    foco: setup.foco,
    pausaCurta: setup.pausaCurta,
    pausaLonga: setup.pausaLonga
  }
}

function cancelarEdicao() {
  editId.value = null
  form.value = {
    nomeSetup: '',
    foco: 25,
    pausaCurta: 5,
    pausaLonga: 15
  }
}

async function ativar(setup) {
  if (!userStore.user) return
  const res = await pomodoroStore.ativarPomodoro(setup.id, userStore.user.id)
  emit('notify', res.message, !res.success)
}

async function eliminar(setup) {
  if (!userStore.user) return
  const res = await pomodoroStore.eliminarPomodoro(setup.id, userStore.user.id)
  emit('notify', res.message, !res.success)
  if (res.success && String(editId.value) === String(setup.id)) {
    cancelarEdicao()
  }
}

function sair() {
  pomodoroStore.pararTemporizador()
  pomodoroStore.currentPomodoro = null
  pomodoroStore.tempoRestante = 0
  pomodoroStore.pomodoros = []
  categoriaStore.categorias = []
  tarefaStore.tarefas = []
  userStore.logout()
  router.push({ name: 'login' }) // ou 'auth' se mantiveres AuthView.vue
}
</script>

<template>
  <div class="stack">
    <form class="form" @submit.prevent="guardarSetup">
      <label class="mini-label">
        Nome do setup
        <input
          v-model="form.nomeSetup"
          type="text"
          class="field"
          placeholder="Ex.: Estudo clássico"
          required
        />
      </label>

      <div class="row-3">
        <label class="mini-label">
          Foco
          <input v-model.number="form.foco" type="number" min="1" step="1" class="field" required />
        </label>
        <label class="mini-label">
          Curta
          <input v-model.number="form.pausaCurta" type="number" min="1" step="1" class="field" required />
        </label>
        <label class="mini-label">
          Longa
          <input v-model.number="form.pausaLonga" type="number" min="1" step="1" class="field" required />
        </label>
      </div>

      <div class="btn-row">
        <button type="submit" class="btn btn-primary">
          {{ editId !== null ? 'Guardar alterações' : 'Criar setup' }}
        </button>
        <button v-if="editId !== null" type="button" class="btn btn-ghost" @click="cancelarEdicao">
          Cancelar
        </button>
      </div>
    </form>

    <ul v-if="pomodoroStore.pomodoros.length" class="list">
      <li v-for="setup in pomodoroStore.pomodoros" :key="setup.id" class="setup-item">
        <div class="setup-head">
          <strong>{{ setup.nomeSetup }}</strong>
          <span v-if="isAtivo(setup)" class="active-tag">Ativo</span>
        </div>
        <p class="times">
          {{ setup.foco }} / {{ setup.pausaCurta }} / {{ setup.pausaLonga }} min
        </p>

        <div class="btn-row">
          <button
            type="button"
            class="btn btn-primary btn-sm"
            :disabled="pomodoroStore.emExecucao"
            @click="ativar(setup)"
          >
            Usar
          </button>
          <button
            type="button"
            class="btn btn-ghost btn-sm"
            :disabled="String(pomodoroStore.currentPomodoro?.id) === String(setup.id)"
            @click="editar(setup)"
          >
            Editar
          </button>
          <button type="button" class="btn btn-danger btn-sm" @click="eliminar(setup)">
            Apagar
          </button>
        </div>
      </li>
    </ul>

    <p v-else class="empty-text">Ainda não tens setups criados.</p>
  </div>
</template>

<style scoped>
.stack,
.form {
  display: grid;
  gap: 12px;
}

.mini-label {
  display: grid;
  gap: 4px;
  font-size: 0.78rem;
  color: var(--text-muted);
  font-weight: 600;
}

.row-3 {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.btn-row {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.list {
  list-style: none;
  display: grid;
  gap: 8px;
  max-height: 46vh;
  overflow-y: auto;
  padding-top: 8px;
  border-top: 1px solid var(--surface-border);
}

.setup-item {
  display: grid;
  gap: 6px;
  padding: 11px 12px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.72);
  border: 1px solid var(--surface-border);
}

.setup-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 0.9rem;
}

.active-tag {
  font-size: 0.72rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(79, 125, 100, 0.18);
  color: var(--success);
}

.times {
  font-size: 0.8rem;
  color: var(--text-muted);
}
</style>