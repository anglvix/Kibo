
import { defineStore } from 'pinia'
import { get, post, put, del } from '../api/api.js'
import { useUserStore } from './user.js'

const API_URL = 'http://localhost:3000'
const ENDPOINT = 'categorias'
const ENDPOINT_TAREFAS = 'tarefas'

export const useCategoriaStore = defineStore('categoria', {
  state: () => ({
    categorias: [],
    carregando: false,
    erro: null
  }),

  getters: {
    categoriasAtivas: (state) => {
      return state.categorias
    }
  },

  actions: {
    // Carregar categorias do utilizador autenticado
    async carregarCategorias() {
      const userStore = useUserStore()

      if (!userStore.user) {
        this.categorias = []
        return []
      }

      this.carregando = true

      try {
        this.categorias = await get(
          API_URL,
          `${ENDPOINT}?user_id=${encodeURIComponent(userStore.user.id)}`
        )

        return this.categorias
      } catch (error) {
        this.erro = 'Erro ao carregar as categorias.'
        return []
      } finally {
        this.carregando = false
      }
    },

    // Criar categoria
    async criarCategoria(dados) {
      try {
        const userStore = useUserStore()

        if (!userStore.user) {
          throw new Error('Tens de iniciar sessão.')
        }

        const nome = dados.nome?.trim()
        const descricao = dados.descricao?.trim() || ''

        if (!nome) {
          throw new Error('Introduz o nome da categoria.')
        }

        // Consultar categorias guardadas na API
        const categoriasDoUser = await get(
          API_URL,
          `${ENDPOINT}?user_id=${encodeURIComponent(userStore.user.id)}`
        )

        this.categorias = categoriasDoUser

        // Verificar se já existe uma categoria com o mesmo nome
        const nomeExiste = this.categorias.some(c =>
          c.nome.toLowerCase() === nome.toLowerCase()
        )

        if (nomeExiste) {
          throw new Error('Esta categoria já foi criada.')
        }

        const novaCategoria = await post(API_URL, ENDPOINT, {
          nome,
          descricao,
          user_id: userStore.user.id
        })

        this.categorias.push(novaCategoria)

        return {
          success: true,
          message: 'Categoria criada com sucesso!'
        }
      } catch (error) {
        return {
          success: false,
          message: error.message
        }
      }
    },

    // Editar categoria
    async editarCategoria(id, dados) {
      try {
        const userStore = useUserStore()

        if (!userStore.user) {
          throw new Error('Tens de iniciar sessão.')
        }

        const categoriasDoUser = await get(
          API_URL,
          `${ENDPOINT}?user_id=${encodeURIComponent(userStore.user.id)}`
        )

        this.categorias = categoriasDoUser

        const categoria = this.categorias.find(c => c.id == id)

        if (!categoria) {
          throw new Error('Categoria não encontrada.')
        }

        const nome = dados.nome?.trim()
        const descricao = dados.descricao?.trim() || ''

        if (!nome) {
          throw new Error('Introduz o nome da categoria.')
        }

        // Verificar nomes repetidos, excluindo a própria categoria
        const nomeExiste = this.categorias.some(c =>
          c.id != id &&
          c.nome.toLowerCase() === nome.toLowerCase()
        )

        if (nomeExiste) {
          throw new Error('Já tens uma categoria com este nome.')
        }

        const categoriaAtualizada = {
          ...categoria,
          nome,
          descricao
        }

        const resultado = await put(
          API_URL,
          `${ENDPOINT}/${id}`,
          categoriaAtualizada
        )

        const index = this.categorias.findIndex(c => c.id == id)
        this.categorias[index] = resultado

        return {
          success: true,
          message: 'Categoria atualizada com sucesso!'
        }
      } catch (error) {
        return {
          success: false,
          message: error.message
        }
      }
    },

    // Eliminar categoria
    async eliminarCategoria(id) {
      try {
        const userStore = useUserStore()

        if (!userStore.user) {
          throw new Error('Tens de iniciar sessão.')
        }

        // Confirmar que a categoria pertence ao utilizador
        const categoriasDoUser = await get(
          API_URL,
          `${ENDPOINT}?user_id=${encodeURIComponent(userStore.user.id)}`
        )

        this.categorias = categoriasDoUser

        const categoria = this.categorias.find(c => c.id == id)

        if (!categoria) {
          throw new Error('Categoria não encontrada.')
        }

        // Verificar se existem tarefas associadas
        const tarefas = await get(
          API_URL,
          `${ENDPOINT_TAREFAS}?categoria_id=${encodeURIComponent(id)}`
        )

        if (tarefas.length > 0) {
          throw new Error(
            'Não podes eliminar esta categoria porque tem tarefas associadas.'
          )
        }

        await del(API_URL, `${ENDPOINT}/${id}`)

        this.categorias = this.categorias.filter(c => c.id != id)

        return {
          success: true,
          message: 'Categoria eliminada com sucesso!'
        }
      } catch (error) {
        return {
          success: false,
          message: error.message
        }
      }
    }
  }
})
