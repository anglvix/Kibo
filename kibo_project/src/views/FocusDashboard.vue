<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/user.js'
import { usePomodoroStore } from '../stores/pomodoro.js'
import { useTarefaStore } from '../stores/tarefas.js'
import { useCategoriaStore } from '../stores/categorias.js'

import TasksPanel from '../components/panels/TasksPanel.vue'
import PomodoroSetupsPanel from '../components/panels/PomodoroSetupsPanel.vue'
import MascotWidget from '../components/panels/MascotWidget.vue'
import DailyCheckInModal from '../components/panels/DailyCheckInModal.vue'

const router = useRouter()
const userStore = useUserStore()
const pomodoroStore = usePomodoroStore()
const tarefaStore = useTarefaStore()
const categoriaStore = useCategoriaStore()

const painelAtivo = ref(null)
const uiOculta = ref(false)
const setupSelecionado = ref('')
const sessaoIniciada = ref(false)
const tarefaPrioritariaId = ref('')
const toastMsg = ref('')
const toastErro = ref(false)
const checkInAberto = ref(false)
let toastTimer = null

const titulosPainel = {
  tarefas: 'Tarefas & Categorias',
  pomodoros: 'Setups Pomodoro',
  diario: 'Diário Emocional',
  ambiente: 'Ambiente & Loja'
}

const nivelAtual = computed(() => {
  const xp = Number(userStore.user?.xp) || 0
  return Math.floor(xp / 100) + 1
})

const xpNoNivel = computed(() => (Number(userStore.user?.xp) || 0) % 100)

function mostrarToast(msg, erro = false) {
  if (!msg) return
  toastMsg.value = msg
  toastErro.value = erro
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toastMsg.value = ''
  }, 3200)
}

function alternarPainel(nome) {
  if (nome === null) {
    painelAtivo.value = null
    return
  }
  painelAtivo.value = painelAtivo.value === nome ? null : nome
}

onMounted(async () => {
  const hoje = new Date()
  const ano = hoje.getFullYear()
  const mes = String(hoje.getMonth() + 1).padStart(2, '0')
  const dia = String(hoje.getDate()).padStart(2, '0')
  const dataHoje = `${ano}-${mes}-${dia}`
  checkInAberto.value = userStore.lastCheckInDate !== dataHoje

  if (!userStore.user) return

  await Promise.all([
    pomodoroStore.carregarPomodoros(userStore.user.id),
    tarefaStore.carregarTarefas(),
    categoriaStore.carregarCategorias()
  ])

  if (
    !pomodoroStore.currentPomodoro &&
    pomodoroStore.pomodorosAtivos.length > 0
  ) {
    await pomodoroStore.ativarPomodoro(
      pomodoroStore.pomodorosAtivos[0].id,
      userStore.user.id
    )
  }

  setupSelecionado.value = pomodoroStore.currentPomodoro?.id ?? ''
})

watch(
  () => pomodoroStore.currentPomodoro?.id,
  (novoId) => {
    setupSelecionado.value = novoId ?? ''
    sessaoIniciada.value = false
  }
)

watch(
  () => pomodoroStore.xpGanho,
  (novo, antigo) => {
    if (novo > antigo) {
      mostrarToast(`Bloco de foco concluído! +${novo - antigo} XP.`)
    }
  }
)

async function trocarSetup() {
  if (!setupSelecionado.value || !userStore.user) return
  const res = await pomodoroStore.ativarPomodoro(
    setupSelecionado.value,
    userStore.user.id
  )
  mostrarToast(res.message, !res.success)
  if (!res.success) {
    setupSelecionado.value = pomodoroStore.currentPomodoro?.id ?? ''
  } else {
    sessaoIniciada.value = false
  }
}

function iniciarPomodoro() {
  const resultado = pomodoroStore.iniciarTemporizador()
  if (resultado?.success) sessaoIniciada.value = true
}

function reiniciarPomodoro() {
  pomodoroStore.reiniciarTemporizador()
  sessaoIniciada.value = false
}

async function priorizarTarefa() {
  const tarefa = tarefaStore.tarefasPorFazer.find(
    (item) => String(item.id) === String(tarefaPrioritariaId.value)
  )

  if (!tarefa || tarefa.prioridade === 'alta') return

  const res = await tarefaStore.editarTarefa(tarefa.id, {
    nome: tarefa.nome,
    descricao: tarefa.descricao || '',
    dataInicio: tarefa.dataInicio || '',
    dataFim: tarefa.dataFim || '',
    prioridade: 'alta',
    categoria_id: tarefa.categoria_id ?? null
  })

  mostrarToast(res.message, !res.success)
}

async function concluirAgora() {
  const eraFoco = pomodoroStore.fase === 'foco'
  const res = await pomodoroStore.concluirFase()

  if (!eraFoco && res?.message) {
    mostrarToast(res.message, !res.success)
  } else if (eraFoco && res && res.xpGuardado === false) {
    mostrarToast(res.message, true)
  }
}

function sair() {
  pomodoroStore.pararTemporizador()
  userStore.logout()
  router.push({ name: 'auth' })
}
</script>

<template>
  <div class="dashboard-bg">
    <div class="layout">
      <nav v-if="!uiOculta" class="sidebar" aria-label="Menu principal">
        <button
          type="button"
          class="side-btn"
          :class="{ active: painelAtivo === null }"
          aria-label="Foco"
          title="Foco"
          @click="alternarPainel(null)"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="8.5" />
            <path d="M12 7v5l3 2" />
          </svg>
        </button>

        <button
          type="button"
          class="side-btn"
          :class="{ active: painelAtivo === 'tarefas' }"
          :aria-label="`Tarefas, ${tarefaStore.tarefasPorFazer.length} por fazer`"
          title="Tarefas"
          @click="alternarPainel('tarefas')"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="5" y="4" width="14" height="17" rx="2" />
            <path d="M9 4.5h6M9 10h6m-6 4h6m-6 4h3" />
          </svg>
          <span v-if="tarefaStore.tarefasPorFazer.length" class="count-badge" aria-hidden="true">
            {{ tarefaStore.tarefasPorFazer.length }}
          </span>
        </button>

        <button
          type="button"
          class="side-btn"
          :class="{ active: painelAtivo === 'pomodoros' }"
          aria-label="Setups Pomodoro"
          title="Setups Pomodoro"
          @click="alternarPainel('pomodoros')"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="13" r="8" />
            <path d="M12 9v4l2.5 1.5M9 2h6m-3 0v3m5-1 1.5 1.5" />
          </svg>
        </button>

        <button
          type="button"
          class="side-btn"
          :class="{ active: painelAtivo === 'diario' }"
          aria-label="Diário emocional"
          title="Diário emocional"
          @click="alternarPainel('diario')"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H19v17H7.5A2.5 2.5 0 0 1 5 17.5z" />
            <path d="M5 17.5A2.5 2.5 0 0 1 7.5 15H19M9 7h6m-6 4h6" />
          </svg>
        </button>

        <button
          type="button"
          class="side-btn"
          :class="{ active: painelAtivo === 'ambiente' }"
          aria-label="Ambiente e loja"
          title="Ambiente e loja"
          @click="alternarPainel('ambiente')"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M19.5 4.5C12 4.5 6 6.5 6 13a6 6 0 0 0 6 6c6.5 0 7.5-7.5 7.5-14.5Z" />
            <path d="M4 20c2-5 5.5-8 11-11" />
          </svg>
        </button>

        <div class="sidebar-spacer" />

        <div
          class="user-progress"
          role="status"
          :aria-label="`${userStore.user?.nickname || 'Utilizador'}, nível ${nivelAtual}, ${userStore.user?.xp || 0} XP`"
          :title="`${userStore.user?.nickname || 'Utilizador'} · Nível ${nivelAtual} · ${userStore.user?.xp || 0} XP`"
        >
          <span class="user-avatar" aria-hidden="true">
            {{ userStore.user?.nickname?.charAt(0).toUpperCase() || 'K' }}
          </span>
          <span class="user-level" aria-hidden="true">N{{ nivelAtual }}</span>
          <span class="xp-rail" aria-hidden="true">
            <span class="xp-fill" :style="{ width: `${xpNoNivel}%` }" />
          </span>
        </div>

        <button
          type="button"
          class="side-btn"
          aria-label="Sair"
          title="Sair"
          @click="sair"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M10 5H5v14h5m4-4 4-3-4-3m4 3H9" />
          </svg>
        </button>
      </nav>

      <main class="scene">
        <button
          type="button"
          class="ui-toggle"
          :aria-label="uiOculta ? 'Mostrar interface' : 'Ocultar interface'"
          :title="uiOculta ? 'Mostrar interface' : 'Ocultar interface'"
          :aria-pressed="uiOculta"
          @click="uiOculta = !uiOculta"
        >
          <svg v-if="!uiOculta" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" />
            <path d="M9.9 5.2A10.8 10.8 0 0 1 21 12a11.5 11.5 0 0 1-3.1 3.9M6.2 6.2A11.8 11.8 0 0 0 3 12a11 11 0 0 0 9 6.9" />
          </svg>
          <svg v-else viewBox="0 0 24 24" aria-hidden="true">
            <path d="M2.5 12s3.4-6 9.5-6 9.5 6 9.5 6-3.4 6-9.5 6-9.5-6-9.5-6Z" />
            <circle cx="12" cy="12" r="2.5" />
          </svg>
        </button>

        <MascotWidget
          class="scene-mascot"
          :is-running="pomodoroStore.emExecucao"
          @open-check-in="checkInAberto = true"
        />

        <section class="focus-console" aria-label="Temporizador Pomodoro">
          <div class="setup-row" :class="{ 'setup-hidden': uiOculta }">
            <p
              v-if="sessaoIniciada && pomodoroStore.currentPomodoro"
              class="active-setup"
            >
              {{ pomodoroStore.currentPomodoro.nomeSetup }}
              ({{ pomodoroStore.currentPomodoro.foco }}/{{ pomodoroStore.currentPomodoro.pausaCurta }}/{{ pomodoroStore.currentPomodoro.pausaLonga }} min)
            </p>
            <select
              v-else-if="pomodoroStore.pomodoros.length"
              v-model="setupSelecionado"
              class="field setup-select"
              aria-label="Escolher setup Pomodoro"
              @change="trocarSetup"
            >
              <option disabled value="">Escolher setup Pomodoro...</option>
              <option
                v-for="setup in pomodoroStore.pomodoros"
                :key="setup.id"
                :value="setup.id"
              >
                {{ setup.nomeSetup }} ({{ setup.foco }}/{{ setup.pausaCurta }}/{{ setup.pausaLonga }} min)
              </option>
            </select>
            <button
              v-else
              type="button"
              class="btn btn-primary"
              @click="painelAtivo = 'pomodoros'"
            >
              Criar o primeiro setup
            </button>
          </div>

          <div v-if="pomodoroStore.currentPomodoro" class="timer-core">
            <select
              v-if="tarefaStore.tarefasPorFazer.length"
              v-model="tarefaPrioritariaId"
              class="field task-select"
              aria-label="Escolher tarefa a priorizar"
              @change="priorizarTarefa"
            >
              <option disabled value="">Escolher tarefa a priorizar...</option>
              <option
                v-for="tarefa in tarefaStore.tarefasPorFazer"
                :key="tarefa.id"
                :value="String(tarefa.id)"
              >
                {{ tarefa.nome }}
              </option>
            </select>
            <button
              v-else
              type="button"
              class="btn btn-ghost"
              @click="alternarPainel('tarefas')"
            >
              Criar tarefa para priorizar
            </button>

            <div class="clock">{{ pomodoroStore.tempoFormatado }}</div>

            <div class="progress-track">
              <div
                class="progress-fill"
                :style="{ width: `${Math.min(100, Math.max(0, pomodoroStore.progresso))}%` }"
              />
            </div>

            <p class="cycle-info">
              Ciclo {{ pomodoroStore.cicloAtual }} / {{ pomodoroStore.totalCiclos }}
              · {{ pomodoroStore.xpGanho }} XP nesta sessão
            </p>

            <div class="timer-actions">
              <button
                v-if="!pomodoroStore.emExecucao"
                type="button"
                class="btn btn-primary"
                @click="iniciarPomodoro"
              >
                Iniciar
              </button>
              <button
                v-else
                type="button"
                class="btn btn-primary"
                @click="pomodoroStore.pausarTemporizador()"
              >
                Pausar
              </button>

              <button type="button" class="btn btn-ghost" @click="reiniciarPomodoro">
                Reiniciar
              </button>

              <button type="button" class="btn btn-ghost" @click="concluirAgora">
                Concluir fase
              </button>
            </div>
          </div>

          <p v-else-if="pomodoroStore.pomodoros.length" class="empty-text">
            Seleciona um setup acima para iniciar a sessão.
          </p>
        </section>
      </main>

      <div
        v-if="painelAtivo && !uiOculta"
        class="panel-overlay"
        tabindex="-1"
        @click.self="painelAtivo = null"
        @keydown.esc.prevent.stop="painelAtivo = null"
      >
        <aside class="side-panel card" role="dialog" aria-modal="true" aria-labelledby="active-panel-title">
          <div class="side-panel-header">
            <h2 id="active-panel-title">{{ titulosPainel[painelAtivo] }}</h2>
            <button
              type="button"
              class="close-btn"
              aria-label="Fechar painel"
              @click="painelAtivo = null"
            >
              ×
            </button>
          </div>

          <TasksPanel
            v-if="painelAtivo === 'tarefas'"
            @notify="mostrarToast"
          />

          <PomodoroSetupsPanel
            v-else-if="painelAtivo === 'pomodoros'"
            @notify="mostrarToast"
          />

          <div v-else-if="painelAtivo === 'diario'" class="placeholder-box">
            <div class="emotion-summary">
              <strong>Humor atual</strong>
              <span>{{ userStore.userEmotion }}</span>
            </div>
            <div class="emotion-summary">
              <strong>Sequência diária</strong>
              <span>{{ userStore.streakDiario }} dias</span>
            </div>
            <button type="button" class="btn btn-primary" @click="checkInAberto = true">
              Mudar humor
            </button>
          </div>

          <div v-else-if="painelAtivo === 'ambiente'" class="placeholder-box">
            <div class="env-list">
              <div class="env-item active">
                <strong>Secretária</strong>
                <span>Ativo</span>
              </div>
              <div class="env-item locked">
                <strong>Floresta com Chuva</strong>
                <span>Em breve</span>
              </div>
              <div class="env-item locked">
                <strong>Noite</strong>
                <span>Em breve</span>
              </div>
            </div>
            <p class="empty-text">
              A loja com moedas (<code>userCoins</code>) e o misturador de sons (chuva, café, Lo-Fi e ruído branco) entram neste painel.
            </p>
          </div>
        </aside>
      </div>
    </div>

    <div v-if="toastMsg && !uiOculta" class="toast" :class="{ error: toastErro }">
      {{ toastMsg }}
    </div>

    <DailyCheckInModal
      :open="checkInAberto"
      @close="checkInAberto = false"
    />
  </div>
</template>

<style scoped>
.dashboard-bg {
  width: 100%;
  height: 100vh;
  min-height: 680px;
  padding: 10px;
  overflow: hidden;
  position: relative;
  background:
    linear-gradient(rgba(189, 208, 220, 0.1), rgba(189, 208, 220, 0.08)),
    url('/assets/Study.png') center / cover no-repeat fixed;
}

.layout {
  position: relative;
  width: 100%;
  height: 100%;
  max-width: 1800px;
  margin: 0 auto;
}

.sidebar {
  position: absolute;
  z-index: 3;
  top: 0;
  bottom: 0;
  left: 0;
  width: 64px;
  padding: 14px 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.side-btn {
  position: relative;
  width: 48px;
  height: 48px;
  border: 1px solid transparent;
  border-radius: 15px;
  background: rgba(255, 255, 255, 0.58);
  color: #394750;
  cursor: pointer;
  display: grid;
  place-items: center;
  box-shadow: 0 3px 10px rgba(30, 39, 56, 0.08);
  transition: background 0.16s ease, color 0.16s ease, transform 0.16s ease;
}

.side-btn svg {
  width: 23px;
  height: 23px;
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.8;
}

.side-btn:hover {
  background: rgba(255, 255, 255, 0.88);
  transform: translateY(-2px);
}

.side-btn.active {
  background: #f2c957;
  color: #26282a;
  box-shadow: 0 4px 14px rgba(141, 104, 20, 0.22);
}

.count-badge {
  position: absolute;
  top: -4px;
  right: -5px;
  min-width: 19px;
  font-size: 0.74rem;
  line-height: 19px;
  text-align: center;
  padding: 0 4px;
  border-radius: 999px;
  background: #b84a4a;
  color: #fff;
}

.sidebar-spacer {
  flex: 1;
}

.user-progress {
  display: grid;
  justify-items: center;
  gap: 4px;
  padding: 6px 0;
  color: #26343b;
}

.user-avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: rgba(255, 255, 255, 0.78);
  border: 1px solid rgba(38, 40, 42, 0.12);
  font-weight: 700;
}

.user-level {
  font-size: 0.66rem;
  font-weight: 700;
}

.xp-rail {
  width: 28px;
  height: 3px;
  border-radius: 999px;
  overflow: hidden;
  background: rgba(38, 40, 42, 0.18);
}

.xp-fill {
  display: block;
  width: 0;
  height: 100%;
  background: var(--accent);
  transition: width 0.3s ease;
}

.scene {
  position: relative;
  width: 100%;
  min-width: 0;
  height: 100%;
}

.ui-toggle {
  position: absolute;
  z-index: 4;
  top: 12px;
  right: 12px;
  width: 44px;
  height: 44px;
  border: 1px solid rgba(38, 40, 42, 0.12);
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: rgba(255, 255, 255, 0.78);
  color: #394750;
  cursor: pointer;
  box-shadow: 0 3px 10px rgba(30, 39, 56, 0.1);
  transition: background 0.16s ease, transform 0.16s ease;
}

.ui-toggle:hover {
  background: #fff;
  transform: scale(1.05);
}

.ui-toggle svg {
  width: 22px;
  height: 22px;
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.8;
}

.focus-console {
  position: absolute;
  z-index: 2;
  top: 5%;
  left: 50%;
  width: min(100%, 540px);
  transform: translateX(-50%);
  display: grid;
  justify-items: center;
  gap: 14px;
  text-align: center;
  color: #26343b;
  text-shadow: 0 1px 2px rgba(255, 255, 255, 0.7);
}

.setup-row {
  display: flex;
  justify-content: center;
  width: min(100%, 340px);
}

.setup-row.setup-hidden {
  visibility: hidden;
}

.active-setup {
  padding: 8px 12px;
  border: 1px solid rgba(38, 40, 42, 0.12);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.78);
  color: #394750;
  font-size: 0.88rem;
  font-weight: 600;
}

.setup-select {
  max-width: 340px;
  border-color: rgba(38, 40, 42, 0.12);
  background: rgba(255, 255, 255, 0.78);
  box-shadow: 0 4px 14px rgba(30, 39, 56, 0.08);
  text-shadow: none;
}

.task-select {
  width: min(100%, 340px);
  border-color: rgba(38, 40, 42, 0.12);
  background: rgba(255, 255, 255, 0.78);
  box-shadow: 0 4px 14px rgba(30, 39, 56, 0.08);
  text-shadow: none;
}

.timer-core {
  display: grid;
  gap: 14px;
  justify-items: center;
}

.clock {
  font-size: clamp(3.4rem, 6.8vw, 5.2rem);
  font-weight: 800;
  letter-spacing: -0.03em;
  font-variant-numeric: tabular-nums;
  line-height: 1;
  text-shadow: 0 3px 12px rgba(255, 255, 255, 0.8);
}

.progress-track {
  width: 100%;
  max-width: 360px;
  height: 8px;
  border-radius: 999px;
  background: rgba(38, 40, 42, 0.12);
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: var(--accent);
  transition: width 0.5s linear;
}

.cycle-info {
  font-size: 0.88rem;
  color: #394750;
}

.timer-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  justify-content: center;
}

.side-panel {
  width: min(480px, 100%);
  max-height: calc(100vh - 48px);
  overflow-y: auto;
  align-content: start;
  padding: 22px;
  display: grid;
  gap: 14px;
}

.panel-overlay {
  position: fixed;
  z-index: 6;
  inset: 0;
  display: grid;
  place-items: center;
  overflow-y: auto;
  padding: 24px;
  background: rgba(28, 37, 42, 0.32);
  backdrop-filter: blur(3px);
  -webkit-backdrop-filter: blur(3px);
}

.side-panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.side-panel-header h2 {
  font-size: 1.05rem;
}

.close-btn {
  border: none;
  background: rgba(38, 40, 42, 0.08);
  width: 28px;
  height: 28px;
  border-radius: 8px;
  font-size: 1.2rem;
  line-height: 1;
  cursor: pointer;
}

.placeholder-box {
  display: grid;
  gap: 10px;
}

.emotion-summary {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 12px;
  border: 1px solid var(--surface-border);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.6);
  text-transform: capitalize;
}

.env-list {
  display: grid;
  gap: 8px;
}

.env-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid var(--surface-border);
  background: rgba(255, 255, 255, 0.6);
  font-size: 0.88rem;
}

.env-item.active {
  background: rgba(242, 201, 87, 0.25);
  border-color: var(--accent);
}

.env-item.locked {
  opacity: 0.65;
}

@media (max-width: 1024px) {
  .dashboard-bg {
    height: auto;
    min-height: 100vh;
    overflow: auto;
    background-attachment: scroll;
  }

  .layout {
    height: auto;
  }

  .sidebar {
    top: 0;
    right: 0;
    bottom: auto;
    width: auto;
    height: 52px;
    display: flex;
    flex-direction: row;
    justify-content: center;
    padding: 4px 0;
    gap: 8px;
  }

  .side-btn {
    width: 44px;
    height: 44px;
  }

  .sidebar-spacer {
    flex: 1;
  }

  .user-progress {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .user-level,
  .xp-rail {
    display: none;
  }

  .scene {
    min-height: 640px;
  }

  .focus-console {
    top: 22%;
    width: min(100%, 500px);
  }

  .scene-mascot {
    bottom: 0;
  }

}

@media (max-width: 520px) {
  .dashboard-bg {
    padding: 8px;
    background-position: center;
  }

  .layout {
    height: auto;
  }

  .sidebar {
    gap: 5px;
  }

  .side-btn {
    width: 40px;
    height: 40px;
    border-radius: 13px;
  }

  .side-btn svg {
    width: 21px;
    height: 21px;
  }

  .user-avatar {
    width: 30px;
    height: 30px;
  }

  .focus-console {
    top: 14%;
    gap: 10px;
  }

  .panel-overlay {
    padding: 12px;
  }

  .side-panel {
    padding: 16px;
  }

  .clock {
    font-size: clamp(3.2rem, 15vw, 4.6rem);
  }

  .timer-actions {
    gap: 6px;
  }

  .timer-actions .btn {
    padding: 7px 9px;
    font-size: 0.8rem;
  }
}
</style>