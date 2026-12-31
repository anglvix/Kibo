<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/user.js'

const router = useRouter()
const userStore = useUserStore()

const modo = ref('login')
const nickname = ref('')
const email = ref('')
const password = ref('')
const mensagem = ref('')
const isErro = ref(false)
const carregando = ref(false)

function mudarModo(novoModo) {
  if (modo.value === novoModo) return
  modo.value = novoModo
  mensagem.value = ''
  isErro.value = false
}

async function submeter() {
  mensagem.value = ''
  isErro.value = false
  carregando.value = true

  const emailLimpo = email.value.trim()
  const nicknameLimpo = nickname.value.trim()

  try {
    if (modo.value === 'login') {
      const res = await userStore.login(emailLimpo, password.value)

      if (!res.success) {
        isErro.value = true
        mensagem.value = res.message
        return
      }

      router.push({ name: 'home' })
      return
    }

    if (!nicknameLimpo) {
      isErro.value = true
      mensagem.value = 'Introduz um nickname.'
      return
    }

    const res = await userStore.register(
      nicknameLimpo,
      emailLimpo,
      password.value
    )

    if (!res.success) {
      isErro.value = true
      mensagem.value = res.message
      return
    }

    const loginRes = await userStore.login(emailLimpo, password.value)

    if (loginRes.success) {
      router.push({ name: 'home' })
    } else {
      modo.value = 'login'
      mensagem.value = 'Conta criada com sucesso! Inicia sessão para continuar.'
    }
  } finally {
    carregando.value = false
  }
}
</script>

<template>
  <main class="auth-bg">
    <section class="auth-card card">
      <div class="auth-header">
        <span class="kibo-badge">Kibo</span>
        <h1>{{ modo === 'login' ? 'Bem-vindo de volta' : 'Cria o teu refúgio' }}</h1>
        <p class="subtitle">
          {{
            modo === 'login'
              ? 'Entra para continuar o teu foco ao teu ritmo.'
              : 'Regista-te para acompanhar tarefas, pausas e evolução.'
          }}
        </p>
      </div>

      <div class="tabs" role="tablist" aria-label="Modo de autenticação">
        <button
          type="button"
          role="tab"
          :aria-selected="modo === 'login'"
          class="tab"
          :class="{ active: modo === 'login' }"
          @click="mudarModo('login')"
        >
          Entrar
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="modo === 'register'"
          class="tab"
          :class="{ active: modo === 'register' }"
          @click="mudarModo('register')"
        >
          Criar conta
        </button>
      </div>

      <form class="auth-form" @submit.prevent="submeter">
        <div v-if="modo === 'register'" class="form-group">
          <label for="nickname">Nickname</label>
          <input
            id="nickname"
            v-model="nickname"
            type="text"
            class="field"
            placeholder="Ex.: Sofia"
            autocomplete="username"
            required
          />
        </div>

        <div class="form-group">
          <label for="email">Email</label>
          <input
            id="email"
            v-model="email"
            type="email"
            class="field"
            placeholder="o.teu@email.com"
            autocomplete="email"
            required
          />
        </div>

        <div class="form-group">
          <label for="password">Palavra-passe</label>
          <input
            id="password"
            v-model="password"
            type="password"
            class="field"
            :placeholder="modo === 'register' ? 'Mínimo 6 caracteres' : '••••••••'"
            :autocomplete="modo === 'login' ? 'current-password' : 'new-password'"
            :minlength="modo === 'register' ? 6 : undefined"
            required
          />
        </div>

        <p v-if="mensagem" class="feedback" :class="{ erro: isErro }">
          {{ mensagem }}
        </p>

        <button type="submit" class="btn btn-primary submit-btn" :disabled="carregando">
          {{
            carregando
              ? modo === 'login'
                ? 'A entrar...'
                : 'A registar...'
              : modo === 'login'
                ? 'Entrar'
                : 'Criar conta'
          }}
        </button>
      </form>

      <p class="switch-text">
        <template v-if="modo === 'login'">
          Ainda não tens conta?
          <button type="button" class="switch-link" @click="mudarModo('register')">
            Regista-te
          </button>
        </template>
        <template v-else>
          Já tens conta?
          <button type="button" class="switch-link" @click="mudarModo('login')">
            Entra aqui
          </button>
        </template>
      </p>
    </section>
  </main>
</template>

<style scoped>
.auth-bg {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
}

.auth-card {
  width: min(100%, 440px);
  padding: 32px;
}

.auth-header {
  margin-bottom: 22px;
  text-align: center;
}

.kibo-badge {
  display: inline-block;
  padding: 5px 12px;
  border-radius: 999px;
  background: var(--accent);
  color: var(--text-main);
  font-size: 0.8rem;
  font-weight: 700;
}

.auth-header h1 {
  margin: 14px 0 8px;
  font-size: 1.6rem;
}

.subtitle {
  color: var(--text-muted);
  line-height: 1.5;
}

.tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px;
  margin-bottom: 20px;
  padding: 4px;
  border-radius: 12px;
  background: rgba(38, 40, 42, 0.06);
}

.tab {
  padding: 10px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: var(--text-muted);
  font-weight: 600;
  cursor: pointer;
}

.tab.active {
  background: var(--surface-strong);
  color: var(--text-main);
  box-shadow: 0 2px 8px rgba(30, 39, 56, 0.1);
}

.auth-form,
.form-group {
  display: grid;
  gap: 8px;
}

.auth-form {
  gap: 16px;
}

.form-group label {
  color: var(--text-muted);
  font-size: 0.88rem;
  font-weight: 600;
}

.feedback {
  padding: 10px 12px;
  border-radius: 9px;
  background: rgba(79, 125, 100, 0.12);
  color: var(--success);
  font-size: 0.88rem;
}

.feedback.erro {
  background: rgba(184, 74, 74, 0.12);
  color: var(--danger);
}

.submit-btn {
  width: 100%;
}

.switch-text {
  margin-top: 20px;
  color: var(--text-muted);
  font-size: 0.9rem;
  text-align: center;
}

.switch-link {
  border: 0;
  background: transparent;
  color: var(--text-main);
  font: inherit;
  font-weight: 700;
  text-decoration: underline;
  cursor: pointer;
}

@media (max-width: 420px) {
  .auth-card {
    padding: 24px;
  }
}
</style>