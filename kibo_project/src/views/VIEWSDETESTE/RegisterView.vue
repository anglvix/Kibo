<script setup>
import { ref } from 'vue'
import { useUserStore } from '../../stores/user'
import { useRouter } from 'vue-router'

const userStore = useUserStore()
const router = useRouter()

const nickname = ref('')
const email = ref('')
const password = ref('')
const mensagem = ref('')
const sucesso = ref(false)
const carregando = ref(false)

async function registar() {
  mensagem.value = ''
  sucesso.value = false
  carregando.value = true

  try {
    const resultado = await userStore.register(
      nickname.value,
      email.value,
      password.value
    )

    mensagem.value = resultado.message
    sucesso.value = resultado.success

    if (resultado.success) {
      // Depois de registar, manda para o login
      setTimeout(() => {
        router.push({ name: 'login' })
      }, 1200)
    }
  } finally {
    carregando.value = false
  }
}
</script>

<template>
  <main class="auth-page">
    <section class="auth-card">
      <h1>Criar conta</h1>
      <p class="subtitle">Junta-te ao Kibo</p>

      <form @submit.prevent="registar">
        <div class="field">
          <label for="nickname">Nickname</label>
          <input
            id="nickname"
            v-model="nickname"
            type="text"
            placeholder="O teu nome de utilizador"
            required
            autocomplete="username"
          />
        </div>

        <div class="field">
          <label for="email">Email</label>
          <input
            id="email"
            v-model="email"
            type="email"
            placeholder="o.teu@email.com"
            required
            autocomplete="email"
          />
        </div>

        <div class="field">
          <label for="password">Palavra-passe</label>
          <input
            id="password"
            v-model="password"
            type="password"
            placeholder="Mínimo 6 caracteres"
            required
            minlength="6"
            autocomplete="new-password"
          />
        </div>

        <button type="submit" :disabled="carregando">
          {{ carregando ? 'A registar...' : 'Registar' }}
        </button>
      </form>

      <p
        v-if="mensagem"
        class="mensagem"
        :class="{ erro: !sucesso }"
      >
        {{ mensagem }}
      </p>

      <p class="link">
        Já tens conta?
        <router-link :to="{ name: 'login' }">Faz login</router-link>
      </p>
    </section>
  </main>
</template>

<style scoped>
.auth-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #0f172a;
  padding: 1.5rem;
  font-family: system-ui, -apple-system, sans-serif;
}

.auth-card {
  width: 100%;
  max-width: 400px;
  background: #1e293b;
  border-radius: 16px;
  padding: 2rem;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
  color: #e2e8f0;
}

h1 {
  margin: 0 0 0.25rem;
  font-size: 1.75rem;
  color: #f8fafc;
}

.subtitle {
  margin: 0 0 1.75rem;
  color: #94a3b8;
  font-size: 0.95rem;
}

.field {
  margin-bottom: 1.25rem;
}

label {
  display: block;
  margin-bottom: 0.4rem;
  font-size: 0.875rem;
  color: #cbd5e1;
}

input {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid #334155;
  border-radius: 8px;
  background: #0f172a;
  color: #f1f5f9;
  font-size: 1rem;
  box-sizing: border-box;
}

input:focus {
  outline: none;
  border-color: #38bdf8;
  box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.2);
}

button {
  width: 100%;
  padding: 0.85rem;
  margin-top: 0.5rem;
  border: none;
  border-radius: 8px;
  background: #0ea5e9;
  color: white;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

button:hover:not(:disabled) {
  background: #0284c7;
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.mensagem {
  margin-top: 1rem;
  padding: 0.75rem;
  border-radius: 8px;
  background: #064e3b;
  color: #6ee7b7;
  font-size: 0.9rem;
}

.mensagem.erro {
  background: #7f1d1d;
  color: #fca5a5;
}

.link {
  margin-top: 1.5rem;
  text-align: center;
  font-size: 0.9rem;
  color: #94a3b8;
}

.link a {
  color: #38bdf8;
  text-decoration: none;
  font-weight: 500;
}

.link a:hover {
  text-decoration: underline;
}
</style>
