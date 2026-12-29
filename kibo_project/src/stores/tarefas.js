/*
    Notas:

    Tarefas:
    id
    nome
    descrição
    dataInicio
    dataFim
    status
    prioridade
    user_id
    categoria_id

    tem de ter:
    - Ao dar uma tarefa como concluida ela tem de ficar na mesma visivel
    - Ao finalizar uma tarefa ela tem que dar xp(limitar pelo id para nao ter bug de marcar e desmarcar para ter farm de xp)
*/

/* 
    Criaçao de tarefa
    id
    nome (string)(nao limitar o nome das tarefas como nas categorias)
    descriçao (string)
    dataInicio(Date)
    dataFim(Date)
    status(boleano)(concluida/por fazer)
    prioridade(array(urgente,normal))
    userID(associar a Tarefa ao utilizador)
    CategoriaID (pode ou nao ser associado a uma categoria???)
*/

// Apenas utilizadores autenticados podem aceder a esta funcionalidade
// uma tarefa pode ser editar e mudada a data de inicio e fim 
// Tarefas tmb podem ser apagadas