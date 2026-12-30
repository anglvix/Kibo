<script setup>
import { onMounted } from 'vue'
import { useUserStore } from '../../stores/user'
import { usePomodoroStore } from '../../stores/pomodoro'
import { useRouter } from 'vue-router'

const userStore = useUserStore()
const pomodoroStore = usePomodoroStore()
const router = useRouter()

onMounted(async () => {
  if (!userStore.user) {
    router.push({ name: 'login' })
    return
  }
  await pomodoroStore.carregarPomodoros(userStore.user.id)
})

function logout() {
  userStore.logout()
  pomodoroStore.pararTemporizador()
  pomodoroStore.currentPomodoro = null
  pomodoroStore.tempoRestante = 0
  pomodoroStore.pomodoros = []
  router.push({ name: 'login' })
}
</script>

<template>
  <main class="home" v-if="userStore.user">
    <header class="topbar">
      <div class="brand">
        <h1>Kibo</h1>
        <span class="tag">Produtividade</span>
      </div>

      <div class="user-info">
        <span class="xp">{{ userStore.user.xp ?? 0 }} XP</span>
        <span class="nick">{{ userStore.user.nickname }}</span>
        <button class="btn-outline" @click="logout">Sair</button>
      </div>
    </header>

    <section class="welcome">
      <h2>Olá, {{ userStore.user.nickname }} 👋</h2>
      <p>Escolhe o que queres fazer hoje.</p>
    </section>

    <section class="cards">
      <router-link :to="{ name: 'pomodoro' }" class="card">
        <div class="icon">🍅</div>
        <h3>Pomodoro</h3>
        <p>Gerir setups e usar o temporizador de foco.</p>
        <span class="count" v-if="pomodoroStore.pomodoros.length">
          {{ pomodoroStore.pomodoros.length }} setup(s)
        </span>
      </router-link>

      <router-link :to="{ name: 'tarefas' }" class="card">
        <div class="icon">✅</div>
        <h3>Tarefas</h3>
        <p>Criar, editar e concluir as tuas tarefas.</p>
      </router-link>

      <router-link :to="{ name: 'categorias' }" class="card">
        <div class="icon">📁</div>
        <h3>Categorias</h3>
        <p>Organizar tarefas por categorias.</p>
      </router-link>
    </section>
  </main>
</template>

<style scoped>
.home {
  min-height: 100vh;
  background: #0f172a;
  color: #e2e8f0;
  font-family: system-ui, -apple-system, sans-serif;
  padding: 0 1.5rem 2rem;
}

.topbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.25rem 0;
  border-bottom: 1px solid #1e293b;
  margin-bottom: 2rem;
}

.brand {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
}

.brand h1 {
  margin: 0;
  font-size: 1.5rem;
  color: #38bdf8;
}

.tag {
  font-size: 0.75rem;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.xp {
  background: #064e3b;
  color: #6ee7b7;
  padding: 0.25rem 0.75rem;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 600;
}

.nick {
  color: #cbd5e1;
  font-weight: 500;
}

.btn-outline {
  background: transparent;
  border: 1px solid #475569;
  color: #e2e8f0;
  padding: 0.4rem 0.9rem;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.875rem;
}

.btn-outline:hover {
  border-color: #38bdf8;
  color: #38bdf8;
}

.welcome h2 {
  margin: 0 0 0.35rem;
  font-size: 1.5rem;
  color: #f8fafc;
}

.welcome p {
  margin: 0 0 2rem;
  color: #94a3b8;
}

.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1.25rem;
}

.card {
  background: #1e293b;
  border-radius: 16px;
  padding: 1.5rem;
  text-decoration: none;
  color: inherit;
  border: 1px solid #334155;
  transition: border-color 0.2s, transform 0.15s;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.card:hover {
  border-color: #38bdf8;
  transform: translateY(-2px);
}

.icon {
  font-size: 2rem;
  margin-bottom: 0.25rem;
}

.card h3 {
  margin: 0;
  font-size: 1.15rem;
  color: #f1f5f9;
}

.card p {
  margin: 0;
  font-size: 0.9rem;
  color: #94a3b8;
  flex: 1;
}

.count {
  margin-top: 0.75rem;
  font-size: 0.8rem;
  color: #38bdf8;
  font-weight: 500;
}
</style>
