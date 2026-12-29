
<script setup>
import { ref, onMounted } from 'vue'
import { useUserStore } from '../stores/user'
import { usePomodoroStore } from '../stores/pomodoro'

const userStore = useUserStore()
const pomodoroStore = usePomodoroStore()

// Registo
const nicknameRegisto = ref('')
const emailRegisto = ref('')
const passwordRegisto = ref('')
const mensagemRegisto = ref('')

// Login
const emailLogin = ref('')
const passwordLogin = ref('')
const mensagemLogin = ref('')

// Pomodoro
const mensagemPomodoro = ref('')
const nome = ref('Pomodoro de teste')
const tempoFoco = ref(1)
const pausaCurta = ref(1)
const pausaLonga = ref(2)

// Edição
const idEmEdicao = ref(null)
const nomeEdicao = ref('')
const focoEdicao = ref(1)
const pausaCurtaEdicao = ref(1)
const pausaLongaEdicao = ref(2)

// Carregar setups quando a página abre
onMounted(async () => {
  if (userStore.user) {
    await pomodoroStore.carregarPomodoros(userStore.user.id)
  }
})

// Registar utilizador
async function registar() {
  const resultado = await userStore.registar(
    nicknameRegisto.value,
    emailRegisto.value,
    passwordRegisto.value
  )

  mensagemRegisto.value = resultado.message
}

// Login
async function login() {
  const resultado = await userStore.login(
    emailLogin.value,
    passwordLogin.value
  )

  mensagemLogin.value = resultado.message

  if (resultado.success) {
    await pomodoroStore.carregarPomodoros(userStore.user.id)
  }
}

// Criar Pomodoro
async function criarPomodoro() {
  const resultado = await pomodoroStore.criarPomodoro({
    nomeSetup: nome.value,
    foco: Number(tempoFoco.value),
    pausaCurta: Number(pausaCurta.value),
    pausaLonga: Number(pausaLonga.value)
  }, userStore.user?.id)

  mensagemPomodoro.value = resultado.message
}

// Ativar Pomodoro
async function ativarPomodoro(id) {
  const resultado = await pomodoroStore.ativarPomodoro(
    id,
    userStore.user?.id
  )

  mensagemPomodoro.value = resultado.message
}

// Mostrar campos de edição
function iniciarEdicao(pomodoro) {
  idEmEdicao.value = pomodoro.id
  nomeEdicao.value = pomodoro.nomeSetup
  focoEdicao.value = pomodoro.foco
  pausaCurtaEdicao.value = pomodoro.pausaCurta
  pausaLongaEdicao.value = pomodoro.pausaLonga
  mensagemPomodoro.value = ''
}

// Cancelar edição
function cancelarEdicao() {
  idEmEdicao.value = null
  mensagemPomodoro.value = ''
}

// Guardar alterações
async function guardarEdicao() {
  const resultado = await pomodoroStore.editarPomodoro(
    idEmEdicao.value,
    {
      nomeSetup: nomeEdicao.value,
      foco: Number(focoEdicao.value),
      pausaCurta: Number(pausaCurtaEdicao.value),
      pausaLonga: Number(pausaLongaEdicao.value)
    }
  )

  mensagemPomodoro.value = resultado.message

  if (resultado.success) {
    idEmEdicao.value = null
  }
}

// Eliminar Pomodoro
async function eliminarPomodoro(id) {
  const resultado = await pomodoroStore.eliminarPomodoro(
    id,
    userStore.user?.id
  )

  mensagemPomodoro.value = resultado.message
}

// Logout
function logout() {
  userStore.logout()
  pomodoroStore.pararTemporizador()
  pomodoroStore.currentPomodoro = null
  pomodoroStore.tempoRestante = 0
  pomodoroStore.pomodoros = []
}
</script>

<template>
  <main>
    <h1>Teste da aplicação Pomodoro</h1>

    <!-- Registo -->
    <section>
      <h2>Registar utilizador</h2>

      <input v-model="nicknameRegisto" placeholder="Nickname" />
      <input v-model="emailRegisto" type="email" placeholder="Email" />
      <input v-model="passwordRegisto" type="password" placeholder="Password" />

      <button @click="registar">
        Registar
      </button>

      <p>{{ mensagemRegisto }}</p>
    </section>

    <hr />

    <!-- Login -->
    <section>
      <h2>Login</h2>

      <input v-model="emailLogin" type="email" placeholder="Email" />
      <input v-model="passwordLogin" type="password" placeholder="Password" />

      <button @click="login">
        Entrar
      </button>

      <button v-if="userStore.user" @click="logout">
        Terminar sessão
      </button>

      <p>{{ mensagemLogin }}</p>

      <p v-if="userStore.user">
        Sessão iniciada como: {{ userStore.user.nickname }}
      </p>
    </section>

    <hr />

    <!-- Criar Pomodoro -->
    <section v-if="userStore.user">
      <h2>Criar Pomodoro</h2>

      <label>Nome do setup</label>
      <input v-model="nome" placeholder="Nome do setup" />

      <label>Tempo de foco</label>
      <input v-model.number="tempoFoco" type="number" />

      <label>Pausa curta</label>
      <input v-model.number="pausaCurta" type="number" />

      <label>Pausa longa</label>
      <input v-model.number="pausaLonga" type="number" />

      <button @click="criarPomodoro">
        Criar Pomodoro
      </button>

      <p>{{ mensagemPomodoro }}</p>
    </section>

    <hr />

    <!-- Lista de Pomodoros -->
    <section v-if="userStore.user">
      <h2>Os meus setups</h2>

      <p v-if="pomodoroStore.carregando">
        A carregar setups...
      </p>

      <div
        v-for="pomodoro in pomodoroStore.pomodoros"
        :key="pomodoro.id"
      >
        <template v-if="idEmEdicao !== pomodoro.id">
          <h3>{{ pomodoro.nomeSetup }}</h3>

          <p>Foco: {{ pomodoro.foco }} minutos</p>
          <p>Pausa curta: {{ pomodoro.pausaCurta }} minutos</p>
          <p>Pausa longa: {{ pomodoro.pausaLonga }} minutos</p>

          <button @click="ativarPomodoro(pomodoro.id)">
            Ativar
          </button>

          <button @click="iniciarEdicao(pomodoro)">
            Editar
          </button>

          <button @click="eliminarPomodoro(pomodoro.id)">
            Eliminar
          </button>
        </template>

        <!-- Campos de edição -->
        <template v-else>
          <h3>Editar setup</h3>

          <label>Nome do setup</label>
          <input v-model="nomeEdicao" />

          <label>Tempo de foco (minutos)</label>
          <input v-model.number="focoEdicao" type="number" />

          <label>Pausa curta (minutos)</label>
          <input v-model.number="pausaCurtaEdicao" type="number" />

          <label>Pausa longa (minutos)</label>
          <input v-model.number="pausaLongaEdicao" type="number" />

          <button @click="guardarEdicao">
            Guardar alterações
          </button>

          <button @click="cancelarEdicao">
            Cancelar
          </button>
        </template>

        <hr />
      </div>

      <p>{{ mensagemPomodoro }}</p>
    </section>

    <!-- Temporizador -->
    <section v-if="pomodoroStore.currentPomodoro">
      <h2>Temporizador</h2>

      <h3>{{ pomodoroStore.currentPomodoro.nomeSetup }}</h3>

      <h1>{{ pomodoroStore.tempoFormatado }}</h1>

      <p>Fase: {{ pomodoroStore.fase }}</p>
      <p>Ciclo: {{ pomodoroStore.cicloAtual }}</p>
      <p>XP ganho nesta sessão: {{ pomodoroStore.xpGanho }}</p>

      <button
        @click="pomodoroStore.iniciarTemporizador()"
        :disabled="pomodoroStore.emExecucao"
      >
        Iniciar
      </button>

      <button
        @click="pomodoroStore.pausarTemporizador()"
        :disabled="!pomodoroStore.emExecucao"
      >
        Pausar
      </button>

      <button
        @click="pomodoroStore.retomarTemporizador()"
        :disabled="pomodoroStore.emExecucao"
      >
        Retomar
      </button>

      <button @click="pomodoroStore.reiniciarTemporizador()">
        Reiniciar fase
      </button>

      <button @click="pomodoroStore.terminarPomodoro()">
        Terminar Pomodoro
      </button>
    </section>
  </main>
</template>
