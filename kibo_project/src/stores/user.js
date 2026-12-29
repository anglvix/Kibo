
import { defineStore } from 'pinia'
import { get, post, patch } from '../api/api.js'

const API_URL = 'http://localhost:3000'
const ENDPOINT = 'users'

export const useUserStore = defineStore('user', {
  state: () => ({
    user: JSON.parse(localStorage.getItem('user')) || null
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
          xp: 0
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

        this.user = {
          id: foundUser.id,
          nickname: foundUser.nickname,
          email: foundUser.email,
          xp: Number(foundUser.xp) || 0
        }

        localStorage.setItem('user', JSON.stringify(this.user))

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

        const users = await get(
          API_URL,
          `${ENDPOINT}/${this.user.id}`
        )

        const novoXP = (Number(users.xp) || 0) + quantidade

        await patch(
          API_URL,
          `${ENDPOINT}/${this.user.id}`,
          { xp: novoXP }
        )

        this.user.xp = novoXP
        localStorage.setItem('user', JSON.stringify(this.user))

        return {
          success: true,
          xp: novoXP,
          message: `Ganhaste ${quantidade} XP!`
        }
      } catch (error) {
        return {
          success: false,
          message: 'Não foi possível guardar o XP.'
        }
      }
    },

    // LOGOUT
    logout() {
      this.user = null
      localStorage.removeItem('user')
    }
  }
})
