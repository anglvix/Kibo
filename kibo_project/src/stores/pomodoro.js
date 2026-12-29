/*
    Notas:

    pomodoro:
    id
    nomeSetup
    foco
    pausaCurta
    pausaLonga
    ciclos (talvez nao guardar na bd)
    status(boleano(ativo/desligado))
    user_id

    coisas que tem que ter:
    -adicionar cd para começar um pomodoro novo com um alerta para a pessoa descansar(esse limite é defenido pela reposta diaria do estado "emocional")
    - ao fim do pomodoro atribuir xp ao utilizador
*/

/* 
    criaçao do pomodoro 

    nomeSetup (string)
    foco(int)
    pausaCurta(int)
    pausaLonga(int)
    ciclos (estado emocional do dia) emitir um alerta quando possivel a perguntar se o utilizador quer continuar caso esteja no limite definido da um alerta para a pessoa descansar
    vincular ao utilizador que criou
    */
// Apenas utilizadores autenticados podem aceder a esta funcionalidade
// possibilidade de apagar ou editar um setup 
// cada utilizador so pode ter um setup ativo