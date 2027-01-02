
import { defineStore } from 'pinia'
import { get, post, put, patch, del } from '../api/api.js'
import { useUserStore } from './user.js'
import { useConquistaStore } from './conquistas.js'

const API_URL = 'http://localhost:3000'
const ENDPOINT = 'pomodoros'
const XP_PER_FOCUS = 10

export const usePomodoroStore = defineStore('pomodoro', {
  state: () => ({
    pomodoros: [],
    currentPomodoro: null,

    tempoRestante: 0,
    fase: 'foco',
    emExecucao: false,
    temporizador: null,

    cicloAtual: 0,
    totalCiclos: 4,

    xpGanho: 0,
    carregando: false,
    erro: null
  }),

  getters: {
    tempoFormatado: (state) => {
      const minutos = Math.floor(state.tempoRestante / 60)
      const segundos = state.tempoRestante % 60

      return `${String(minutos).padStart(2, '0')}:${String(segundos).padStart(2, '0')}`
    },

    pomodorosAtivos: (state) => {
      return state.pomodoros.filter(p => p.status)
    },

    progresso: (state) => {
      if (!state.currentPomodoro) return 0

      const duracao = state.currentPomodoro[
        state.fase === 'foco'
          ? 'foco'
          : state.fase === 'pausaCurta'
            ? 'pausaCurta'
            : 'pausaLonga'
      ] * 60

      return duracao
        ? ((duracao - state.tempoRestante) / duracao) * 100
        : 0
    }
  },

  actions: {
    async carregarPomodoros(userId) {
      this.carregando = true

      try {
        this.pomodoros = await get(
          API_URL,
          `${ENDPOINT}?user_id=${encodeURIComponent(userId)}`
        )

        return this.pomodoros
      } catch (error) {
        this.erro = 'Erro ao carregar os Pomodoros.'
        return []
      } finally {
        this.carregando = false
      }
    },

    async criarPomodoro(dados, userId) {
      try {
        if (!userId || !dados.nomeSetup?.trim()) {
          throw new Error('Preenche os dados do setup.')
        }

        // Atualizar a lista a partir da API
        const pomodorosDoUser = await get(
          API_URL,
          `${ENDPOINT}?user_id=${encodeURIComponent(userId)}`
        )

        this.pomodoros = pomodorosDoUser

        // Verificar nomes repetidos do mesmo utilizador
        const nomeExiste = this.pomodoros.some(p =>
          String(p.user_id) === String(userId) &&
          String(p.nomeSetup).toLowerCase() ===
          dados.nomeSetup.trim().toLowerCase()
        )

        if (nomeExiste) {
          throw new Error('Já tens um setup com este nome.')
        }

        const foco = Number(dados.foco)
        const pausaCurta = Number(dados.pausaCurta)
        const pausaLonga = Number(dados.pausaLonga)

        if (![foco, pausaCurta, pausaLonga].every(
          n => Number.isInteger(n) && n > 0
        )) {
          throw new Error('Os tempos devem ser números inteiros positivos.')
        }

        const novo = await post(API_URL, ENDPOINT, {
          nomeSetup: dados.nomeSetup.trim(),
          foco,
          pausaCurta,
          pausaLonga,
          status: false,
          user_id: userId
        })

        this.pomodoros.push(novo)

        return {
          success: true,
          message: 'Setup criado com sucesso!'
        }
      } catch (error) {
        return {
          success: false,
          message: error.message
        }
      }
    },

    async editarPomodoro(id, dados) {
      try {
        const setup = this.pomodoros.find(p => p.id == id)

        if (!setup) throw new Error('Setup não encontrado.')

        if (this.currentPomodoro?.id == id) {
          throw new Error('Não podes editar um setup ativo.')
        }

        const atualizado = {
          ...setup,
          nomeSetup: dados.nomeSetup.trim(),
          foco: Number(dados.foco),
          pausaCurta: Number(dados.pausaCurta),
          pausaLonga: Number(dados.pausaLonga)
        }

        if (
          !atualizado.nomeSetup ||
          ![
            atualizado.foco,
            atualizado.pausaCurta,
            atualizado.pausaLonga
          ].every(n => Number.isInteger(n) && n > 0)
        ) {
          throw new Error('Verifica os dados introduzidos.')
        }

        // Atualizar lista a partir da API
        const pomodorosDoUser = await get(
          API_URL,
          `${ENDPOINT}?user_id=${encodeURIComponent(setup.user_id)}`
        )

        this.pomodoros = pomodorosDoUser

        // Verificar nomes repetidos, excluindo o próprio setup
        const nomeExiste = this.pomodoros.some(p =>
          p.id != id &&
          String(p.user_id) === String(setup.user_id) &&
          String(p.nomeSetup).toLowerCase() ===
          atualizado.nomeSetup.toLowerCase()
        )

        if (nomeExiste) {
          throw new Error('Já tens um setup com este nome.')
        }

        const resultado = await put(
          API_URL,
          `${ENDPOINT}/${id}`,
          atualizado
        )

        const index = this.pomodoros.findIndex(p => p.id == id)
        this.pomodoros[index] = resultado

        return {
          success: true,
          message: 'Setup atualizado!'
        }
      } catch (error) {
        return {
          success: false,
          message: error.message
        }
      }
    },

    async ativarPomodoro(id, userId) {
      try {
        const setup = this.pomodoros.find(
          p => p.id == id &&
          String(p.user_id) === String(userId)
        )

        if (!setup) throw new Error('Setup não encontrado.')

        if (this.emExecucao) {
          throw new Error('Pausa o temporizador primeiro.')
        }

        for (const p of this.pomodoros) {
          if (p.status) {
            await patch(API_URL, `${ENDPOINT}/${p.id}`, {
              status: false
            })

            p.status = false
          }
        }

        await patch(API_URL, `${ENDPOINT}/${id}`, { status: true })
        setup.status = true

        this.pararTemporizador()
        this.currentPomodoro = setup
        this.fase = 'foco'
        this.tempoRestante = setup.foco * 60
        this.cicloAtual = 0
        this.xpGanho = 0

        return {
          success: true,
          message: 'Pomodoro ativado!'
        }
      } catch (error) {
        return {
          success: false,
          message: error.message
        }
      }
    },

    async eliminarPomodoro(id, userId) {
      try {
        const setup = this.pomodoros.find(
          p => p.id == id &&
          String(p.user_id) === String(userId)
        )

        if (!setup) throw new Error('Setup não encontrado.')

        if (this.currentPomodoro?.id == id) {
          await this.terminarPomodoro()
        }

        await del(API_URL, `${ENDPOINT}/${id}`)

        this.pomodoros = this.pomodoros.filter(p => p.id != id)

        return {
          success: true,
          message: 'Setup eliminado!'
        }
      } catch (error) {
        return {
          success: false,
          message: error.message
        }
      }
    },

    iniciarTemporizador() {
      if (!this.currentPomodoro || this.emExecucao) return

      if (this.tempoRestante <= 0) {
        this.tempoRestante = this.obterDuracaoFase()
      }

      this.emExecucao = true

      this.temporizador = setInterval(() => {
        this.tempoRestante--

        if (this.tempoRestante <= 0) {
          this.concluirFase()
        }
      }, 1000)

      return { success: true }
    },

    pausarTemporizador() {
      this.pararTemporizador()
    },

    pararTemporizador() {
      clearInterval(this.temporizador)
      this.temporizador = null
      this.emExecucao = false
    },

    retomarTemporizador() {
      return this.iniciarTemporizador()
    },

    reiniciarTemporizador() {
      this.pararTemporizador()

      if (this.currentPomodoro) {
        this.tempoRestante = this.obterDuracaoFase()
      }
    },

    obterDuracaoFase() {
      if (!this.currentPomodoro) return 0

      return this.currentPomodoro[
        this.fase === 'foco'
          ? 'foco'
          : this.fase === 'pausaCurta'
            ? 'pausaCurta'
            : 'pausaLonga'
      ] * 60
    },

    async concluirFase() {
      this.pararTemporizador()
      this.tempoRestante = 0

      if (this.fase === 'foco') {
        return await this.concluirFoco()
      }

      this.fase = 'foco'
      this.tempoRestante = this.currentPomodoro.foco * 60

      return {
        success: true,
        message: 'Pausa concluída. Hora de voltar ao foco!'
      }
    },

    async concluirFoco() {
      if (!this.currentPomodoro || this.fase !== 'foco') {
        return { success: false }
      }

      this.cicloAtual++

      if (this.cicloAtual % this.totalCiclos === 0) {
        this.fase = 'pausaLonga'
        this.tempoRestante = this.currentPomodoro.pausaLonga * 60
      } else {
        this.fase = 'pausaCurta'
        this.tempoRestante = this.currentPomodoro.pausaCurta * 60
      }

      const userStore = useUserStore()
      const resultado = await userStore.adicionarXP(XP_PER_FOCUS)

      if (resultado.success) {
        this.xpGanho += XP_PER_FOCUS

        // Contabilizar sessões de foco concluídas.
        const chave = `sessoesFoco_${userStore.user.id}`

        const sessoesAnteriores = Number(
          localStorage.getItem(chave)
        ) || 0

        const totalSessoes = sessoesAnteriores + 1

        localStorage.setItem(chave, totalSessoes)

        // Verificar conquistas de Pomodoro.
        const conquistaStore = useConquistaStore()

        await conquistaStore.verificarConquistas({
          sessoesFoco: totalSessoes
        })
      }

      return {
        success: true,
        xp: resultado.success ? XP_PER_FOCUS : 0,
        xpGuardado: resultado.success,
        message: resultado.success
          ? 'Foco concluído! Ganhaste 10 XP.'
          : 'Foco concluído, mas não foi possível guardar o XP.'
      }
    },

    async terminarPomodoro() {
      this.pararTemporizador()

      if (this.currentPomodoro) {
        const id = this.currentPomodoro.id

        await patch(API_URL, `${ENDPOINT}/${id}`, {
          status: false
        })

        const setup = this.pomodoros.find(p => p.id == id)

        if (setup) {
          setup.status = false
        }
      }

      this.currentPomodoro = null
      this.tempoRestante = 0
      this.fase = 'foco'
      this.cicloAtual = 0
    }
  }
})
