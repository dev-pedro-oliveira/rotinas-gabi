/* =========================================================
   ROTINAS DA GABI — Lógica do app
   ========================================================= */

/* ---------------------------------------------------------
   BLOCO 1: A LISTA DE RECOMPENSAS
   Guardamos as recompensas num "array" (uma lista). Cada item
   tem o texto e o caminho da imagem (na pasta imagens/).
   Troque os nomes dos arquivos se você usar outros.
   --------------------------------------------------------- */
const recompensas = [
  { texto: "Ver um desenho por 10 minutos", img: "imagens/recompensa-desenho.png" },
  { texto: "Brincar com um joguinho",       img: "imagens/recompensa-jogo.png" },
  { texto: "Tomar um leite com chocolate",  img: "imagens/recompensa-leite.png" },
  { texto: "Vários abraços e beijos!",      img: "imagens/recompensa-abraco.png" },
];

/* O "nome" da nossa gaveta no localStorage. Usar uma constante
   evita erros de digitação ao salvar e ao ler. */
const CHAVE_SALVAMENTO = "rotinas-gabi-progresso";

/* ---------------------------------------------------------
   BLOCO 2: PEGAR OS ELEMENTOS DA TELA
   Buscamos no HTML os elementos que vamos manipular e guardamos
   em variáveis, pra não ter que procurá-los toda hora.
   --------------------------------------------------------- */
const todasAsTelas   = document.querySelectorAll(".tela");          // as 3 sections
const cards          = document.querySelectorAll(".card");          // os 2 botões iniciais
const botoesVoltar   = document.querySelectorAll(".voltar");        // os botões "Voltar"
const modal          = document.getElementById("modal-parabens");
const textoRecompensa = document.getElementById("texto-recompensa");
const imgRecompensa  = document.getElementById("img-recompensa");
const btnFecharModal = document.getElementById("btn-fechar-modal");
const todosOsChecks  = document.querySelectorAll(".check-tarefa");  // todos os toggles
const confeteContainer = document.getElementById("confete");        // onde o confete cai

/* ---------------------------------------------------------
   BLOCO 3: FUNÇÃO PARA TROCAR DE TELA
   Recebe o "id" da tela que queremos mostrar. Esconde todas
   (tira a classe "ativa" de cada uma) e ativa só a escolhida.
   --------------------------------------------------------- */
function mostrarTela(idDaTela) {
  // Passa por todas as telas e remove "ativa" de todas
  todasAsTelas.forEach(function (tela) {
    tela.classList.remove("ativa");
  });

  // Acha a tela desejada pelo id e adiciona "ativa" só nela
  const telaAlvo = document.getElementById(idDaTela);
  telaAlvo.classList.add("ativa");
}

/* ---------------------------------------------------------
   BLOCO 4: CLIQUE NOS CARDS (ir para uma rotina)
   Para cada card, "escutamos" o clique. Ao clicar, lemos o
   data-rotina dele e chamamos mostrarTela com esse valor.
   --------------------------------------------------------- */
cards.forEach(function (card) {
  card.addEventListener("click", function () {
    const destino = card.dataset.rotina; // lê o data-rotina="..."
    mostrarTela(destino);
  });
});

/* ---------------------------------------------------------
   BLOCO 5: CLIQUE NO "VOLTAR"
   Mesma ideia: lê o data-destino do botão e troca de tela.
   --------------------------------------------------------- */
botoesVoltar.forEach(function (botao) {
  botao.addEventListener("click", function () {
    const destino = botao.dataset.destino;
    mostrarTela(destino);
  });
});

/* ---------------------------------------------------------
   BLOCO 6: VIGIAR OS TOGGLES DE CADA ROTINA
   Para cada rotina, pegamos só os checkboxes DELA e, a cada
   mudança, salvamos o progresso e verificamos se TODOS estão
   marcados.
   --------------------------------------------------------- */
const rotinas = document.querySelectorAll(".lista-tarefas"); // as 2 listas

rotinas.forEach(function (rotina) {
  // Os checkboxes que pertencem a ESTA rotina específica
  const checks = rotina.querySelectorAll(".check-tarefa");

  // Em cada checkbox, escutamos a mudança (marcar/desmarcar)
  checks.forEach(function (check) {
    check.addEventListener("change", function () {
      salvarProgresso();          // 1) grava no caderninho
      verificarConclusao(checks); // 2) checa se a rotina acabou
    });
  });
});

/* ---------------------------------------------------------
   BLOCO 7: VERIFICAR SE A ROTINA ACABOU
   Recebe a lista de checkboxes de uma rotina. O método
   "every" devolve true só se TODOS passarem no teste.
   --------------------------------------------------------- */
function verificarConclusao(checks) {
  // checa se todos os checkboxes estão marcados (.checked === true)
  const todosMarcados = Array.from(checks).every(function (check) {
    return check.checked;
  });

  if (todosMarcados) {
    comemorar();
  }
}

/* ---------------------------------------------------------
   BLOCO 8: COMEMORAR (sortear recompensa + abrir o modal)
   --------------------------------------------------------- */
function comemorar() {
  // Sorteia um número de 0 até (quantidade de recompensas - 1)
  const indiceSorteado = Math.floor(Math.random() * recompensas.length);
  const premio = recompensas[indiceSorteado];

  // Escreve o texto e troca a imagem do modal
  textoRecompensa.textContent = premio.texto;
  imgRecompensa.src = premio.img;

  // Mostra o modal (o CSS revela quando a classe "ativo" existe)
  modal.classList.add("ativo");

  // E solta o confete pra festa! 🎉
  soltarConfete();
}

/* ---------------------------------------------------------
   BLOCO 8.5: SOLTAR CONFETE
   Fabricamos vários pedacinhos coloridos via JavaScript,
   cada um com cor, posição e velocidade aleatórias, e os
   colocamos no container. O CSS cuida de animá-los caindo.
   --------------------------------------------------------- */
function soltarConfete() {
  const cores = ["#ff8fab", "#8ecae6", "#95d5b2", "#ff7b00", "#ffd166"];
  const quantidade = 80; // quantos pedacinhos cairão

  for (let i = 0; i < quantidade; i++) {
    // 1) Cria um elemento <div> novinho, do zero, na memória
    const pedaco = document.createElement("div");
    pedaco.className = "confete-pedaco";

    // 2) Define características aleatórias para cada pedaço:
    //    - posição horizontal (0% a 100% da largura da tela)
    pedaco.style.left = (Math.random() * 100) + "%";
    //    - uma cor sorteada da lista
    pedaco.style.backgroundColor = cores[Math.floor(Math.random() * cores.length)];
    //    - um pequeno atraso, pra não caírem todos juntos (0 a 0.5s)
    pedaco.style.animationDelay = (Math.random() * 0.5) + "s";
    //    - uma duração de queda variada (2 a 4 segundos)
    pedaco.style.animationDuration = (Math.random() * 2 + 2) + "s";

    // 3) Coloca o pedaço dentro do container (aí ele aparece na tela)
    confeteContainer.appendChild(pedaco);
  }

  // Depois de 4,5s (tempo de todos caírem), limpamos o container
  // pra não acumular pedaços a cada comemoração.
  setTimeout(function () {
    confeteContainer.innerHTML = "";
  }, 4500);
}

/* ---------------------------------------------------------
   BLOCO 9: FECHAR O MODAL e REINICIAR
   Desmarca todos os toggles, salva esse estado limpo, esconde
   o modal e volta ao início.
   --------------------------------------------------------- */
btnFecharModal.addEventListener("click", function () {
  // Desmarca TODOS os checkboxes do app
  todosOsChecks.forEach(function (check) {
    check.checked = false;
  });

  salvarProgresso(); // grava o estado "tudo desmarcado"

  // Limpa qualquer confete que ainda esteja caindo
  confeteContainer.innerHTML = "";

  // Esconde o modal e volta para a tela inicial
  modal.classList.remove("ativo");
  mostrarTela("tela-inicial");
});

/* ---------------------------------------------------------
   BLOCO 10: SALVAR PROGRESSO no localStorage
   Montamos um objeto { "manha-cama": true, "manha-cafe": false, ... }
   e o guardamos como texto na gaveta do navegador.
   --------------------------------------------------------- */
function salvarProgresso() {
  const estado = {}; // objeto vazio que vamos preencher

  // Para cada checkbox, anotamos: nome (data-id) -> marcado? (true/false)
  todosOsChecks.forEach(function (check) {
    estado[check.dataset.id] = check.checked;
  });

  // localStorage só guarda TEXTO, então convertemos o objeto em texto
  localStorage.setItem(CHAVE_SALVAMENTO, JSON.stringify(estado));
}

/* ---------------------------------------------------------
   BLOCO 11: CARREGAR PROGRESSO ao abrir a página
   Lemos o texto salvo, reconstruímos o objeto e remarcamos
   cada toggle conforme estava antes.
   --------------------------------------------------------- */
function carregarProgresso() {
  const textoSalvo = localStorage.getItem(CHAVE_SALVAMENTO);

  // Se nunca salvamos nada antes, não há o que carregar. Saímos.
  if (!textoSalvo) {
    return;
  }

  // Convertemos o texto de volta em objeto
  const estado = JSON.parse(textoSalvo);

  // Para cada checkbox, se houver um valor salvo para o seu id,
  // aplicamos esse valor (marcado ou desmarcado).
  todosOsChecks.forEach(function (check) {
    const id = check.dataset.id;
    if (id in estado) {
      check.checked = estado[id];
    }
  });
}

/* ---------------------------------------------------------
   BLOCO 12: INICIALIZAÇÃO
   Assim que o script roda, carregamos o progresso salvo.
   --------------------------------------------------------- */
carregarProgresso();