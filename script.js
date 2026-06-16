/* =========================================================
   ROTINAS DA GABI — Lógica do app
   ========================================================= */

/* ---------------------------------------------------------
   BLOCO 1: A LISTA DE RECOMPENSAS
   Guardamos as recompensas num "array" (uma lista). Cada item
   tem o texto e o caminho da imagem (na pasta imagens/).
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
   BLOCO 2.5: SONS (Web Audio API)
   Em vez de tocar arquivos, o navegador CRIA as notas na hora,
   como um tecladinho eletrônico embutido.
   --------------------------------------------------------- */

// Criamos UM contexto de áudio só, reaproveitado por todos os sons.
// Começa como null e nasce de verdade no primeiro toque do usuário.
let audioCtx = null;

function getAudioCtx() {
  // Se ainda não existe, cria agora.
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  // Os navegadores "congelam" o áudio até o primeiro toque na página
  // (uma regra de segurança). Aqui o "descongelamos" se preciso.
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

// Toca UMA nota.
//   freq    = a "altura" da nota em Hz (quanto maior, mais aguda)
//   inicio  = daqui a quantos segundos ela começa (para encadear notas)
//   duracao = quanto tempo ela dura, em segundos
//   volume  = de 0 (mudo) a 1 (alto)
function tocarNota(freq, inicio, duracao, volume) {
  const ctx = getAudioCtx();
  const osc = ctx.createOscillator(); // o "gerador de som" (a corda do teclado)
  const gain = ctx.createGain();      // o "controle de volume" dessa nota

  osc.type = "sine";          // onda senoidal = som suave e redondo
  osc.frequency.value = freq;

  // ENVELOPE de volume: sobe bem rápido e desce suave. Isso evita aquele
  // "clique" áspero que aconteceria se o som começasse/parasse seco.
  const t = ctx.currentTime + inicio;
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(volume, t + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duracao);

  // Liga as peças: oscilador -> volume -> alto-falante
  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(t);
  osc.stop(t + duracao); // a nota se "apaga" sozinha no fim
}

// Os três sons do app, montados a partir de notas:
function tocarSom(tipo) {
  if (tipo === "selecao") {
    // Dois toques curtos subindo: um "blip" simpático ao escolher a rotina.
    tocarNota(523, 0,    0.15, 0.30); // Dó
    tocarNota(784, 0.08, 0.20, 0.30); // Sol
  } else if (tipo === "tarefa") {
    // Um toque só, brilhante e rápido (acontece muitas vezes, então é curto).
    tocarNota(880, 0, 0.15, 0.25);    // Lá agudo
  } else if (tipo === "parabens") {
    // Arpejo alegre subindo (um acorde maior): clima de vitória!
    tocarNota(523,  0,    0.20, 0.30); // Dó
    tocarNota(659,  0.12, 0.20, 0.30); // Mi
    tocarNota(784,  0.24, 0.20, 0.30); // Sol
    tocarNota(1047, 0.36, 0.40, 0.30); // Dó agudo
  }
}

/* ---------------------------------------------------------
   BLOCO 3: FUNÇÃO PARA TROCAR DE TELA
   --------------------------------------------------------- */
function mostrarTela(idDaTela) {
  todasAsTelas.forEach(function (tela) {
    tela.classList.remove("ativa");
  });
  const telaAlvo = document.getElementById(idDaTela);
  telaAlvo.classList.add("ativa");
}

/* ---------------------------------------------------------
   BLOCO 4: CLIQUE NOS CARDS (ir para uma rotina)
   --------------------------------------------------------- */
cards.forEach(function (card) {
  card.addEventListener("click", function () {
    tocarSom("selecao");                 // 🔊 som ao escolher a rotina
    const destino = card.dataset.rotina; // lê o data-rotina="..."
    mostrarTela(destino);
  });
});

/* ---------------------------------------------------------
   BLOCO 5: CLIQUE NO "VOLTAR"
   --------------------------------------------------------- */
botoesVoltar.forEach(function (botao) {
  botao.addEventListener("click", function () {
    const destino = botao.dataset.destino;
    mostrarTela(destino);
  });
});

/* ---------------------------------------------------------
   BLOCO 6: VIGIAR OS TOGGLES DE CADA ROTINA
   --------------------------------------------------------- */
const rotinas = document.querySelectorAll(".lista-tarefas"); // as 2 listas

rotinas.forEach(function (rotina) {
  const checks = rotina.querySelectorAll(".check-tarefa");

  checks.forEach(function (check) {
    check.addEventListener("change", function () {
      salvarProgresso();                          // grava no caderninho
      const completou = verificarConclusao(checks); // true se a rotina acabou

      // Toca o "ding" da tarefa só quando ela é MARCADA (não ao desmarcar)
      // e só se NÃO foi a última: assim a última dispara apenas o som
      // de parabéns, sem sobrepor os dois.
      if (check.checked && !completou) {
        tocarSom("tarefa");                       // 🔊 som ao marcar tarefa
      }
    });
  });
});

/* ---------------------------------------------------------
   BLOCO 7: VERIFICAR SE A ROTINA ACABOU
   Agora também DEVOLVE (return) se acabou ou não, para o
   Bloco 6 saber se deve tocar o som de tarefa.
   --------------------------------------------------------- */
function verificarConclusao(checks) {
  const todosMarcados = Array.from(checks).every(function (check) {
    return check.checked;
  });

  if (todosMarcados) {
    comemorar();
  }

  return todosMarcados;
}

/* ---------------------------------------------------------
   BLOCO 8: COMEMORAR (sortear recompensa + abrir o modal)
   --------------------------------------------------------- */
function comemorar() {
  const indiceSorteado = Math.floor(Math.random() * recompensas.length);
  const premio = recompensas[indiceSorteado];

  textoRecompensa.textContent = premio.texto;
  imgRecompensa.src = premio.img;

  modal.classList.add("ativo");

  tocarSom("parabens"); // 🔊 fanfarra de vitória
  soltarConfete();      // 🎉 confete
}

/* ---------------------------------------------------------
   BLOCO 8.5: SOLTAR CONFETE
   --------------------------------------------------------- */
function soltarConfete() {
  const cores = ["#ff8fab", "#8ecae6", "#95d5b2", "#ff7b00", "#ffd166"];
  const quantidade = 80;

  for (let i = 0; i < quantidade; i++) {
    const pedaco = document.createElement("div");
    pedaco.className = "confete-pedaco";

    pedaco.style.left = (Math.random() * 100) + "%";
    pedaco.style.backgroundColor = cores[Math.floor(Math.random() * cores.length)];
    pedaco.style.animationDelay = (Math.random() * 0.5) + "s";
    pedaco.style.animationDuration = (Math.random() * 2 + 2) + "s";

    confeteContainer.appendChild(pedaco);
  }

  setTimeout(function () {
    confeteContainer.innerHTML = "";
  }, 4500);
}

/* ---------------------------------------------------------
   BLOCO 9: FECHAR O MODAL e REINICIAR
   --------------------------------------------------------- */
btnFecharModal.addEventListener("click", function () {
  todosOsChecks.forEach(function (check) {
    check.checked = false;
  });

  salvarProgresso();
  confeteContainer.innerHTML = "";

  modal.classList.remove("ativo");
  mostrarTela("tela-inicial");
});

/* ---------------------------------------------------------
   BLOCO 10: SALVAR PROGRESSO no localStorage
   --------------------------------------------------------- */
function salvarProgresso() {
  const estado = {};

  todosOsChecks.forEach(function (check) {
    estado[check.dataset.id] = check.checked;
  });

  localStorage.setItem(CHAVE_SALVAMENTO, JSON.stringify(estado));
}

/* ---------------------------------------------------------
   BLOCO 11: CARREGAR PROGRESSO ao abrir a página
   --------------------------------------------------------- */
function carregarProgresso() {
  const textoSalvo = localStorage.getItem(CHAVE_SALVAMENTO);

  if (!textoSalvo) {
    return;
  }

  const estado = JSON.parse(textoSalvo);

  todosOsChecks.forEach(function (check) {
    const id = check.dataset.id;
    if (id in estado) {
      check.checked = estado[id];
    }
  });
}

/* ---------------------------------------------------------
   BLOCO 12: INICIALIZAÇÃO
   --------------------------------------------------------- */
carregarProgresso();