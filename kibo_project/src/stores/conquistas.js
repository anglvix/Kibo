import { defineStore } from "pinia";
import { get, post, patch } from "../api/api.js";
import { useUserStore } from "./user.js";

const API_URL = "http://localhost:3000";
const ENDPOINT = "conquistas";
const ENDPOINT_USERS = "users";

// LISTA DE CONQUISTAS
const LISTA_CONQUISTAS = [
  // TAREFAS
  {
    id: "primeiro_passo",
    nome: "Primeiro passo",
    objetivo: 1,
    recompensa: 20,
    tipo: "tarefas",
  },
  {
    id: "a_ganhar_ritmo",
    nome: "A ganhar ritmo",
    objetivo: 10,
    recompensa: 30,
    tipo: "tarefas",
  },
  {
    id: "trabalhador_incansavel",
    nome: "Trabalhador incansável",
    objetivo: 25,
    recompensa: 50,
    tipo: "tarefas",
  },
  {
    id: "maquina_produtividade",
    nome: "Máquina de produtividade",
    objetivo: 50,
    recompensa: 100,
    tipo: "tarefas",
  },
  {
    id: "lenda_produtividade",
    nome: "Lenda da produtividade",
    objetivo: 100,
    recompensa: 200,
    tipo: "tarefas",
  },

  // POMODORO
  {
    id: "primeiro_foco",
    nome: "Primeiro foco",
    objetivo: 1,
    recompensa: 20,
    tipo: "pomodoros",
  },
  {
    id: "focado",
    nome: "Focado",
    objetivo: 10,
    recompensa: 30,
    tipo: "pomodoros",
  },
  {
    id: "mestre_foco",
    nome: "Mestre do foco",
    objetivo: 25,
    recompensa: 50,
    tipo: "pomodoros",
  },
  {
    id: "concentracao_absoluta",
    nome: "Concentração absoluta",
    objetivo: 50,
    recompensa: 100,
    tipo: "pomodoros",
  },
  {
    id: "senhor_tempo",
    nome: "Senhor do tempo",
    objetivo: 100,
    recompensa: 200,
    tipo: "pomodoros",
  },

  // NÍVEIS
  {
    id: "evolucao_comeca",
    nome: "A evolução começa",
    objetivo: 1,
    recompensa: 20,
    tipo: "nivel",
  },
  {
    id: "em_crescimento",
    nome: "Em crescimento",
    objetivo: 5,
    recompensa: 50,
    tipo: "nivel",
  },
  {
    id: "experiente",
    nome: "Experiente",
    objetivo: 10,
    recompensa: 100,
    tipo: "nivel",
  },
  { id: "elite", nome: "Elite", objetivo: 20, recompensa: 200, tipo: "nivel" },
  { id: "lenda", nome: "Lenda", objetivo: 30, recompensa: 500, tipo: "nivel" },
];

export const useConquistaStore = defineStore("conquista", {
  state: () => ({
    conquistas: [],
    carregando: false,
    erro: null,
  }),

  getters: {
    todasConquistas: () => LISTA_CONQUISTAS,

    conquistasDesbloqueadas: (state) => state.conquistas,

    conquistasPorDesbloquear() {
      return LISTA_CONQUISTAS.filter(
        (conquista) =>
          !this.conquistas.some(
            (desbloqueada) => desbloqueada.conquista_id === conquista.id,
          ),
      );
    },

    totalDesbloqueadas: (state) => state.conquistas.length,
  },

  actions: {
    // CARREGAR CONQUISTAS DO UTILIZADOR
    async carregarConquistas() {
      const userStore = useUserStore();

      if (!userStore.user) {
        this.conquistas = [];
        return [];
      }

      this.carregando = true;
      this.erro = null;

      try {
        this.conquistas = await get(
          API_URL,
          `${ENDPOINT}?user_id=${encodeURIComponent(userStore.user.id)}`,
        );

        return this.conquistas;
      } catch (error) {
        this.erro = "Erro ao carregar as conquistas.";
        return [];
      } finally {
        this.carregando = false;
      }
    },

    // VERIFICAR E DESBLOQUEAR CONQUISTAS
    async verificarConquistas({ tarefasConcluidas = 0, sessoesFoco = 0 } = {}) {
      try {
        const userStore = useUserStore();

        if (!userStore.user) {
          return {
            success: false,
            message: "Tens de iniciar sessão.",
          };
        }

        // Atualizar a lista antes de verificar
        await this.carregarConquistas();

        const nivelAtual = Number(userStore.user.nivel) || 0;

        const valores = {
          tarefas: Number(tarefasConcluidas) || 0,
          pomodoros: Number(sessoesFoco) || 0,
          nivel: nivelAtual,
        };

        const novasConquistas = [];

        for (const conquista of LISTA_CONQUISTAS) {
          // Verificar se já foi desbloqueada
          const jaDesbloqueada = this.conquistas.some(
            (item) => item.conquista_id === conquista.id,
          );

          if (jaDesbloqueada) continue;

          // Verificar se atingiu o objetivo
          if (valores[conquista.tipo] < conquista.objetivo) {
            continue;
          }

          // Atualizar moedas na base de dados
          const user = await get(
            API_URL,
            `${ENDPOINT_USERS}/${userStore.user.id}`,
          );

          const novasMoedas = (Number(user.moedas) || 0) + conquista.recompensa;

          await patch(API_URL, `${ENDPOINT_USERS}/${userStore.user.id}`, {
            moedas: novasMoedas,
          });

          // Atualizar o utilizador no Pinia e localStorage
          userStore.user.moedas = novasMoedas;

          localStorage.setItem("user", JSON.stringify(userStore.user));

          // Guardar a conquista desbloqueada
          const conquistaDesbloqueada = await post(API_URL, ENDPOINT, {
            user_id: userStore.user.id,
            conquista_id: conquista.id,
            nome: conquista.nome,
            recompensa: conquista.recompensa,
            dataDesbloqueio: new Date().toISOString(),
          });

          this.conquistas.push(conquistaDesbloqueada);
          novasConquistas.push(conquistaDesbloqueada);
        }

        return {
          success: true,
          novasConquistas,
          message:
            novasConquistas.length > 0
              ? "Desbloqueaste novas conquistas!"
              : "Não existem novas conquistas.",
        };
      } catch (error) {
        return {
          success: false,
          message: "Não foi possível verificar as conquistas.",
        };
      }
    },

    // LIMPAR CONQUISTAS AO TERMINAR SESSÃO
    limparConquistas() {
      this.conquistas = [];
      this.erro = null;
    },
  },
});
