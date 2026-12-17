
import { defineStore } from 'pinia'

const API_URL = 'http://localhost:3000/users'

export const useUserStore = defineStore('user', {
  state: () => ({
    user: JSON.parse(localStorage.getItem('user')) || null
  }),

  actions: {
    // REGISTO
    async register(nickname, email, password) {
      try {
        // Validar email
        if (!email.includes('@')) {
          return {
            success: false,
            message: 'O email tem de conter o símbolo @.'
          }
        }

        // Validar password
        if (password.length < 6) {
          return {
            success: false,
            message: 'A palavra-passe deve ter pelo menos 6 caracteres.'
          }
        }

        // Verificar se o email já existe
        const response = await fetch(
          `${API_URL}?email=${encodeURIComponent(email)}`
        )

        if (!response.ok) throw new Error()

        const users = await response.json()

        if (users.length > 0) {
          return {
            success: false,
            message: 'Este email já está registado. Utiliza outro email.'
          }
        }

        // Criar utilizador
        const newUser = {
          nickname,
          email,
          password
        }

        const createResponse = await fetch(API_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(newUser)
        })

        if (!createResponse.ok) throw new Error()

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
        const response = await fetch(
          `${API_URL}?email=${encodeURIComponent(email)}`
        )

        if (!response.ok) throw new Error()

        const users = await response.json()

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
          email: foundUser.email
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

    // LOGOUT
    logout() {
      this.user = null
      localStorage.removeItem('user')
    }
  }
})
