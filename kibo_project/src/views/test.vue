
<script setup>
import { ref } from 'vue'
import { useUserStore } from '../stores/user'

const userStore = useUserStore()

// Campos de registo
const nicknameRegisto = ref('')
const emailRegisto = ref('')
const passwordRegisto = ref('')

// Campos de login
const emailLogin = ref('')
const passwordLogin = ref('')

// Mensagens
const mensagemRegisto = ref('')
const mensagemLogin = ref('')

// REGISTAR
async function registar() {
  const resultado = await userStore.register(
    nicknameRegisto.value,
    emailRegisto.value,
    passwordRegisto.value
  )

  mensagemRegisto.value = resultado.message
}

// LOGIN
async function login() {
  const resultado = await userStore.login(
    emailLogin.value,
    passwordLogin.value
  )

  mensagemLogin.value = resultado.message
}

// LOGOUT
function logout() {
  userStore.logout()
  mensagemLogin.value = 'Sessão terminada!'
}
</script>

<template>
  <div>
    <hr />

    <h2>Registo</h2>

    <input v-model="nicknameRegisto" placeholder="Nickname" />
    <input v-model="emailRegisto" placeholder="Email" />
    <input v-model="passwordRegisto" type="password" placeholder="Password" />

    <button @click="registar">Registar</button>

    <p>{{ mensagemRegisto }}</p>

    <hr />

    <h2>Login</h2>

    <input v-model="emailLogin" placeholder="Email" />
    <input v-model="passwordLogin" type="password" placeholder="Password" />

    <button @click="login">Entrar</button>
    <button @click="logout">Logout</button>

    <p>{{ mensagemLogin }}</p>

    <div v-if="userStore.user">
      <h3>Utilizador autenticado!</h3>
      <p>Nickname: {{ userStore.user.nickname }}</p>
      <p>Email: {{ userStore.user.email }}</p>
    </div>
  </div>
</template>
