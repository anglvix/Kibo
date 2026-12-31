<script setup>
import { ref, onMounted } from 'vue'
import { useUserStore } from '../../stores/user'
import { usePomodoroStore } from '../../stores/pomodoro'
import { useRouter } from 'vue-router'

const userStore = useUserStore()
const pomodoroStore = usePomodoroStore()
const router = useRouter()

const mensagem = ref('')
const nome = ref('')
const tempoFoco = ref(25)
const pausaCurta = ref(5)
const pausaLonga = ref(15)

const idEmEdicao = ref(null)
const nomeEdicao = ref('')
const focoEdicao = ref(25)
const pausaCurtaEdicao = ref(5)
const pausaLongaEdicao = ref(15)

onMounted(async () => {
  if (!userStore.user) {
    router.push({ name: 'login' })
    return
  }
  await pomodoroStore.carregarPomodoros(userStore.user.id)
})

async function criarPomodoro() {
  const resultado = await pomodoroStore.criarPomodoro(
    {
      nomeSetup: nome.value,
      foco: Number(tempoFoco.value),
      pausaCurta: Number(pausaCurta.value),
      pausaLonga: Number(pausaLonga.value)
    },
    userStore.user?.id
  )
  mensagem.value = resultado.message
  if (resultado.success) {
    nome.value = ''
    tempoFoco.value = 25
    pausaCurta.value = 5
    pausaLonga.value = 15
  }
}

async function ativarPomodoro(id) {
  const resultado = await pomodoroStore.ativarPomodoro(id, userStore.user?.id)
  mensagem.value = resultado.message
}

function iniciarEdicao(pomodoro) {
  idEmEdicao.value = pomodoro.id
  nomeEdicao.value = pomodoro.nomeSetup
  focoEdicao.value = pomodoro.foco
  pausaCurtaEdicao.value = pomodoro.pausaCurta
  pausaLongaEdicao.value = pomodoro.pausaLonga
  mensagem.value = ''
}

function cancelarEdicao() {
  idEmEdicao.value = null
  mensagem.value = ''
}

async function guardarEdicao() {
  const resultado = await pomodoroStore.editarPomodoro(idEmEdicao.value, {
    nomeSetup: nomeEdicao.value,
    foco: Number(focoEdicao.value),
    pausaCurta: Number(pausaCurtaEdicao.value),
    pausaLonga: Number(pausaLongaEdicao.value)
  })
  mensagem.value = resultado.message
  if (resultado.success) idEmEdicao.value = null
}

async function eliminarPomodoro(id) {
  if (!confirm('Tens a certeza que queres eliminar este setup?')) return
  const resultado = await pomodoroStore.eliminarPomodoro(id, userStore.user?.id)
  mensagem.value = resultado.message
}

function voltar() {
  router.push({ name: 'home' })
}
</script>

<template>
  <main class="pomodoro-page" v-if="userStore.user">
    <header class="topbar">
      <button class="back" @click="voltar">← Voltar</button>
      <h1>Pomodoro</h1>
      <span class="xp">{{ userStore.user.xp ?? 0 }} XP</span>
    </header>

    <!-- Criar setup -->
    <section class="panel">
      <h2>Novo setup</h2>
      <div class="form-grid">
        <div class="field">
          <label>Nome do setup</label>
          <input v-model="nome" placeholder="Ex: Estudo profundo" />
        </div>
        <div class="field">
          <label>Foco (min)</label>
          <input v-model.number="tempoFoco" type="number" min="1" />
        </div>
        <div class="field">
          <label>Pausa curta (min)</label>
          <input v-model.number="pausaCurta" type="number" min="1" />
        </div>
        <div class="field">
          <label>Pausa longa (min)</label>
          <input v-model.number="pausaLonga" type="number" min="1" />
        </div>
      </div>
      <button class="btn-primary" @click="criarPomodoro">Criar setup</button>
    </section>

    <p v-if="mensagem" class="mensagem">{{ mensagem }}</p>

    <!-- Lista de setups -->
    <section class="panel">
      <h2>Os meus setups</h2>

      <p v-if="pomodoroStore.carregando" class="muted">A carregar...</p>
      <p v-else-if="!pomodoroStore.pomodoros.length" class="muted">
        Ainda não tens nenhum setup. Cria o primeiro acima.
      </p>

      <div
        v-for="pomodoro in pomodoroStore.pomodoros"
        :key="pomodoro.id"
        class="setup-card"
        :class="{ ativo: pomodoro.status }"
      >
        <template v-if="idEmEdicao !== pomodoro.id">
          <div class="setup-info">
            <h3>
              {{ pomodoro.nomeSetup }}
              <span v-if="pomodoro.status" class="badge">Ativo</span>
            </h3>
            <p>
              Foco {{ pomodoro.foco }} min · Pausa curta {{ pomodoro.pausaCurta }} min ·
              Pausa longa {{ pomodoro.pausaLonga }} min
            </p>
          </div>
          <div class="actions">
            <button class="btn-sm" @click="ativarPomodoro(pomodoro.id)">Ativar</button>
            <button class="btn-sm secondary" @click="iniciarEdicao(pomodoro)">Editar</button>
            <button class="btn-sm danger" @click="eliminarPomodoro(pomodoro.id)">Eliminar</button>
          </div>
        </template>

        <template v-else>
          <div class="form-grid edit">
            <div class="field">
              <label>Nome</label>
              <input v-model="nomeEdicao" />
            </div>
            <div class="field">
              <label>Foco</label>
              <input v-model.number="focoEdicao" type="number" min="1" />
            </div>
            <div class="field">
              <label>Pausa curta</label>
              <input v-model.number="pausaCurtaEdicao" type="number" min="1" />
            </div>
            <div class="field">
              <label>Pausa longa</label>
              <input v-model.number="pausaLongaEdicao" type="number" min="1" />
            </div>
          </div>
          <div class="actions">
            <button class="btn-sm" @click="guardarEdicao">Guardar</button>
            <button class="btn-sm secondary" @click="cancelarEdicao">Cancelar</button>
          </div>
        </template>
      </div>
    </section>

    <!-- Temporizador -->
    <section v-if="pomodoroStore.currentPomodoro" class="timer-panel">
      <h2>{{ pomodoroStore.currentPomodoro.nomeSetup }}</h2>
      <div class="timer-display">{{ pomodoroStore.tempoFormatado }}</div>
      <p class="fase">
        Fase: <strong>{{ pomodoroStore.fase }}</strong>
        · Ciclo {{ pomodoroStore.cicloAtual }}
        · XP nesta sessão: {{ pomodoroStore.xpGanho }}
      </p>

      <div class="progress-bar">
        <div class="progress" :style="{ width: pomodoroStore.progresso + '%' }"></div>
      </div>

      <div class="timer-actions">
        <button
          class="btn-primary"
          @click="pomodoroStore.iniciarTemporizador()"
          :disabled="pomodoroStore.emExecucao"
        >
          Iniciar
        </button>
        <button
          class="btn-sm secondary"
          @click="pomodoroStore.pausarTemporizador()"
          :disabled="!pomodoroStore.emExecucao"
        >
          Pausar
        </button>
        <button
          class="btn-sm secondary"
          @click="pomodoroStore.retomarTemporizador()"
          :disabled="pomodoroStore.emExecucao"
        >
          Retomar
        </button>
        <button class="btn-sm secondary" @click="pomodoroStore.reiniciarTemporizador()">
          Reiniciar fase
        </button>
        <button class="btn-sm danger" @click="pomodoroStore.terminarPomodoro()">
          Terminar
        </button>
      </div>
    </section>
  </main>
</template>

<style scoped>
.pomodoro-page {
  min-height: 100vh;
  background: #0f172a;
  color: #e2e8f0;
  font-family: system-ui, -apple-system, sans-serif;
  padding: 0 1.5rem 3rem;
  max-width: 800px;
  margin: 0 auto;
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.25rem 0;
  border-bottom: 1px solid #1e293b;
  margin-bottom: 1.75rem;
}

.topbar h1 {
  margin: 0;
  font-size: 1.35rem;
  color: #f8fafc;
}

.back {
  background: transparent;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  font-size: 0.95rem;
  padding: 0.25rem 0;
}

.back:hover {
  color: #38bdf8;
}

.xp {
  background: #064e3b;
  color: #6ee7b7;
  padding: 0.25rem 0.75rem;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 600;
}

.panel {
  background: #1e293b;
  border-radius: 16px;
  padding: 1.5rem;
  margin-bottom: 1.25rem;
  border: 1px solid #334155;
}

.panel h2 {
  margin: 0 0 1rem;
  font-size: 1.1rem;
  color: #f1f5f9;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin-bottom: 1rem;
}

.form-grid.edit {
  margin-bottom: 0.75rem;
}

.field label {
  display: block;
  font-size: 0.8rem;
  color: #94a3b8;
  margin-bottom: 0.3rem;
}

.field input {
  width: 100%;
  padding: 0.6rem 0.8rem;
  border: 1px solid #334155;
  border-radius: 8px;
  background: #0f172a;
  color: #f1f5f9;
  font-size: 0.95rem;
  box-sizing: border-box;
}

.field input:focus {
  outline: none;
  border-color: #38bdf8;
}

.btn-primary {
  background: #0ea5e9;
  color: white;
  border: none;
  padding: 0.7rem 1.25rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  font-size: 0.95rem;
}

.btn-primary:hover:not(:disabled) {
  background: #0284c7;
}

.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-sm {
  background: #0ea5e9;
  color: white;
  border: none;
  padding: 0.4rem 0.85rem;
  border-radius: 6px;
  font-size: 0.85rem;
  cursor: pointer;
}

.btn-sm.secondary {
  background: #334155;
  color: #e2e8f0;
}

.btn-sm.danger {
  background: #7f1d1d;
  color: #fca5a5;
}

.btn-sm:hover {
  filter: brightness(1.1);
}

.mensagem {
  background: #1e293b;
  border-left: 3px solid #38bdf8;
  padding: 0.75rem 1rem;
  margin-bottom: 1rem;
  border-radius: 0 8px 8px 0;
  font-size: 0.9rem;
}

.muted {
  color: #64748b;
  font-size: 0.9rem;
}

.setup-card {
  background: #0f172a;
  border: 1px solid #334155;
  border-radius: 12px;
  padding: 1rem 1.15rem;
  margin-bottom: 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.setup-card.ativo {
  border-color: #0ea5e9;
}

.setup-info h3 {
  margin: 0 0 0.25rem;
  font-size: 1rem;
  color: #f1f5f9;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.setup-info p {
  margin: 0;
  font-size: 0.85rem;
  color: #94a3b8;
}

.badge {
  background: #0ea5e9;
  color: white;
  font-size: 0.7rem;
  padding: 0.15rem 0.5rem;
  border-radius: 999px;
  font-weight: 600;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.timer-panel {
  background: linear-gradient(145deg, #1e293b, #0f172a);
  border: 1px solid #0ea5e9;
  border-radius: 16px;
  padding: 2rem 1.5rem;
  text-align: center;
  margin-top: 1.5rem;
}

.timer-panel h2 {
  margin: 0 0 0.5rem;
  color: #f8fafc;
}

.timer-display {
  font-size: 4rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  color: #38bdf8;
  margin: 0.5rem 0;
  font-variant-numeric: tabular-nums;
}

.fase {
  color: #94a3b8;
  font-size: 0.95rem;
  margin-bottom: 1.25rem;
}

.progress-bar {
  height: 6px;
  background: #334155;
  border-radius: 999px;
  overflow: hidden;
  margin-bottom: 1.5rem;
}

.progress {
  height: 100%;
  background: #0ea5e9;
  border-radius: 999px;
  transition: width 0.5s linear;
}

.timer-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.6rem;
}

@media (max-width: 520px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
  .timer-display {
    font-size: 3rem;
  }
}
</style>
