
<script setup>
import { ref, onMounted } from 'vue'
import { useUserStore } from '../../stores/user'
import { usePomodoroStore } from '../../stores/pomodoro'
import { useCategoriaStore } from '../../stores/categorias'
import { useTarefaStore } from '../../stores/tarefas'

const userStore = useUserStore()
const pomodoroStore = usePomodoroStore()
const categoriaStore = useCategoriaStore()
const tarefaStore = useTarefaStore()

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

// Edição Pomodoro
const idEmEdicao = ref(null)
const nomeEdicao = ref('')
const focoEdicao = ref(1)
const pausaCurtaEdicao = ref(1)
const pausaLongaEdicao = ref(2)

// Categoria
const nomeCategoria = ref('')
const descricaoCategoria = ref('')
const mensagemCategoria = ref('')

const idCategoriaEmEdicao = ref(null)
const nomeCategoriaEdicao = ref('')
const descricaoCategoriaEdicao = ref('')

// Tarefa
const nomeTarefa = ref('')
const descricaoTarefa = ref('')
const dataInicio = ref('')
const dataFim = ref('')
const prioridade = ref('normal')
const categoriaSelecionada = ref('')
const mensagemTarefa = ref('')

// Edição tarefa
const idTarefaEmEdicao = ref(null)
const nomeTarefaEdicao = ref('')
const descricaoTarefaEdicao = ref('')
const dataInicioEdicao = ref('')
const dataFimEdicao = ref('')
const prioridadeEdicao = ref('normal')
const categoriaEdicao = ref('')

// Carregar dados
async function carregarDados() {
  if (userStore.user) {
    await Promise.all([
      pomodoroStore.carregarPomodoros(userStore.user.id),
      categoriaStore.carregarCategorias(),
      tarefaStore.carregarTarefas()
    ])
  }
}

onMounted(carregarDados)

// Registar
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
    await carregarDados()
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

async function ativarPomodoro(id) {
  const resultado = await pomodoroStore.ativarPomodoro(
    id,
    userStore.user?.id
  )

  mensagemPomodoro.value = resultado.message
}

function iniciarEdicao(pomodoro) {
  idEmEdicao.value = pomodoro.id
  nomeEdicao.value = pomodoro.nomeSetup
  focoEdicao.value = pomodoro.foco
  pausaCurtaEdicao.value = pomodoro.pausaCurta
  pausaLongaEdicao.value = pomodoro.pausaLonga
}

function cancelarEdicao() {
  idEmEdicao.value = null
}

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

async function eliminarPomodoro(id) {
  const resultado = await pomodoroStore.eliminarPomodoro(
    id,
    userStore.user?.id
  )

  mensagemPomodoro.value = resultado.message
}

// Criar categoria
async function criarCategoria() {
  const resultado = await categoriaStore.criarCategoria({
    nome: nomeCategoria.value,
    descricao: descricaoCategoria.value
  })

  mensagemCategoria.value = resultado.message

  if (resultado.success) {
    nomeCategoria.value = ''
    descricaoCategoria.value = ''
  }
}

// Editar categoria
function iniciarEdicaoCategoria(categoria) {
  idCategoriaEmEdicao.value = categoria.id
  nomeCategoriaEdicao.value = categoria.nome
  descricaoCategoriaEdicao.value = categoria.descricao || ''
}

function cancelarEdicaoCategoria() {
  idCategoriaEmEdicao.value = null
}

async function guardarCategoria() {
  const resultado = await categoriaStore.editarCategoria(
    idCategoriaEmEdicao.value,
    {
      nome: nomeCategoriaEdicao.value,
      descricao: descricaoCategoriaEdicao.value
    }
  )

  mensagemCategoria.value = resultado.message

  if (resultado.success) {
    idCategoriaEmEdicao.value = null
  }
}

async function eliminarCategoria(id) {
  const resultado = await categoriaStore.eliminarCategoria(id)
  mensagemCategoria.value = resultado.message
}

// Criar tarefa
async function criarTarefa() {
  const resultado = await tarefaStore.criarTarefa({
    nome: nomeTarefa.value,
    descricao: descricaoTarefa.value,
    dataInicio: dataInicio.value,
    dataFim: dataFim.value,
    prioridade: prioridade.value,
    categoria_id: categoriaSelecionada.value || null
  })

  mensagemTarefa.value = resultado.message

  if (resultado.success) {
    nomeTarefa.value = ''
    descricaoTarefa.value = ''
    dataInicio.value = ''
    dataFim.value = ''
    prioridade.value = 'normal'
    categoriaSelecionada.value = ''
  }
}

// Concluir ou reabrir tarefa
async function alterarEstadoTarefa(tarefa) {
  const resultado = await tarefaStore.alterarEstadoTarefa(
    tarefa.id,
    !tarefa.status
  )

  mensagemTarefa.value = resultado.message
}

// Editar tarefa
function iniciarEdicaoTarefa(tarefa) {
  idTarefaEmEdicao.value = tarefa.id
  nomeTarefaEdicao.value = tarefa.nome
  descricaoTarefaEdicao.value = tarefa.descricao || ''
  dataInicioEdicao.value = tarefa.dataInicio || ''
  dataFimEdicao.value = tarefa.dataFim || ''
  prioridadeEdicao.value = tarefa.prioridade || 'normal'
  categoriaEdicao.value = tarefa.categoria_id || ''
}

function cancelarEdicaoTarefa() {
  idTarefaEmEdicao.value = null
}

async function guardarTarefa() {
  const resultado = await tarefaStore.editarTarefa(
    idTarefaEmEdicao.value,
    {
      nome: nomeTarefaEdicao.value,
      descricao: descricaoTarefaEdicao.value,
      dataInicio: dataInicioEdicao.value,
      dataFim: dataFimEdicao.value,
      prioridade: prioridadeEdicao.value,
      categoria_id: categoriaEdicao.value || null
    }
  )

  mensagemTarefa.value = resultado.message

  if (resultado.success) {
    idTarefaEmEdicao.value = null
  }
}

async function eliminarTarefa(id) {
  const resultado = await tarefaStore.eliminarTarefa(id)
  mensagemTarefa.value = resultado.message
}

// Logout
function logout() {
  userStore.logout()

  pomodoroStore.pararTemporizador()
  pomodoroStore.currentPomodoro = null
  pomodoroStore.tempoRestante = 0
  pomodoroStore.pomodoros = []

  categoriaStore.categorias = []
  tarefaStore.tarefas = []
}
</script>

<template>
  <main>
    <h1>Teste da aplicação</h1>

    <!-- REGISTO -->
    <section>
      <h2>Registar utilizador</h2>

      <input v-model="nicknameRegisto" placeholder="Nickname" />
      <input v-model="emailRegisto" type="email" placeholder="Email" />
      <input v-model="passwordRegisto" type="password" placeholder="Password" />

      <button @click="registar">Registar</button>
      <p>{{ mensagemRegisto }}</p>
    </section>

    <hr />

    <!-- LOGIN -->
    <section>
      <h2>Login</h2>

      <input v-model="emailLogin" type="email" placeholder="Email" />
      <input v-model="passwordLogin" type="password" placeholder="Password" />

      <button @click="login">Entrar</button>
      <button v-if="userStore.user" @click="logout">
        Terminar sessão
      </button>

      <p>{{ mensagemLogin }}</p>

      <div v-if="userStore.user">
        <p>Sessão iniciada como: {{ userStore.user.nickname }}</p>
        <p>XP atual: {{ userStore.user.xp }}</p>
      </div>
    </section>

    <hr />

    <template v-if="userStore.user">

      <!-- POMODORO -->
      <section>
        <h2>Criar Pomodoro</h2>

        <input v-model="nome" placeholder="Nome do setup" />
        <input v-model.number="tempoFoco" type="number" placeholder="Foco" />
        <input v-model.number="pausaCurta" type="number" placeholder="Pausa curta" />
        <input v-model.number="pausaLonga" type="number" placeholder="Pausa longa" />

        <button @click="criarPomodoro">Criar Pomodoro</button>
        <p>{{ mensagemPomodoro }}</p>

        <h3>Os meus setups</h3>

        <div v-for="pomodoro in pomodoroStore.pomodoros" :key="pomodoro.id">
          <template v-if="idEmEdicao !== pomodoro.id">
            <h4>{{ pomodoro.nomeSetup }}</h4>
            <p>Foco: {{ pomodoro.foco }} minutos</p>
            <p>Pausa curta: {{ pomodoro.pausaCurta }} minutos</p>
            <p>Pausa longa: {{ pomodoro.pausaLonga }} minutos</p>

            <button @click="ativarPomodoro(pomodoro.id)">Ativar</button>
            <button @click="iniciarEdicao(pomodoro)">Editar</button>
            <button @click="eliminarPomodoro(pomodoro.id)">Eliminar</button>
          </template>

          <template v-else>
            <input v-model="nomeEdicao" placeholder="Nome" />
            <input v-model.number="focoEdicao" type="number" />
            <input v-model.number="pausaCurtaEdicao" type="number" />
            <input v-model.number="pausaLongaEdicao" type="number" />

            <button @click="guardarEdicao">Guardar</button>
            <button @click="cancelarEdicao">Cancelar</button>
          </template>
          <hr />
        </div>
      </section>

      <!-- CATEGORIAS -->
      <hr />
      <section>
        <h2>Criar categoria</h2>

        <label>Nome</label>
        <input v-model="nomeCategoria" placeholder="Ex: Matemática" />

        <label>Descrição</label>
        <textarea v-model="descricaoCategoria" placeholder="Descrição opcional"></textarea>

        <button @click="criarCategoria">Criar categoria</button>
        <p>{{ mensagemCategoria }}</p>

        <h3>As minhas categorias</h3>

        <div v-for="categoria in categoriaStore.categorias" :key="categoria.id">
          <template v-if="idCategoriaEmEdicao !== categoria.id">
            <h4>{{ categoria.nome }}</h4>
            <p>{{ categoria.descricao || 'Sem descrição' }}</p>

            <button @click="iniciarEdicaoCategoria(categoria)">Editar</button>
            <button @click="eliminarCategoria(categoria.id)">Eliminar</button>
          </template>

          <template v-else>
            <input v-model="nomeCategoriaEdicao" placeholder="Nome" />
            <textarea v-model="descricaoCategoriaEdicao"></textarea>

            <button @click="guardarCategoria">Guardar</button>
            <button @click="cancelarEdicaoCategoria">Cancelar</button>
          </template>

          <hr />
        </div>
      </section>

      <!-- TAREFAS -->
      <hr />
      <section>
        <h2>Criar tarefa</h2>

        <label>Nome</label>
        <input v-model="nomeTarefa" placeholder="Nome da tarefa" />

        <label>Descrição</label>
        <textarea v-model="descricaoTarefa" placeholder="Descrição opcional"></textarea>

        <label>Data de início</label>
        <input v-model="dataInicio" type="date" />

        <label>Data de fim</label>
        <input v-model="dataFim" type="date" />

        <label>Prioridade</label>
        <select v-model="prioridade">
          <option value="normal">Normal</option>
          <option value="urgente">Urgente</option>
        </select>

        <label>Categoria (opcional)</label>
        <select v-model="categoriaSelecionada">
          <option value="">Sem categoria</option>
          <option
            v-for="categoria in categoriaStore.categorias"
            :key="categoria.id"
            :value="categoria.id"
          >
            {{ categoria.nome }}
          </option>
        </select>

        <button @click="criarTarefa">Criar tarefa</button>
        <p>{{ mensagemTarefa }}</p>

        <h3>As minhas tarefas</h3>

        <div v-for="tarefa in tarefaStore.tarefas" :key="tarefa.id">
          <template v-if="idTarefaEmEdicao !== tarefa.id">
            <h4>
              {{ tarefa.nome }}
              <span v-if="tarefa.status"> - Concluída</span>
              <span v-else> - Por fazer</span>
            </h4>

            <p>{{ tarefa.descricao }}</p>
            <p>Início: {{ tarefa.dataInicio || 'Não definido' }}</p>
            <p>Fim: {{ tarefa.dataFim || 'Não definido' }}</p>
            <p>Prioridade: {{ tarefa.prioridade }}</p>

            <p>
              Categoria:
              {{
                categoriaStore.categorias.find(
                  c => c.id == tarefa.categoria_id
                )?.nome || 'Sem categoria'
              }}
            </p>

            <p v-if="tarefa.xpAtribuido">
              XP desta tarefa já atribuído.
            </p>

            <button @click="alterarEstadoTarefa(tarefa)">
              {{ tarefa.status ? 'Reabrir tarefa' : 'Concluir tarefa' }}
            </button>

            <button @click="iniciarEdicaoTarefa(tarefa)">Editar</button>
            <button @click="eliminarTarefa(tarefa.id)">Eliminar</button>
          </template>

          <template v-else>
            <h4>Editar tarefa</h4>

            <input v-model="nomeTarefaEdicao" placeholder="Nome" />
            <textarea v-model="descricaoTarefaEdicao"></textarea>

            <label>Data de início</label>
            <input v-model="dataInicioEdicao" type="date" />

            <label>Data de fim</label>
            <input v-model="dataFimEdicao" type="date" />

            <label>Prioridade</label>
            <select v-model="prioridadeEdicao">
              <option value="normal">Normal</option>
              <option value="urgente">Urgente</option>
            </select>

            <label>Categoria</label>
            <select v-model="categoriaEdicao">
              <option value="">Sem categoria</option>
              <option
                v-for="categoria in categoriaStore.categorias"
                :key="categoria.id"
                :value="categoria.id"
              >
                {{ categoria.nome }}
              </option>
            </select>

            <button @click="guardarTarefa">Guardar alterações</button>
            <button @click="cancelarEdicaoTarefa">Cancelar</button>
          </template>

          <hr />
        </div>
      </section>

      <!-- TEMPORIZADOR -->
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

    </template>
  </main>
</template>
