<script setup>
import { onMounted } from 'vue'
import { useUserStore } from '../../stores/user'
import { useRouter } from 'vue-router'

const userStore = useUserStore()
const router = useRouter()

onMounted(() => {
  if (!userStore.user) {
    router.push({ name: 'login' })
  }
})

function voltar() {
  router.push({ name: 'home' })
}
</script>

<template>
  <main class="page" v-if="userStore.user">
    <header class="topbar">
      <button class="back" @click="voltar">← Voltar</button>
      <h1>Tarefas</h1>
      <span class="xp">{{ userStore.user.xp ?? 0 }} XP</span>
    </header>

    <section class="panel">
      <h2>Em construção</h2>
      <p class="muted">
        Quando implementado o <code>stores/tarefas.js</code>, esta view
        passa a listar, criar, editar e concluir tarefas.
      </p>

      <div class="notas">
        <h3>Requisitos que o store deve cumprir</h3>
        <ul>
          <li>Campos: id, nome, descrição, dataInicio, dataFim, status, prioridade, user_id, categoria_id</li>
          <li>Ao marcar como concluída, a tarefa continua visível</li>
          <li>Ao finalizar, dá XP (sem farm ao marcar/desmarcar)</li>
          <li>Só utilizadores autenticados</li>
          <li>Pode editar datas de início e fim</li>
          <li>Pode apagar tarefas</li>
          <li>Prioridade: urgente ou normal</li>
        </ul>
      </div>
    </section>
  </main>
</template>

<style scoped>
.page {
  min-height: 100vh;
  background: #0f172a;
  color: #e2e8f0;
  font-family: system-ui, -apple-system, sans-serif;
  padding: 0 1.5rem 2rem;
  max-width: 800px;
  margin: 0 auto;
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.25rem 0;
  border-bottom: 1px solid #1e293b;
  margin-bottom: 1.75rem;
}

.topbar h1 {
  margin: 0;
  font-size: 1.35rem;
  color: #f8fafc;
}

.back {
  background: transparent;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  font-size: 0.95rem;
}

.back:hover {
  color: #38bdf8;
}

.xp {
  background: #064e3b;
  color: #6ee7b7;
  padding: 0.25rem 0.75rem;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 600;
}

.panel {
  background: #1e293b;
  border-radius: 16px;
  padding: 1.5rem;
  border: 1px solid #334155;
}

.panel h2 {
  margin: 0 0 0.75rem;
  color: #f1f5f9;
}

.muted {
  color: #94a3b8;
  line-height: 1.5;
}

.muted code {
  background: #0f172a;
  padding: 0.15rem 0.4rem;
  border-radius: 4px;
  font-size: 0.85rem;
  color: #38bdf8;
}

.notas {
  margin-top: 1.5rem;
  padding-top: 1.25rem;
  border-top: 1px solid #334155;
}

.notas h3 {
  margin: 0 0 0.75rem;
  font-size: 0.95rem;
  color: #cbd5e1;
}

.notas ul {
  margin: 0;
  padding-left: 1.25rem;
  color: #94a3b8;
  font-size: 0.9rem;
  line-height: 1.6;
}
</style>
