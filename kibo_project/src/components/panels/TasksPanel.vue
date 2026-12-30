<script setup>
import { computed, ref } from 'vue'
import { useTarefaStore } from '../../stores/tarefas.js'
import { useCategoriaStore } from '../../stores/categorias.js'

const emit = defineEmits(['notify'])

const tarefaStore = useTarefaStore()
const categoriaStore = useCategoriaStore()

const aba = ref('tarefas')
const filtroEstado = ref('pendentes')
const filtroCategoria = ref('')
const mostrarDetalhes = ref(false)

const taskEditId = ref(null)
const taskForm = ref(novaTarefaVazia())

const catEditId = ref(null)
const catForm = ref({ nome: '', descricao: '' })

function novaTarefaVazia() {
  return {
    nome: '',
    descricao: '',
    dataInicio: '',
    dataFim: '',
    prioridade: 'normal',
    categoria_id: null
  }
}

function nomeCategoria(id) {
  if (!id) return ''
  const cat = categoriaStore.categorias.find((c) => String(c.id) === String(id))
  return cat ? cat.nome : ''
}

const tarefasDaCategoria = computed(() => {
  if (!filtroCategoria.value) return tarefaStore.tarefas
  return tarefaStore.tarefas.filter(
    (t) => String(t.categoria_id) === String(filtroCategoria.value)
  )
})

const progressoAtual = computed(() => {
  const lista = tarefasDaCategoria.value
  if (!lista.length) return 0
  const concluidas = lista.filter((t) => t.status).length
  return Math.round((concluidas / lista.length) * 100)
})

const tarefasFiltradas = computed(() => {
  return tarefasDaCategoria.value.filter((t) => {
    if (filtroEstado.value === 'pendentes' && t.status) return false
    if (filtroEstado.value === 'concluidas' && !t.status) return false
    return true
  })
})

async function guardarTarefa() {
  const res =
    taskEditId.value !== null
      ? await tarefaStore.editarTarefa(taskEditId.value, taskForm.value)
      : await tarefaStore.criarTarefa(taskForm.value)

  emit('notify', res.message, !res.success)
  if (res.success) {
    cancelarEdicaoTarefa()
  }
}

function editarTarefa(tarefa) {
  taskEditId.value = tarefa.id
  taskForm.value = {
    nome: tarefa.nome,
    descricao: tarefa.descricao || '',
    dataInicio: tarefa.dataInicio || '',
    dataFim: tarefa.dataFim || '',
    prioridade: tarefa.prioridade || 'normal',
    categoria_id: tarefa.categoria_id ?? null
  }
  mostrarDetalhes.value = true
}

function cancelarEdicaoTarefa() {
  taskEditId.value = null
  taskForm.value = novaTarefaVazia()
  mostrarDetalhes.value = false
}

async function alternarEstado(tarefa) {
  const res = await tarefaStore.alterarEstadoTarefa(tarefa.id, !tarefa.status)
  emit('notify', res.message, !res.success)
}

async function apagarTarefa(id) {
  const res = await tarefaStore.eliminarTarefa(id)
  emit('notify', res.message, !res.success)
  if (res.success && String(taskEditId.value) === String(id)) {
    cancelarEdicaoTarefa()
  }
}

async function guardarCategoria() {
  const res =
    catEditId.value !== null
      ? await categoriaStore.editarCategoria(catEditId.value, catForm.value)
      : await categoriaStore.criarCategoria(catForm.value)

  emit('notify', res.message, !res.success)
  if (res.success) {
    cancelarEdicaoCategoria()
  }
}

function editarCategoria(cat) {
  catEditId.value = cat.id
  catForm.value = {
    nome: cat.nome,
    descricao: cat.descricao || ''
  }
}

function cancelarEdicaoCategoria() {
  catEditId.value = null
  catForm.value = { nome: '', descricao: '' }
}

async function apagarCategoria(id) {
  const res = await categoriaStore.eliminarCategoria(id)
  emit('notify', res.message, !res.success)
  if (res.success && String(catEditId.value) === String(id)) {
    cancelarEdicaoCategoria()
  }
}
</script>

<template>
  <div class="panel-body">
    <div class="subtabs">
      <button
        type="button"
        class="subtab"
        :class="{ active: aba === 'tarefas' }"
        @click="aba = 'tarefas'"
      >
        Tarefas ({{ tarefaStore.tarefasPorFazer.length }})
      </button>
      <button
        type="button"
        class="subtab"
        :class="{ active: aba === 'categorias' }"
        @click="aba = 'categorias'"
      >
        Categorias ({{ categoriaStore.categorias.length }})
      </button>
    </div>

    <div v-if="aba === 'tarefas'" class="stack">
      <div class="prog-box">
        <div class="prog-top">
          <span>
            {{ filtroCategoria ? nomeCategoria(filtroCategoria) : 'Progresso geral' }}
          </span>
          <strong>{{ progressoAtual }}%</strong>
        </div>
        <div class="prog-track">
          <div class="prog-fill" :style="{ width: `${progressoAtual}%` }" />
        </div>
      </div>

      <form class="form" @submit.prevent="guardarTarefa">
        <div class="quick-row">
          <input
            v-model="taskForm.nome"
            type="text"
            class="field"
            :placeholder="taskEditId !== null ? 'Editar nome...' : 'Nova tarefa...'"
            required
          />
          <button type="submit" class="btn btn-primary">
            {{ taskEditId !== null ? 'Guardar' : '+' }}
          </button>
        </div>

        <div class="form-toggle-row">
          <button
            type="button"
            class="link-btn"
            @click="mostrarDetalhes = !mostrarDetalhes"
          >
            {{ mostrarDetalhes ? 'Menos opções' : 'Mais opções (prazo, prioridade, categoria)' }}
          </button>
          <button
            v-if="taskEditId !== null"
            type="button"
            class="link-btn cancel"
            @click="cancelarEdicaoTarefa"
          >
            Cancelar edição
          </button>
        </div>

        <div v-if="mostrarDetalhes" class="details-box">
          <textarea
            v-model="taskForm.descricao"
            rows="2"
            class="field"
            placeholder="Descrição (opcional)"
          />
          <div class="row-2">
            <select v-model="taskForm.prioridade" class="field">
              <option value="baixa">Baixa</option>
              <option value="normal">Normal</option>
              <option value="alta">Alta</option>
            </select>

            <select v-model="taskForm.categoria_id" class="field">
              <option :value="null">Sem categoria</option>
              <option
                v-for="cat in categoriaStore.categorias"
                :key="cat.id"
                :value="cat.id"
              >
                {{ cat.nome }}
              </option>
            </select>
          </div>
          <div class="row-2">
            <label class="mini-label">
              Início
              <input v-model="taskForm.dataInicio" type="date" class="field" />
            </label>
            <label class="mini-label">
              Prazo
              <input v-model="taskForm.dataFim" type="date" class="field" />
            </label>
          </div>
        </div>
      </form>

      <div class="filters">
        <div class="pills">
          <button
            type="button"
            class="pill"
            :class="{ active: filtroEstado === 'pendentes' }"
            @click="filtroEstado = 'pendentes'"
          >
            Pendentes
          </button>
          <button
            type="button"
            class="pill"
            :class="{ active: filtroEstado === 'concluidas' }"
            @click="filtroEstado = 'concluidas'"
          >
            Concluídas
          </button>
          <button
            type="button"
            class="pill"
            :class="{ active: filtroEstado === 'todas' }"
            @click="filtroEstado = 'todas'"
          >
            Todas
          </button>
        </div>

        <select
          v-if="categoriaStore.categorias.length"
          v-model="filtroCategoria"
          class="field"
        >
          <option value="">Todas as categorias</option>
          <option
            v-for="cat in categoriaStore.categorias"
            :key="cat.id"
            :value="cat.id"
          >
            {{ cat.nome }}
          </option>
        </select>
      </div>

      <ul v-if="tarefasFiltradas.length" class="list">
        <li
          v-for="t in tarefasFiltradas"
          :key="t.id"
          class="item"
          :class="{ done: t.status }"
        >
          <label class="item-main">
            <input
              type="checkbox"
              :checked="t.status"
              @change="alternarEstado(t)"
            />
            <div class="item-text">
              <strong>{{ t.nome }}</strong>
              <p v-if="t.descricao" class="desc">{{ t.descricao }}</p>
              <div class="meta">
                <span v-if="nomeCategoria(t.categoria_id)">
                  {{ nomeCategoria(t.categoria_id) }}
                </span>
                <span class="prio" :class="t.prioridade">{{ t.prioridade }}</span>
                <span v-if="t.dataFim">Até {{ t.dataFim }}</span>
              </div>
            </div>
          </label>

          <div class="item-actions">
            <button type="button" class="btn btn-ghost btn-sm" @click="editarTarefa(t)">
              Editar
            </button>
            <button type="button" class="btn btn-danger btn-sm" @click="apagarTarefa(t.id)">
              Apagar
            </button>
          </div>
        </li>
      </ul>

      <p v-else class="empty-text">Nenhuma tarefa neste filtro.</p>
    </div>

    <div v-else class="stack">
      <form class="form" @submit.prevent="guardarCategoria">
        <input
          v-model="catForm.nome"
          type="text"
          class="field"
          placeholder="Ex.: Programação Web"
          required
        />
        <input
          v-model="catForm.descricao"
          type="text"
          class="field"
          placeholder="Descrição (opcional)"
        />
        <div class="btn-row">
          <button type="submit" class="btn btn-primary">
            {{ catEditId !== null ? 'Guardar' : 'Criar categoria' }}
          </button>
          <button
            v-if="catEditId !== null"
            type="button"
            class="btn btn-ghost"
            @click="cancelarEdicaoCategoria"
          >
            Cancelar
          </button>
        </div>
      </form>

      <ul v-if="categoriaStore.categorias.length" class="list">
        <li
          v-for="cat in categoriaStore.categorias"
          :key="cat.id"
          class="item"
        >
          <div class="item-text">
            <strong>{{ cat.nome }}</strong>
            <p v-if="cat.descricao" class="desc">{{ cat.descricao }}</p>
          </div>
          <div class="item-actions">
            <button type="button" class="btn btn-ghost btn-sm" @click="editarCategoria(cat)">
              Editar
            </button>
            <button type="button" class="btn btn-danger btn-sm" @click="apagarCategoria(cat.id)">
              Apagar
            </button>
          </div>
        </li>
      </ul>

      <p v-else class="empty-text">Ainda não criaste categorias.</p>
    </div>
  </div>
</template>

<style scoped>
.panel-body,
.stack,
.form,
.details-box {
  display: grid;
  gap: 12px;
}

.subtabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
  padding: 4px;
  border-radius: 12px;
  background: rgba(38, 40, 42, 0.06);
}

.subtab {
  border: none;
  background: transparent;
  padding: 7px 10px;
  border-radius: 9px;
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--text-muted);
  cursor: pointer;
}

.subtab.active {
  background: #fff;
  color: var(--text-main);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
}

.prog-box {
  padding: 10px 12px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.58);
  border: 1px solid var(--surface-border);
  display: grid;
  gap: 6px;
}

.prog-top {
  display: flex;
  justify-content: space-between;
  font-size: 0.82rem;
}

.prog-track {
  height: 7px;
  border-radius: 999px;
  background: rgba(38, 40, 42, 0.12);
  overflow: hidden;
}

.prog-fill {
  height: 100%;
  background: var(--success);
  transition: width 0.3s ease;
}

.quick-row {
  display: flex;
  gap: 8px;
}

.form-toggle-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.link-btn {
  border: none;
  background: none;
  font-size: 0.78rem;
  color: var(--text-muted);
  text-decoration: underline;
  cursor: pointer;
}

.link-btn.cancel {
  color: var(--danger);
}

.row-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.mini-label {
  display: grid;
  gap: 3px;
  font-size: 0.76rem;
  color: var(--text-muted);
}

.btn-row {
  display: flex;
  gap: 8px;
}

.filters {
  display: grid;
  gap: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--surface-border);
}

.pills {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.pill {
  border: 1px solid var(--surface-border);
  background: rgba(255, 255, 255, 0.55);
  border-radius: 999px;
  padding: 5px 10px;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
}

.pill.active {
  background: var(--text-main);
  color: #fff;
}

.list {
  list-style: none;
  display: grid;
  gap: 8px;
  max-height: 46vh;
  overflow-y: auto;
  padding-right: 2px;
}

.item {
  display: grid;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.72);
  border: 1px solid var(--surface-border);
}

.item.done strong {
  text-decoration: line-through;
  color: var(--text-muted);
}

.item-main {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  cursor: pointer;
}

.item-text {
  display: grid;
  gap: 2px;
  font-size: 0.88rem;
}

.desc {
  font-size: 0.8rem;
  color: var(--text-muted);
}

.meta {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 3px;
  font-size: 0.74rem;
  color: var(--text-muted);
}

.prio {
  padding: 1px 7px;
  border-radius: 999px;
  font-weight: 600;
  text-transform: capitalize;
  background: rgba(38, 40, 42, 0.08);
}

.prio.alta {
  background: rgba(184, 74, 74, 0.14);
  color: var(--danger);
}

.prio.normal {
  background: rgba(242, 201, 87, 0.35);
}

.prio.baixa {
  background: rgba(79, 125, 100, 0.18);
  color: var(--success);
}

.item-actions {
  display: flex;
  gap: 6px;
  justify-content: flex-end;
}
</style>