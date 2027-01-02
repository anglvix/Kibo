
import { defineStore } from 'pinia'
import { get, post, put, patch, del } from '../api/api.js'
import { useUserStore } from './user.js'
import { useConquistaStore } from './conquistas.js'

const API_URL = 'http://localhost:3000'
const ENDPOINT = 'tarefas'
const XP_POR_TAREFA = 10

export const useTarefaStore = defineStore('tarefa', {
  state: () => ({
    tarefas: [],
    carregando: false,
    erro: null
  }),

  getters: {
    tarefasAtivas: (state) => {
      return state.tarefas
    },

    tarefasConcluidas: (state) => {
      return state.tarefas.filter(t => t.status === true)
    },

    tarefasPorFazer: (state) => {
      return state.tarefas.filter(t => t.status === false)
    }
  },

  actions: {
    async carregarTarefas() {
      const userStore = useUserStore()

      if (!userStore.user) {
        this.tarefas = []
        return []
      }

      this.carregando = true

      try {
        this.tarefas = await get(
          API_URL,
          `${ENDPOINT}?user_id=${encodeURIComponent(userStore.user.id)}`
        )

        return this.tarefas
      } catch (error) {
        this.erro = 'Erro ao carregar as tarefas.'
        return []
      } finally {
        this.carregando = false
      }
    },

    async criarTarefa(dados) {
      try {
        const userStore = useUserStore()

        if (!userStore.user) {
          throw new Error('Tens de iniciar sessão.')
        }

        const nome = dados.nome?.trim()
        const descricao = dados.descricao?.trim() || ''

        if (!nome) {
          throw new Error('Introduz o nome da tarefa.')
        }

        const novaTarefa = await post(API_URL, ENDPOINT, {
          nome,
          descricao,
          dataInicio: dados.dataInicio || '',
          dataFim: dados.dataFim || '',
          status: false,
          prioridade: dados.prioridade || 'normal',
          user_id: userStore.user.id,
          categoria_id: dados.categoria_id || null,
          xpAtribuido: false
        })

        this.tarefas.push(novaTarefa)

        return {
          success: true,
          message: 'Tarefa criada com sucesso!'
        }
      } catch (error) {
        return {
          success: false,
          message: error.message || 'Erro ao criar a tarefa.'
        }
      }
    },

    async editarTarefa(id, dados) {
      try {
        const userStore = useUserStore()

        if (!userStore.user) {
          throw new Error('Tens de iniciar sessão.')
        }

        const tarefas = await get(
          API_URL,
          `${ENDPOINT}?user_id=${encodeURIComponent(userStore.user.id)}`
        )

        this.tarefas = tarefas

        const tarefa = this.tarefas.find(t => t.id == id)

        if (!tarefa) {
          throw new Error('Tarefa não encontrada.')
        }

        const nome = dados.nome?.trim()

        if (!nome) {
          throw new Error('Introduz o nome da tarefa.')
        }

        const tarefaAtualizada = {
          ...tarefa,
          nome,
          descricao: dados.descricao?.trim() || '',
          dataInicio: dados.dataInicio || '',
          dataFim: dados.dataFim || '',
          prioridade: dados.prioridade || 'normal',
          categoria_id: dados.categoria_id || null
        }

        const resultado = await put(
          API_URL,
          `${ENDPOINT}/${id}`,
          tarefaAtualizada
        )

        const index = this.tarefas.findIndex(t => t.id == id)
        this.tarefas[index] = resultado

        return {
          success: true,
          message: 'Tarefa atualizada com sucesso!'
        }
      } catch (error) {
        return {
          success: false,
          message: error.message || 'Erro ao editar a tarefa.'
        }
      }
    },

    async alterarEstadoTarefa(id, concluida) {
      try {
        const userStore = useUserStore()

        if (!userStore.user) {
          throw new Error('Tens de iniciar sessão.')
        }

        const tarefa = await get(API_URL, `${ENDPOINT}/${id}`)

        if (String(tarefa.user_id) !== String(userStore.user.id)) {
          throw new Error('Tarefa não encontrada.')
        }

        // Só atribui XP na primeira conclusão.
        if (concluida && !tarefa.xpAtribuido) {
          const resultadoXP = await userStore.adicionarXP(XP_POR_TAREFA)

          if (!resultadoXP.success) {
            throw new Error('Não foi possível atribuir o XP.')
          }

          await patch(API_URL, `${ENDPOINT}/${id}`, {
            status: true,
            xpAtribuido: true
          })

          tarefa.status = true
          tarefa.xpAtribuido = true
        } else {
          await patch(API_URL, `${ENDPOINT}/${id}`, {
            status: concluida
          })

          tarefa.status = concluida
        }

        const index = this.tarefas.findIndex(t => t.id == id)

        if (index !== -1) {
          this.tarefas[index] = {
            ...this.tarefas[index],
            ...tarefa
          }
        }

        // Verificar conquistas quando uma tarefa é concluída.
        if (concluida) {
          const conquistaStore = useConquistaStore()

          await conquistaStore.verificarConquistas({
            tarefasConcluidas: this.tarefas.filter(
              t => t.status === true
            ).length
          })
        }

        return {
          success: true,
          message: concluida
            ? 'Tarefa concluída!'
            : 'Tarefa reaberta!'
        }
      } catch (error) {
        return {
          success: false,
          message: error.message || 'Erro ao alterar a tarefa.'
        }
      }
    },

    async eliminarTarefa(id) {
      try {
        const userStore = useUserStore()

        if (!userStore.user) {
          throw new Error('Tens de iniciar sessão.')
        }

        const tarefa = await get(API_URL, `${ENDPOINT}/${id}`)

        if (String(tarefa.user_id) !== String(userStore.user.id)) {
          throw new Error('Tarefa não encontrada.')
        }

        await del(API_URL, `${ENDPOINT}/${id}`)

        this.tarefas = this.tarefas.filter(t => t.id != id)

        return {
          success: true,
          message: 'Tarefa eliminada com sucesso!'
        }
      } catch (error) {
        return {
          success: false,
          message: error.message || 'Erro ao eliminar a tarefa.'
        }
      }
    }
  }
})
