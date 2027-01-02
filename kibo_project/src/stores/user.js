
import { defineStore } from 'pinia'
import { get, post, patch } from '../api/api.js'
import { useConquistaStore } from './conquistas.js'

const API_URL = 'http://localhost:3000'
const ENDPOINT = 'users'

// XP total necessário para atingir determinado nível
function xpNecessario(nivel) {
  return 25 * nivel * (nivel + 3)
}

// Calcula o nível correspondente ao XP atual
function calcularNivel(xp) {
  let nivel = 0

  while (xp >= xpNecessario(nivel + 1)) {
    nivel++
  }

  return nivel
}

// Calcula as moedas recebidas por atingir um nível
function moedasPorNivel(nivel) {
  return 10 + (nivel * 10)
}

// Calcula as moedas acumuladas até determinado nível
function calcularMoedas(nivel) {
  let moedas = 0

  for (let i = 1; i <= nivel; i++) {
    moedas += moedasPorNivel(i)
  }

  return moedas
}

function dataHoje() {
  const hoje = new Date()
  const ano = hoje.getFullYear()
  const mes = String(hoje.getMonth() + 1).padStart(2, '0')
  const dia = String(hoje.getDate()).padStart(2, '0')
  return `${ano}-${mes}-${dia}`
}

function dataOntem() {
  const ontem = new Date()
  ontem.setDate(ontem.getDate() - 1)
  const ano = ontem.getFullYear()
  const mes = String(ontem.getMonth() + 1).padStart(2, '0')
  const dia = String(ontem.getDate()).padStart(2, '0')
  return `${ano}-${mes}-${dia}`
}

export const useUserStore = defineStore('user', {
  state: () => ({
    user: JSON.parse(localStorage.getItem('user')) || null,
    userEmotion: localStorage.getItem('kiboUserEmotion') || 'neutral',
    lastCheckInDate: localStorage.getItem('kiboLastCheckInDate') || null,
    streakDiario: Number(localStorage.getItem('kiboStreakDiario')) || 0
  }),

  actions: {
    // REGISTO
    async register(nickname, email, password) {
      try {
        if (!email.includes('@')) {
          return {
            success: false,
            message: 'O email tem de conter o símbolo @.'
          }
        }

        if (password.length < 6) {
          return {
            success: false,
            message: 'A palavra-passe deve ter pelo menos 6 caracteres.'
          }
        }

        const users = await get(
          API_URL,
          `${ENDPOINT}?email=${encodeURIComponent(email)}`
        )

        if (users.length > 0) {
          return {
            success: false,
            message: 'Este email já está registado. Utiliza outro email.'
          }
        }

        const newUser = {
          nickname,
          email,
          password,
          xp: 0,
          nivel: 0,
          moedas: 0
        }

        await post(API_URL, ENDPOINT, newUser)

        return {
          success: true,
          message: 'Registo efetuado com sucesso!'
        }
      } catch (error) {
        return {
          success: false,
          message: 'Erro ao efetuar registo. Verifica o JSON Server.'
        }
      }
    },

    // LOGIN
    async login(email, password) {
      try {
        const users = await get(
          API_URL,
          `${ENDPOINT}?email=${encodeURIComponent(email)}`
        )

        const foundUser = users.find(
          user => user.password === password
        )

        if (!foundUser) {
          return {
            success: false,
            message: 'Email ou palavra-passe incorretos.'
          }
        }

        const xp = Number(foundUser.xp) || 0

        // Compatibilidade com utilizadores já registados
        const nivel = foundUser.nivel === undefined
          ? calcularNivel(xp)
          : Number(foundUser.nivel) || 0

        const moedas = foundUser.moedas === undefined
          ? calcularMoedas(nivel)
          : Number(foundUser.moedas) || 0

        // Guarda os novos campos na API, se ainda não existirem
        if (
          foundUser.nivel === undefined ||
          foundUser.moedas === undefined
        ) {
          await patch(
            API_URL,
            `${ENDPOINT}/${foundUser.id}`,
            { nivel, moedas }
          )
        }

        this.user = {
          id: foundUser.id,
          nickname: foundUser.nickname,
          email: foundUser.email,
          xp,
          nivel,
          moedas
        }

        localStorage.setItem('user', JSON.stringify(this.user))
        this.userEmotion = foundUser.userEmotion || 'neutral'
        this.lastCheckInDate = foundUser.lastCheckInDate || null
        this.streakDiario = Number(foundUser.streakDiario) || 0
        localStorage.setItem('kiboUserEmotion', this.userEmotion)
        localStorage.setItem('kiboLastCheckInDate', this.lastCheckInDate || '')
        localStorage.setItem('kiboStreakDiario', String(this.streakDiario))

        return {
          success: true,
          message: 'Login efetuado com sucesso!'
        }
      } catch (error) {
        return {
          success: false,
          message: 'Erro ao efetuar login. Verifica o JSON Server.'
        }
      }
    },

    // ADICIONAR XP
    async adicionarXP(quantidade = 10) {
      try {
        if (!this.user) {
          return {
            success: false,
            message: 'Tens de iniciar sessão.'
          }
        }

        const user = await get(
          API_URL,
          `${ENDPOINT}/${this.user.id}`
        )

        const xpAnterior = Number(user.xp) || 0
        const novoXP = xpAnterior + quantidade

        const nivelAnterior = Number(user.nivel) || 0
        const novoNivel = calcularNivel(novoXP)

        // Calcula as moedas recebidas pelos novos níveis
        let moedasGanhas = 0

        for (
          let i = nivelAnterior + 1;
          i <= novoNivel;
          i++
        ) {
          moedasGanhas += moedasPorNivel(i)
        }

        const novasMoedas =
          (Number(user.moedas) || 0) + moedasGanhas

        await patch(
          API_URL,
          `${ENDPOINT}/${this.user.id}`,
          {
            xp: novoXP,
            nivel: novoNivel,
            moedas: novasMoedas
          }
        )

        this.user.xp = novoXP
        this.user.nivel = novoNivel
        this.user.moedas = novasMoedas

        localStorage.setItem('user', JSON.stringify(this.user))

        // Verifica as conquistas de nível quando o utilizador sobe de nível
        if (novoNivel > nivelAnterior) {
          try {
            const conquistaStore = useConquistaStore()

            await conquistaStore.verificarConquistas()
          } catch (error) {
            console.error(
              'Erro ao verificar conquistas de nível:',
              error
            )
          }
        }

        return {
          success: true,
          xp: novoXP,
          nivel: novoNivel,
          moedas: novasMoedas,
          moedasGanhas,
          subiuNivel: novoNivel > nivelAnterior,
          message: novoNivel > nivelAnterior
            ? `Ganhaste ${quantidade} XP e subiste para o nível ${novoNivel}! Recebeste ${moedasGanhas} moedas!`
            : `Ganhaste ${quantidade} XP!`
        }
      } catch (error) {
        return {
          success: false,
          message: 'Não foi possível guardar o XP.'
        }
      }
    },

    async AddUserEmotion(emotion) {
      const supported = ['neutral', 'feliz', 'cansado', 'ansioso', 'exausto']
      if (!supported.includes(emotion)) {
        return {
          success: false,
          message: 'O humor selecionado não é válido.'
        }
      }

      const hoje = dataHoje()
      const lastDate = this.lastCheckInDate

      this.userEmotion = emotion

      if (lastDate !== hoje) {
        if (lastDate === dataOntem()) {
          this.streakDiario += 1
        } else {
          this.streakDiario = 1
        }
        this.lastCheckInDate = hoje
      }

      localStorage.setItem('kiboUserEmotion', this.userEmotion)
      localStorage.setItem('kiboLastCheckInDate', this.lastCheckInDate || '')
      localStorage.setItem('kiboStreakDiario', String(this.streakDiario))

      if (this.user?.id) {
        try {
          await patch(
            API_URL,
            `${ENDPOINT}/${this.user.id}`,
            {
              userEmotion: this.userEmotion,
              lastCheckInDate: this.lastCheckInDate,
              streakDiario: this.streakDiario
            }
          )

          this.user.userEmotion = this.userEmotion
          this.user.lastCheckInDate = this.lastCheckInDate
          this.user.streakDiario = this.streakDiario
          localStorage.setItem('user', JSON.stringify(this.user))
        } catch (error) {
          return {
            success: false,
            persistedLocally: true,
            message: 'Humor atualizado, mas não foi possível sincronizá-lo com o servidor.'
          }
        }
      }

      return {
        success: true,
        message: 'Humor diário atualizado.',
        streakDiario: this.streakDiario
      }
    },

    // LOGOUT
    logout() {
      this.user = null
      localStorage.removeItem('user')
    }
  }
})
